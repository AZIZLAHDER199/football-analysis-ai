"""Bounded, asynchronous live inference. Only the latest pending image is retained."""
import asyncio
import json
import time
from collections import Counter,defaultdict
from pathlib import Path

import cv2
import numpy as np
from fastapi import WebSocket,WebSocketDisconnect

from app.analysis import Ball,shape
from app.calibration import Calibration,manual
from app.detector import Detector
from app.identity import IdentityTracker
from new_functions.shot_filter import classify_frame


def lightweight():
    model=Path("models/football11n.onnx")
    if model.exists() and Path("models/football11n.validated").exists():
        return str(model)
    model=Path("models/yolo11n.onnx")
    return str(model if model.exists() else Path("models/yolo11n.pt"))


class LiveEngine:
    def __init__(self,mode="fixed",points=None,source=None):
        self.mode=mode
        self.points=points
        self.model=Detector(source or lightweight(),640,.23,.16,threads=2)
        self.tracker=IdentityTracker()
        from app.team_classifier import TeamClassifier
        self.kits=TeamClassifier()
        self.teams=defaultdict(Counter)
        self.labels={}
        self.ball=Ball()
        self.prev={}
        self.cal=None
        self.hold=0
        self.count=0
        self.last=None

    def process(self,image,t):
        h,w=image.shape[:2]
        begin=time.perf_counter()
        if self.cal is None:
            self.cal=manual(self.points,(h,w)) if self.points and self.mode=="fixed" else Calibration()
        cal=self.cal
        raw=self.tracker.unique_people(self.model(image))
        players=[obj for obj in raw if obj['class']!="ball"]
        gate=classify_frame(image,[p['bbox'] for p in players],min_pitch_fraction=.25,check_var_banner=self.mode=="tv")
        if gate.get("top_banner"): self.hold=t+5.5
        paused=gate['label']!="main" or t<self.hold
        people=[]
        ball=None
        if paused:
            self.prev.clear()
            self.tracker.previous=None
            self.ball=Ball()
        else:
            self.kits.assign(image,players)
            self.tracker.update(image,players)
            updated={}
            for p in players:
                key=p.pop("track_id")
                p.pop("shirt",None)
                p["id"]=key
                if p.get("team"): self.teams[key][p["team"]]+=1
                if key not in self.labels and sum(self.teams[key].values())>=3:
                    self.labels[key]=self.teams[key].most_common(1)[0][0]
                p["team"]=self.labels.get(key,0)
                last=self.prev.get(key)
                p["safe"]=bool(key in self.tracker.confirmed and last and .001<t-last[0]<.6 and p["confidence"]>.5)
                p["velocity"]=[0,0]
                x,y,r,b=p["bbox"]
                center=np.array([(x+r)/2,b])
                if last and .01<t-last[0]<.65:
                    v=(center-last[1])/(t-last[0])
                    if np.linalg.norm(v)<w*.45:
                        p["velocity"]=v.tolist()
                    else: p["safe"]=False
                p["world"]=cal.point(center)
                updated[key]=(t,center)
                people.append(p)
            self.prev=updated
            ball=self.ball.update(t,[o for o in raw if o["class"]=="ball"],cal,people,w)
        self.count+=1
        return dict(t=t,pause=paused,people=people,shape=shape(people),cal=cal.as_dict(),ball=ball,
                    width=w,height=h,inference_ms=round(1000*(time.perf_counter()-begin),1),
                    model=Path(self.model.path).name,generic=self.model.generic,provider=self.model.provider)


async def stream(ws: WebSocket):
    await ws.accept()
    pending=asyncio.Queue(maxsize=1)
    dropped=0
    async def acquire():
        nonlocal dropped
        while True:
            msg=await ws.receive()
            if msg["type"]=="websocket.disconnect": return
            if "text" in msg:
                payload=json.loads(msg["text"])
                if not isinstance(payload.get("points"),list) or len(payload["points"])>40:
                    raise ValueError("Repères invalides")
                engine.points=payload["points"]
                engine.cal=None
                engine.ball=Ball()
                continue
            data=msg.get("bytes",b"")
            if not 8<len(data)<2500000:
                raise ValueError("Taille d'image incorrecte")
            if pending.full():
                pending.get_nowait()
                dropped+=1
            pending.put_nowait((data,time.monotonic()))
    async def detect(engine):
        nonlocal dropped
        import struct
        while True:
            data,received=await pending.get()
            if time.monotonic()-received>1.:
                dropped+=1
                continue
            stamp=struct.unpack("<d",data[:8])[0]
            im=cv2.imdecode(np.frombuffer(data[8:],dtype=np.uint8),cv2.IMREAD_COLOR)
            if im is None: continue
            result=await asyncio.to_thread(engine.process,im,stamp/1000)
            result.update(stamp=stamp,dropped=dropped)
            await ws.send_json(result)
    tasks=[]
    try:
        cfg=await ws.receive_json()
        engine=await asyncio.to_thread(LiveEngine,cfg.get("mode"),cfg.get("points"))
        await ws.send_json({"ready":True})
        tasks=[asyncio.create_task(acquire()),asyncio.create_task(detect(engine))]
        done,_=await asyncio.wait(tasks,return_when=asyncio.FIRST_COMPLETED)
        for task in done: task.result()
    except WebSocketDisconnect: pass
    except Exception as err:
        try: await ws.send_json({"error":str(err)[:180]})
        except Exception: pass
    finally:
        for task in tasks: task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)
