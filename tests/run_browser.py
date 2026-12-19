"""Run the local app with a temporary, isolated roster for browser acceptance testing."""
import asyncio
import os
import cv2
from fastapi.responses import StreamingResponse
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

import uvicorn

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from app import studio


def mjpeg():
    # No video buffering. Replay the original input through a real paced HTTP socket.
    cap=cv2.VideoCapture(str(studio.video('tv' if '--tv' in sys.argv else 'clean')))
    fps=cap.get(cv2.CAP_PROP_FPS)
    if fps<=0: raise ValueError("Sample missing")
    try:
        k=n=0
        started=time.perf_counter()
        while True:
            target=round(n*fps/12)
            while k<target:
                if not cap.grab():
                    cap.set(cv2.CAP_PROP_POS_FRAMES,0)
                    continue
                k+=1
            ok,image=cap.read()
            if not ok:
                cap.set(cv2.CAP_PROP_POS_FRAMES,0)
                continue
            k+=1
            time.sleep(max(0.,started+n/12-time.perf_counter()))
            stamp=time.time()*1000
            frame=cv2.resize(image,(960,540))
            jpeg=cv2.imencode('.jpg',frame,[cv2.IMWRITE_JPEG_QUALITY,87])[1].tobytes()
            hdr=f"--onze\r\nContent-Type: image/jpeg\r\nX-Onze-Time: {stamp}\r\nContent-Length: {len(jpeg)}\r\n\r\n".encode()
            yield hdr+jpeg+b"\r\n"
            n=max(n+1,int(12*(time.perf_counter()-started)))
    finally:
        cap.release()


def main():
    if sys.platform=="win32":
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    cv2.setNumThreads(1)
    soak="--soak" in sys.argv
    os.environ["ONZE_TEST_MODE"]="tv" if "--tv" in sys.argv else "fixed"
    if soak:
        from fastapi.routing import APIRoute
        def fixture():
            return StreamingResponse(mjpeg(),media_type="multipart/x-mixed-replace; boundary=onze")
        studio.api.router.routes.insert(0,APIRoute("/fixture.mjpg",endpoint=fixture,methods=["GET"]))
    port=int(os.environ.get("ONZE_TEST_PORT",18765))
    os.environ["ONZE_PORT"]=str(port)
    with tempfile.TemporaryDirectory(dir=ROOT/"outputs") as td:
        src=studio.OUT
        studio.OUT=dest=Path(td)
        for key in studio.DEMOS:
            if not (src/key).is_dir():continue
            (dest/key).mkdir()
            for f in (src/key).glob("*"):
                if f.suffix in (".csv",".json") and f.name!="roster.json":
                    shutil.copy(f,dest/key/f.name)
        server=uvicorn.Server(uvicorn.Config(studio.api,host="127.0.0.1",port=port,log_level="info"))
        thread=threading.Thread(target=server.run,daemon=True)
        thread.start()
        try:
            for _ in range(80):
                if server.started: break
                time.sleep(.1)
            if not server.started: raise RuntimeError("Uvicorn could not start")
            with socket.create_connection(("127.0.0.1",port),timeout=3):
                print("Server connected",flush=True)
            script=["node",str(ROOT/"tests/browser.cjs")]
            if soak: script=["node",str(ROOT/"tests/soak.cjs"),sys.argv[-1]]
            return subprocess.run(script,cwd=ROOT).returncode
        finally:
            server.should_exit=True
            thread.join(timeout=10)


if __name__=="__main__":
    sys.exit(main())
