"""Synchronized samples for the local player. All locations use the original video pixels."""
import csv
import itertools
import json
import math
import sqlite3
from collections import Counter, defaultdict, deque
from pathlib import Path

import cv2
import numpy as np

from app.calibration import Calibration, DynamicPitch, manual, project
from new_functions.team_shape import shape_by_team


def save(path, obj):
    tmp=path.with_suffix(path.suffix+'.tmp')
    tmp.write_text(json.dumps(obj,ensure_ascii=False,allow_nan=False),encoding='utf8')
    tmp.replace(path)


class Ball:
    def __init__(self):
        self.seen=deque(maxlen=5)
        self.last=-1
        self.pos=None
        self.velocity=np.zeros(2)

    def update(self,t,candidates,cal,people,scale):
        gap=t-self.last
        if gap>.46 or gap<=0:
            self.__init__()
        if not candidates:
            if self.pos is not None and 0<gap<=.21 and len(self.seen)>=2:
                return {"xy":(self.pos+self.velocity*gap).tolist(),"predicted":True}
            return None
        def measure(p):
            x,y,r,b=p["bbox"]
            return np.array([(x+r)/2,(y+b)/2])
        def quality(p):
            offset=0 if self.pos is None else np.linalg.norm(measure(p)-self.pos-self.velocity*gap)
            return p["confidence"]-min(.7,offset/scale*3)
        obj=max(candidates,key=quality)
        pt=measure(obj)
        if self.pos is not None:
            if np.linalg.norm(pt-self.pos)>.17*scale:
                self.__init__()
            else:
                self.velocity=(pt-self.pos)/gap
        self.last=t
        self.pos=pt
        world=cal.point(pt)
        result=dict(xy=pt.tolist(),confidence=round(obj["confidence"],3),world=world)
        if world is None or obj["confidence"]<.35:
            self.seen.clear()
            return result
        self.seen.append((t,np.array(world)))
        if len(self.seen)<3:
            return result
        (t0,p0),(t1,p1),(t2,p2)=list(self.seen)[-3:]
        if not 0<t1-t0<=.32 or not 0<t2-t1<=.32:
            return result
        old=(p1-p0)/(t1-t0)
        v=(p2-p1)/(t2-t1)
        speed=np.linalg.norm(v)
        if not 12<=speed<=43 or abs(v[0])<9 or speed-np.linalg.norm(old)<3:
            return result
        goal=105 if v[0]>0 else 0
        dt=(goal-p2[0])/v[0]
        if not 0<dt<=2 or abs(goal-p2[0])>36:
            return result
        miss=abs(p2[1]+v[1]*dt-34)
        if miss>13:
            return result
        blockers=[]
        for player in people:
            if player.get("world") is None or player["class"]=="referee":
                continue
            d=np.array(player["world"])-p2
            along=np.dot(v,d)/speed**2
            if .07<along<dt and np.linalg.norm(d-v*along)<.85:
                blockers.append(player["class"])
        side="red" if miss>4.8 or "player" in blockers else "green" if miss<2.7 else "yellow"
        if cal.score<.76 or "goalkeeper" in blockers:
            side="yellow"
        end=project(np.linalg.inv(cal.H),[p2+v*min(dt,.6)])[0]
        if np.isfinite(end).all():
            result["shot"]=dict(end=end.tolist(),color=side,probability=None,blocked=bool(blockers))
        return result


def shape(people):
    pts=[dict(x_m=p["world"][0],y_m=p["world"][1],team=p["team"]) for p in people
         if p.get("team") and p.get("world") and p['class']=='player']
    values=shape_by_team(pts)
    return {str(k):v for k,v in values.items() if v and v['players']>=4}


def rows(path):
    with path.open(encoding="utf8") as f:
        for frame,group in itertools.groupby(csv.DictReader(f),lambda p:int(p["frame"])):
            yield frame,[dict(id=int(p["track_id"] or 0),team=int(p["team"] or 0),
                confidence=float(p["confidence"]),bbox=[float(p[k]) for k in ("x1","y1","x2","y2")],
                **{"class":p["class"]}) for p in group]


def raw_export(source,dest):
    dbpath=source/"detections.sqlite3"
    if not dbpath.exists(): return
    db=sqlite3.connect(f"{dbpath.as_uri()}?mode=ro",uri=True)
    try:
        with (dest/"raw.csv").open("w",newline="") as f:
            writer=csv.writer(f)
            writer.writerow(["run","frame","class","confidence","x1","y1","x2","y2"])
            for key,index,data in db.execute("SELECT run,frame,results FROM samples ORDER BY run,frame"):
                for obj in json.loads(data):
                    writer.writerow([key,index,obj["class"],obj["confidence"],*obj["bbox"]])
    finally: db.close()


def build(video,source,dest,points=None,tv=True):
    video,source,dest=map(lambda p:Path(p).resolve(),(video,source,dest))
    dest.mkdir(exist_ok=True,parents=True)
    stats=json.loads((source/"stats.json").read_text(encoding="utf8"))
    cap=cv2.VideoCapture(str(video))
    fps=cap.get(5)
    w,h=int(cap.get(3)),int(cap.get(4))
    if not w or not fps: raise ValueError("Vidéo indisponible")
    fixed=manual(points,(h,w)) if points else Calibration()
    if points and not fixed.valid: raise ValueError(fixed.reason)
    dynamic=DynamicPitch()
    keyframes=sorted((int(p.stem),p) for p in (dest/"pitch").glob("*.json"))
    idx=0
    tracks=iter(rows(source/"tracks.csv"))
    at,group=next(tracks,(-1,[]))
    ball=Ball()
    prev={}
    metrics=defaultdict(lambda:dict(seconds=0.,metres=0.,valid_s=0.,zones=[0]*12))
    intervals=[]
    count=valid=shots=0
    records=[]
    chunk=0
    active=0.
    skipped=0
    gap=0.
    longest=0.
    pos=-1
    frame_step=stats["step_frames"]/fps
    with (dest/"positions.csv").open("w",encoding="utf8",newline="") as file:
        out=csv.writer(file)
        out.writerow(["time_s","track_id","team","class","x_m","y_m","speed_m_s","identity_continuous"])
        for info in stats["detections_per_frame"]:
            n=info["frame"]
            t=n/fps
            if int(t//10)>chunk:
                save(dest/f"sample-{chunk}.json",records)
                records=[]
                chunk=int(t//10)
            raw=None
            while idx<len(keyframes) and keyframes[idx][0]<=n:
                if n-keyframes[idx][0]<stats["step_frames"]: raw=json.loads(keyframes[idx][1].read_text())
                idx+=1
            objects=[]
            if n==at:
                objects=group
                at,group=next(tracks,(-1,[]))
            if info["shot"]!="main":
                records.append(dict(t=t,pause=True,people=[],ball=None,shape={},cal=Calibration().as_dict()))
                dynamic.reset()
                ball=Ball()
                prev.clear()
                skipped+=1
                gap=0
                continue
            if tv and keyframes:
                while pos<n:
                    if not cap.grab(): raise ValueError("Lecture vidéo incomplète")
                    pos+=1
                ok,frame=cap.retrieve()
                if not ok: raise ValueError("Image illisible")
                cal=dynamic.update(t,frame,objects,raw)
            else: cal=fixed
            count+=1
            valid+=int(cal.valid)
            dt=min(frame_step,stats["duration_s"]-t)
            active+=dt
            people=[obj for obj in objects if obj["class"]!="ball"]
            for p in people:
                key=p["id"]
                x,y,r,b=p["bbox"]
                foot=[(x+r)/2,b]
                p["world"]=cal.point(foot)
                previous=prev.get(key)
                continuous=False
                p["speed"]=None
                row=metrics[key]
                row["seconds"]+=dt
                if previous:
                    last,old,oldfoot=previous
                    elapsed=t-last
                    continuous=(0<elapsed<1.6*frame_step and
                                math.dist(foot,oldfoot)<1.35*max(b-y,1) and old["class"]==p["class"])
                    if continuous and p["world"] and old["world"]:
                        dist=math.dist(p["world"],old["world"])
                        if dist/elapsed<=12:
                            p["speed"]=round(dist/elapsed,2)
                            row["metres"]+=dist
                            row["valid_s"]+=elapsed
                p["safe"]=bool(continuous and p["confidence"]>=.48 and p["class"]!="referee")
                if p["world"]:
                    xx,yy=p["world"]
                    row["zones"][min(2,int(yy*3/68))*4+min(3,int(xx*4/105))]+=1
                prev[key]=(t,p,foot)
                out.writerow([round(t,3),key,p["team"],p["class"],*(p["world"] or ["",""]),p["speed"],int(p["safe"])])
            balls=[p for p in objects if p["class"]=="ball"]
            gap=0 if balls else gap+dt
            longest=max(longest,gap)
            tracked=ball.update(t,balls,cal,people,w)
            if tracked and tracked.get("shot"):
                shots+=1
                intervals.append(round(t,2))
            records.append(dict(t=t,pause=False,people=people,ball=tracked,shape=shape(people),cal=cal.as_dict()))
    cap.release()
    save(dest/f"sample-{chunk}.json",records)
    raw_export(source,dest)
    summary={k:stats.get(k) for k in ('duration_s','frames','number_of_tracks','median_track_length',
        'players_per_main_frame','ball_percent_sampled_frames','replay_segments','model','detection_fps',
        'team_switches_after_majority_vote','raw_team_label_changes','processing_time_s')}
    summary.update(fps=fps,width=w,height=h,active_s=round(active,2),longest_loss=round(longest,2),
                   calibrated=valid,main=count,paused=skipped,players=metrics,shot_times=intervals,
                   chunk_count=chunk+1,manual=points or [],mode="tv" if tv else "fixed")
    save(dest/"summary.json",summary)
    return summary


if __name__=="__main__":
    cv2.setNumThreads(1)
    for key,name in [("clean","sample_30s"),("tv","tv_botola_0-30")]:
        result=build(f"sample/{name}.mp4",f"outputs/{key}",f"outputs/studio/{key}")
        print(key,result["calibrated"],result["main"],flush=True)
