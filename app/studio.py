"""Local Football AI studio. Start with python -m app.studio."""
import asyncio
import html
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
import uuid
from urllib.parse import urlparse

import cv2
from fastapi import FastAPI,HTTPException,Request,UploadFile,WebSocket
from fastapi.responses import FileResponse,HTMLResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel,Field

from app.analysis import build,save
from app.calibration import LANDMARKS,manual
from app.inputs import youtube_id
from app.live import lightweight,stream

ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
OUT=ROOT/"outputs/studio"
OUT.mkdir(parents=True,exist_ok=True)
DEMOS={"clean":("Plan large","sample/sample_30s.mp4"),"tv":("Résumé TV","sample/tv_botola_0-30.mp4")}
api=FastAPI(title="Onze • Football AI",docs_url=None,redoc_url=None)
api.add_middleware(TrustedHostMiddleware,allowed_hosts=["127.0.0.1","localhost","testserver"])
running={}
lock=asyncio.Lock()
live_lock=asyncio.Lock()

def allowed(req):
    origin=req.headers.get("origin")
    return not origin or (urlparse(origin).netloc==req.headers.get("host") and urlparse(origin).scheme in ("http","https"))

@api.middleware("http")
async def local(request:Request,call_next):
    if request.method!="GET" and not allowed(request):
        return HTMLResponse("Origine interdite",status_code=403)
    return await call_next(request)


def read(p,default=None):
    if not p.exists(): return default
    return json.loads(p.read_text(encoding="utf8"))


def job(key):
    if key not in DEMOS and not re.fullmatch("[0-9a-f]{12}",key):
        raise HTTPException(404)
    dest=OUT/key
    if not dest.is_dir(): raise HTTPException(404)
    return dest


def source(key):
    return ROOT/"outputs"/key if key in DEMOS else job(key)


def video(key):
    return ROOT/DEMOS[key][1] if key in DEMOS else job(key)/"source.mp4"


def status(key):
    folder=job(key)
    data=read(folder/"status.json",{})
    label=DEMOS[key][0] if key in DEMOS else read(folder/"config.json",{}).get("label","Analyse")
    if key in running:
        state=data.get("state","queued")
    elif (folder/"summary.json").exists():
        state="done"
    else:
        state="error" if data.get("state")=="error" else "interrupted"
    return {**data,"key":key,"label":label,"state":state,"demo":key in DEMOS}


class Person(BaseModel):
    name:str=Field(default="",max_length=45)
    number:str=Field(default="",max_length=4)

class Roster(BaseModel):
    home:str=Field(default="Équipe A",max_length=45)
    away:str=Field(default="Équipe B",max_length=45)
    players:dict[int,Person]=Field(default_factory=dict,max_length=2000)

class Link(BaseModel):
    url:str
    start:float=Field(default=0,ge=0,le=86400)
    duration:float=Field(default=120,ge=1,le=14400)
    mode:str="tv"
    fast:bool=False

@api.get("/api/library")
def library():
    keys=[k for k in DEMOS if (OUT/k).is_dir()]
    keys.extend(d.name for d in sorted(OUT.iterdir(),key=lambda f:-f.stat().st_mtime) if re.fullmatch("[0-9a-f]{12}",d.name) and (d/"config.json").is_file())
    return dict(jobs=[status(k) for k in keys],landmarks=LANDMARKS.tolist(),light=Path(lightweight()).name)

@api.get("/api/match/{key}")
def info(key:str):
    d=job(key)
    return dict(**status(key),summary=read(d/"summary.json"),roster=read(d/"roster.json",Roster().model_dump()))

@api.get("/api/match/{key}/frames/{chunk}")
def frames(key:str,chunk:int):
    p=job(key)/f"sample-{chunk}.json"
    if not p.exists(): raise HTTPException(404)
    return FileResponse(p,media_type="application/json",headers={"Cache-Control":"no-store"})

@api.put("/api/match/{key}/roster")
def roster(key:str,data:Roster):
    dest=job(key)
    save(dest/"roster.json",data.model_dump())
    return data

@api.get("/api/match/{key}/media")
def media(key:str):
    path=video(key)
    if not path.is_file(): raise HTTPException(404)
    return FileResponse(path,media_type="video/mp4")

@api.get("/api/match/{key}/download/{name}")
def download(key:str,name:str):
    dest=job(key)
    if name in {"annotated.mp4","tracks.csv","stats.json","contact_sheet.jpg","tracker.json"}:
        p=source(key)/name
    elif name in {"summary.json","raw.csv","positions.csv","roster.json"}:
        p=dest/name
    elif name=="rapport.html":
        s=read(dest/"summary.json")
        if not s: raise HTTPException(404)
        ro=read(dest/"roster.json",Roster().model_dump())
        esc=html.escape
        title=esc(ro["home"])+" · "+esc(ro["away"])
        rows=""
        for k,v in sorted(s["players"].items(),key=lambda pair:-pair[1]["seconds"]):
            person=ro["players"].get(k,{})
            label=esc(person.get("name",""))+" "+esc(person.get("number",""))
            distance=f"{v['metres']:.1f}" if v["valid_s"]>0 else "—"
            rows+=f"<tr><td>{k}</td><td>{label}</td><td>{v['seconds']:.1f}</td><td>{v['valid_s']:.1f}</td><td>{distance}</td></tr>"
        page=f"""<!doctype html><html lang="fr"><meta charset="utf-8"><title>Onze · {title}</title>
<style>body{{font:16px system-ui;color:#183231;max-width:900px;margin:50px auto;padding:20px}}h1{{font-size:40px}}h3{{color:#087e58}}table{{width:100%;text-align:left;border-collapse:collapse}}td,th{{padding:9px;border-bottom:1px solid #ccc}}p{{line-height:1.6}}</style>
<h3>ONZE &nbsp; / &nbsp; RAPPORT DU STAFF</h3><h1>{title}</h1><p>{s['duration_s']:.1f} s de vidéo · {s['active_s']:.1f} s de plan analysé · {s['number_of_tracks']} pistes</p>
<p>Joueurs et gardiens par plan analysé, en moyenne : {s['players_per_main_frame']['average']}. Ballon visible sur {s['ball_percent_sampled_frames']:.1f} % des échantillons. Perte maximale de {s['longest_loss']:.1f} s. Calibration retenue sur {s['calibrated']} / {s['main']} images analysées.</p>
<h3>Limites</h3><p>Les ralentis identifiés sont exclus. Le temps analysé ne mesure pas le jeu effectif officiel. Les distances partielles sont estimées sur les seuls intervalles calibrés, avec un risque de dérive sur les plans TV. Une piste peut changer de joueur. Les tirs sont des hypothèses. Aucune décision arbitrale.</p>
<table><thead><tr><th>ID</th><th>Affectation</th><th>Présence (s)</th><th>Mesurable (s)</th><th>Distance (m)</th></tr></thead><tbody>{rows}</tbody></table></html>"""
        return HTMLResponse(page,headers={"Content-Disposition":'attachment; filename="rapport.html"'})
    else: raise HTTPException(404)
    if not p.is_file(): raise HTTPException(404)
    return FileResponse(p,filename=p.name)


def progress(d,state,value,text):
    save(d/"status.json",dict(state=state,progress=round(value,3),message=text))


def worker(key):
    d=job(key)
    cv2.setNumThreads(1)
    try:
        cfg=read(d/"config.json")
        if key in DEMOS:
            cfg={"mode":"tv"}
        else:
            if cfg.get("url") and not video(key).exists():
                from app.inputs import youtube
                progress(d,"running",.01,"Import YouTube")
                youtube(cfg["url"],video(key),cfg["start"],cfg["duration"])
            if not (d/"stats.json").is_file():
                progress(d,"running",.03,"Chargement du modèle")
                from app.pipeline import Pipeline
                registry=ROOT/"models/registry.yaml"
                if cfg.get("fast"):
                    model=lightweight()
                    spec=dict(name=Path(model).stem,role="player",enabled=True,file=model,
                              threshold=.23,ball_threshold=.16,input_size=640)
                    registry=d/"registry.yaml"
                    save(registry,dict(models=[spec]))
                pipe=Pipeline(registry)
                pipe.progress=lambda v: progress(d,"running",.05+.6*v,"Détection et suivi")
                pipe.run(video(key),d)
                del pipe
        if cfg["mode"]=="tv" and (ROOT/"models/pitch.onnx").exists():
            from app.pitch_cache import generate
            progress(d,"running",.68,"Repérage du terrain")
            generate(video(key),d,notify=lambda v:progress(d,"running",.68+.22*v,"Calibration TV"),
                     step=read(source(key)/"stats.json")["step_frames"])
        progress(d,"running",.91,"Calcul tactique")
        build(video(key),source(key),d,tv=cfg["mode"]=="tv")
        progress(d,"done",1,"Analyse disponible")
    except Exception as exc:
        progress(d,"error",0,str(exc)[:240])
        raise


async def run_job(key):
    async with lock:
        d=job(key)
        with (d/"worker.log").open("ab") as f:
            proc=subprocess.Popen([sys.executable,"-u","-m","app.studio","--worker",key],
                        stdout=f,stderr=subprocess.STDOUT,creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0))
            await asyncio.to_thread(proc.wait)


def launch(key):
    if key in running: return status(key)
    progress(job(key),"queued",0,"En attente")
    task=asyncio.create_task(run_job(key))
    running[key]=task
    task.add_done_callback(lambda t:running.pop(key,None))
    return status(key)


@api.post("/api/match/{key}/resume")
async def resume(key:str):
    return launch(key)


@api.post("/api/import")
async def upload(file:UploadFile, mode:str="tv", fast:bool=False):
    if not file.filename.lower().endswith(".mp4"): raise HTTPException(400,"Choisissez un fichier MP4")
    key=uuid.uuid4().hex[:12]
    d=OUT/key
    d.mkdir()
    with (d/"source.mp4").open("wb") as out:
        while block:=await file.read(1024**2): out.write(block)
    save(d/"config.json",dict(label=file.filename[:80],mode=mode,fast=fast))
    return launch(key)


@api.post("/api/youtube")
async def link(body:Link):
    try: ident=youtube_id(body.url)
    except ValueError as e: raise HTTPException(400,str(e))
    key=uuid.uuid4().hex[:12]
    d=OUT/key
    d.mkdir()
    save(d/"config.json",dict(label="YouTube · "+ident,**body.model_dump()))
    return launch(key)


@api.post("/api/match/{key}/calibrate")
async def calibrate(key:str,points:list[dict[str,float]]):
    d=job(key)
    s=read(d/"summary.json")
    if not s or key in running: raise HTTPException(409,"Analyse en cours")
    if points:
        if not 5<=len(points)<=40 or any(set(p)!={"u","v","x","y"} for p in points):
            raise HTTPException(422,"Cinq points distincts minimum")
        cal=manual(points,(s['height'],s['width']))
        if not cal.valid: raise HTTPException(422,cal.reason)
    async with lock:
        await asyncio.to_thread(build,video(key),source(key),d,points,not points)
    return info(key)


class Geometry(BaseModel):
    width:int=Field(ge=1,le=16384)
    height:int=Field(ge=1,le=16384)
    points:list[dict[str,float]]=Field(min_length=5,max_length=40)

@api.post("/api/geometry")
def geometry(data:Geometry):
    if any(set(p)!={"u","v","x","y"} for p in data.points):
        raise HTTPException(422,"Repères invalides")
    cal=manual(data.points,(data.height,data.width))
    if not cal.valid: raise HTTPException(422,cal.reason)
    return cal.as_dict()


@api.websocket("/live")
async def live(ws:WebSocket):
    if not allowed(ws) or live_lock.locked():
        await ws.close(code=1008)
        return
    async with live_lock: await stream(ws)


api.mount("/",StaticFiles(directory=ROOT/"studio",html=True,check_dir=False),name="studio")
if __name__=="__main__":
    if "--worker" in sys.argv:
        worker(sys.argv[-1])
    else:
        import uvicorn
        if sys.platform=="win32": asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
        uvicorn.run(api,host="127.0.0.1",port=int(os.getenv("ONZE_PORT","8765")),log_level="warning")
