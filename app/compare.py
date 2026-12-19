"""Install a verified Drive bundle, validate on grouped frames and record deployment evidence."""
import argparse
import hashlib
import json
from pathlib import Path

import cv2

from app.analysis import save
from app.evaluate import evaluate
from app.install_model import install

MODEL=Path("models/football11n.onnx")
BUNDLE="7e7404d978ff6719c78e003f0e68ed2e4fd27f5b3fc9f0a987f1b71c0e1babff"
DATASET="3689e4c7bf4579dba3c48e5a4a2b25a9cc856c3211f54e56b50c29168ca15db4"
RESULT=Path("outputs/evaluation")


def compact(item):
    people=item["metrics"]["players+keepers"]
    ball=item["metrics"]["ball"]
    return dict(median_ms=item["median_ms"],p95_ms=item["p95_ms"],
                mean_matches=people["wide_at_least_20_labels"]["mean_matched"],
                recall=people["recall"],precision=people["precision"],
                ball_recall=ball["recall"],ball_precision=ball["precision"],
                ball_f1=ball["f1"],ball_matched=ball["matched"],ball_labels=ball["labels"])


def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('archive',nargs='?',type=Path)
    cli.add_argument('--sha256',default=BUNDLE)
    cli.add_argument('--test-size',type=int)
    args=cli.parse_args()
    cv2.setNumThreads(1)
    if args.archive:
        install(args.archive,expected=args.sha256)
    report=Path("outputs/training/football11n")
    data=json.loads((report/"experiment.json").read_text())
    complete=json.loads((report/"complete.json").read_text())
    hashes=json.loads((report/"sha256.json").read_text())
    if data["dataset"]!=DATASET or complete["epoch"]<1 or any(
        hashlib.sha256(p.read_bytes()).hexdigest()!=hashes[p.name] for p in [MODEL,MODEL.with_suffix('.pt')]):
        raise ValueError("Invalid experiment, completion or model fingerprint")
    summary={"experiment":data,"complete":complete,"hashes":hashes,"val":{}}
    for size in [416,512,640,768,960,1152]:
        res=evaluate(str(MODEL),size,"val",2,.23,.16,RESULT)
        summary["val"][str(size)]=compact(res)
        save(report/"comparison.json",summary)
    if args.test_size:
        for s in sorted({args.test_size,960}):
            row=evaluate(str(MODEL),s,"test",2,.23,.16,RESULT)
            summary.setdefault("test",{})[str(s)]=compact(row)
            save(report/"comparison.json",summary)
        original=RESULT/"best_pt_1280_4_test"/"summary.json"
        summary["baseline"]=compact(json.loads(original.read_text()))
        save(report/"comparison.json",summary)
    print(json.dumps(summary,indent=2))


if __name__=="__main__":
    main()
