# Football AI • progress as of 18 December 2026

## Phase 1 evidence (baseline)

**PASS • clean-clip export gate.** The clean 30 s file produced 30 confirmed person IDs, median 149 main samples, zero exported team switches and uninterrupted coverage of 150 sampling points. Independent verification decoded all 750 frames of H.264 and reconciled the CSV and JSON. There were 21 raw team-label changes before voting. The numeric gate does not prove that the same person kept their ID through every occlusion.

[Full pre-flight, conflicts and roadmap](PREFLIGHT.md) · [Commands](README.md) · [Clean proof](outputs/clean/verification.json) · [Contact sheet](outputs/clean/contact_sheet.jpg)

## Completed

* **PASS** Reviewed all 14 ZIP files. Preserved original/ and both legacy outputs. Prior clean CSV had 196 person IDs with median 12 and prior TV CSV had 114 with median 6. The old README described an earlier TV run. The new run samples at a different rate and uses duplicate suppression, so the comparison does not isolate the tracker change.
* **PASS** Merged both replay banner checks, retained optional synthetic modules and repaired the machine-specific futsal script. Enabled team-colour swapping. Added duplicate suppression and camera-aware cross-class association after ByteTrack. No limit on IDs.
* **PASS** Per-sample SQLite recovery, per-minute H.264 parts, hash verification, progress and ETA. Repeat the same command only after interruption. For changed media use a separate output directory to keep the old proof.
* **PASS** Real CPU training interruption and resume with optimizer restored at epoch two. The four-image smoke run deliberately started from a tiny random model. No specialized model was trained. Training logs are in outputs/preflight/training.log.
* **PASS** Local public data, 372 pairs. Source grouping changed the split from 298/49/25 to 290/49/33. The prefixes are provisional. See datasets/grouped/data.yaml.
* **PASS** Colab session executed on Tesla T4 and downloaded a real image and its 23 boxes. User subsequently confirmed Drive mount and successful checkpoint read/write after my first failed mount. Do not restart or redo these checks. Prefer the existing Colab GPU and Drive for specialized training. The standalone fallback is training/FootballAI_Colab.ipynb.
* **PASS** python -m pytest -q produced 9 passes in 39.64 s. See outputs/preflight/tests3.log. The 65 s synthetic recovery test interrupted the detector, reused 12 results, reused two encoded parts and regenerated exactly one damaged part.
* **PASS** python -m compileall -q app new_functions tests and git diff --check. Main working tree had existing user edits. No push or project commit. The isolated Git commit test lives under ignored outputs/preflight/git-probe.

## Fresh CPU benchmark

[Measured benchmark JSON](outputs/preflight/benchmark.json). ONNX Runtime CPU, 15 uniformly spaced real frames per resolution, confidence 0.25, other CPU jobs active. Reproduce using `python -m app.benchmark --existing-onnx models/best.onnx`. The existing export was reused.

| Input | Median ms/frame | Players + GK average | Referees average | Ball frames |
|---:|---:|---:|---:|---:|
| 1280 | 4366.03 | 22.667 | 2.200 | 53.333% |
| 960 | 3138.17 | 21.067 | 2.733 | 46.667% |
| 640 | 1486.28 | 20.067 | 2.667 | 40.000% |

**FAIL** Every tested size exceeded the CPU target of 200 ms/frame. Retained 1280 for offline analysis because it had the highest ball coverage and person counts. Counts include false positives. Do not use best.pt as a CPU live detector.

## Fresh proof runs

Both use best.pt, input 1280, confidence 0.25, CPU. For each, the detector was run once into a new SQLite cache, then tracking and export were timed separately. Seconds per video minute equals (recorded inference seconds plus measured pipeline pass) divided by clip minutes. This sum excludes setup and idle gaps. It is not an uninterrupted wall-clock run. Detection rates count main-shot samples only. IDs include referees and goalkeepers, exclude the ball and require three observations within five main samples.

| Clip | Players avg / median / max | Ball coverage | IDs | Median length | Raw / exported team changes | s/video min |
|---|---|---|---:|---:|---|---:|
| Clean, 0–30 s | 21.167 / 21 / 24 | 90/150, 60% | 30 | 149 | 21 / 0 | 1260.344 |
| Broadcast, 0–30.03 s | 19.494 / 19 / 28 | 33/79, 41.772% | 80 | 13 | 164 / 0 | 1435.385 |

Clean at 5 Hz. No replay detected. 124 distinct raw ByteTrack IDs, 53 candidate identities, 30 confirmed, 30 unconfirmed observations, 188 duplicate hypotheses removed. Detector 546.336 s, export pass 83.836 s. First association experiment had 55 IDs and median 60 before duplicate removal, confirming the need to handle overlapping hypotheses.

**PASS • broadcast file integrity.** The existing local TV sample is the first 30 seconds of the [broadcast highlight](https://www.youtube.com/watch?v=XbEizzHeFJM) according to the prior project notes. All 720 output frames decoded. The actual cadence is 4.7952 Hz since 23.976 FPS divided by a five-frame step is slightly below the requested 5 Hz. The filter paused 65 of 144 samples. Paused sample ranges were 0–2.294 s and 15.015–25.859 s. There were 37 low-grass samples, 2 banner hits and 26 hold samples. Times indicate the first and last paused samples, not exact cut boundaries. Cached detector 694.040 s, pipeline 24.370 s.

**FAIL • broadcast tracking quality against clean thresholds.** 84 raw ByteTrack IDs, 155 candidates, 80 confirmed, 159 unconfirmed observations and 429 duplicate hypotheses suppressed. False detections and kit mistakes are visible. [TV proof](outputs/tv/verification.json) and [contact sheet](outputs/tv/contact_sheet.jpg). No labelled replay precision or identity score was available.

Each proof directory includes annotated.mp4, stats.json, tracks.csv, contact_sheet.jpg, tracker.json and verification.json. Review the two videos against the source before deciding whether to accept this phase.

**PASS • synthetic hour.** Generated 128x96 at 5 FPS for 3600 seconds. All 18,000 frames decoded after joining 60 one-minute parts. Pipeline 332.758 s, 5.546 s/video minute. Highest sampled Python peak working set 454.1 MiB, excluding FFmpeg. The test detector produced one constant person per frame, one ID of length 18,000 and zero ball frames. This checks chunking and file integrity only. [Verification](outputs/hour_synthetic/verification.json).

## Continuous development • 18 December 2026

Phase 1 accepted by the owner. Earlier stop/approval requirements are superseded. Baseline saved as commit 0b92787. The first check matched all 19 SHA-256 entries and recounted the CSV metrics. Keep the original proof folder unchanged.

* Training milestone in progress. New source files app/audit.py, app/assets.py and training/train_gpu.py. Colab Tesla T4 attached and the new Football_AI Drive directory created. All 372 public pairs fetched separately on the GPU host. Keep specialized checkpoints in MyDrive/Football_AI/football11n-v1.
* PASS local audit in outputs/validation/data.json. 372 unique images. No malformed or duplicate boxes or overlap in source IDs, source frame names or image hashes across partitions. Manually reviewed 3 frames per source. 08fd33 held out from training. Its stadium and kits distinguish it from the remaining sources. No team-specific footage used.
* Next actions. Verify training logs, transfer best and dynamic ONNX to models, compare to baseline. Build calibrated offline and real-time studio. Validate shot detection against Metrica Sports sample game events, tracking against sparse manual labels. Preserve raw errors and quality warnings.

## Studio milestone • 19 December 2026

Base code by Abdullah Tarek, used with permission, adapted and extended by Abdelaziz Lahder.

* PASS · Colab completed 65/65 epochs on Tesla T4. Verified the original notebook output. The 16,103,201-byte resume checkpoint was reported at epoch 65 and the trainer logged best fitness 0.40994. This is the trainer's own score. Independent validation is a separate step. The archive is football11n.zip, 14,121,407 bytes, SHA-256 7e7404d978ff6719c78e003f0e68ed2e4fd27f5b3fc9f0a987f1b71c0e1babff. See outputs/logs/drive_training.txt. Do not restart training.
* PASS · app/studio.py with app/analysis.py, app/live.py and studio/ serves the French browser studio on 127.0.0.1:8765. New scripts cover model installation, validation, grouped data checks, media handling, calibration and pitch keyframe recovery. The 30-second wide and TV samples use the existing proof outputs unchanged. Derived JSON in outputs/studio is paged every 10 s.
* PASS · pitch anchor generation and optical propagation. 150/150 wide and 45/79 TV main samples passed the calibration quality gate. This is coverage, not landmark accuracy. See outputs/validation/pitch/summary.json for the separate evaluation.
* PASS · the first complete Chrome test exited 0. See outputs/validation/browser/passed.json and screenshots. Checked interactive playback, eleven immediate toggles, assignment, uncertain-name hiding, eight file downloads, broadcast pause, slow motion, mobile layout, labelled simulation and fresh WebSocket inference on the wide video.
* PASS / FAIL · Generic COCO YOLO11n exported to dynamic ONNX. At 640, two CPU threads, 49 validation images, median 148.46 ms and p95 215.45 ms, 10.44 matches per wide frame and one of 44 balls matched at IoU 0.5. Speed met at median, accuracy missed. Keep the generic fallback clearly labelled. Original football ONNX at 640 and three threads averaged 19.625 wide matches, median 1246 ms and 8/44 matched balls. Read stride 64 from its metadata after a failed 32-aligned trial. See outputs/evaluation.
* PASS · tests/run_browser.py --soak 16 ran over loopback HTTP MJPEG using paced real prerecorded footage. 17.36 s, 48 results, 2.71 processed fps, 12.04 input fps, median 360.43 ms to next animation frame. Zero detected balls. This is a short development check. Physical camera, external live broadcast and a sustained run remain unverified here.
* Next actions at this checkpoint. Verify the Drive package against the notebook hash. Run python -m app.compare with the bundle, evaluate selected sizes on the held-out group, and activate only if suitable. Run the 900-second stream test, labelled shot and tracking checks and real upload tests. Preserve all proof files.

## Acceptance checkpoint • 19 December 2026, 13h25 UTC

Resumed from 490d9b3. Do not rerun training, recreate the studio or overwrite outputs/clean and outputs/tv. This section supersedes the pending tasks above.

* **MISSING locally** · The Drive archive is absent from Downloads and the project. Drive has no connected connector or synced folder here. Automatic approval review blocked opening and inspecting the Drive search in Chrome. No training or remote file was changed. The app accepts the original ZIP under Qualité. The alternative is `.venv\Scripts\python.exe -m app.compare "$env:USERPROFILE\Downloads\football11n.zip" --deploy`. Installation verifies the full SHA-256 and epoch, compares the same source splits and writes a deployment manifest only if all acceptance gates pass. Never rename a fallback as the trained model. See app/compare.py and app/deployment.py.
* **PASS / FAIL** · app/live.py, app/live_pitch.py, app/gate.py and models/broadcast.json. A real HTTP MJPEG connection carrying paced recorded footage ran 905.51 seconds in Chrome. 3,563 results, 11.89 incoming and 3.93 analysed frames/s, median processing 155.8 ms. Source timestamp to animation frame median 252 ms, p95 595 ms, maximum 2.92 s. First and last minute medians 320 and 206 ms. No browser errors. Latency below 5 s, throughput below 5 analysed fps. Generic yolo11n.onnx and fixed camera mode. This does not certify a physical camera or a remote live match. [Evidence](outputs/validation/stream-905s-1797685233275/summary.json).
* **PASS with limitations** · tests/visual_labels.json and app/score_tracks.py. Sparse anonymous annotations made by the assistant on source video. One-to-one identity coverage 48/48 clean, 26/36 TV. Switches 0/40 and 7/27 matched transitions. The 30 TV main/pause midpoint checks agree with the proof filter. These are exploratory checks, not whole-match accuracy. [Evidence](outputs/validation/manual).
* **PASS with limitations** · app/analysis.py, app/validate_shots.py, app/goal.py, training/collect_shots.py, training/goal_context.py and models/goal_context.json. Metrica Sports sample game 2 held out at 5 Hz, 13 of 24 shots found, 3 false alarms, 8 of 10 decisive colours correct. Results use reference trajectories. StatsBomb Open Data model fitted on 1,372 eligible World Cup shots and scored on 1,241 other EURO shots, Brier 0.06864 versus 0.07289 for a constant prior. Only supported coarse conversion bands shown. Image-to-shot quality remains a separate check. [Evidence](outputs/validation/shots).
* **PASS** · app/studio.py, app/tactics.py, app/report.py, app/export.py, app/runtime.py, app/pipeline.py, app/render.py, studio/ and Lancer.cmd. Browser playback and overlay options, scoped assignments, shot review with uncertainty, tactical summaries, exports, file recovery and local launcher. 24 automated tests passed in 44.66 s. Ten Chrome checks passed, including a fresh WebSocket run. See outputs/logs/studio_pytest.log and [browser results](outputs/validation/browser/passed.json). Full rendered clip verification pending.
* **Current work** · tests/accept_broadcast.py is processing a 120 s broadcast under outputs/studio/9e4a7f0733df. Inspect status.json and worker.log there and outputs/logs/broadcast_full.log before taking any action. Keep detections.sqlite3 and parts on interruption. Next verify the 3,000 frames, score the pauses and shots, exercise the personalized movie export and complete final live/browser checks. Recheck the archive before deployment. Use `.\Lancer.cmd` to open the studio.

## Tracking and recovery checkpoint • 19 December, 13h33 UTC

* PASS · 1321405 contains the previous acceptance milestone. app/motion.py and app/identity.py now seed optical flow during fast pans, permit new entrants and break stale associations after a cut. app/pipeline.py, app/live.py and app/run_pipeline.py use the field filter in studio TV mode or CLI --tv. app/retrack.py reads existing cached detections without modifying the proof.
* PASS / limitation · Frozen clean detections still give 30 IDs, median 149, 48/48 sparse identity matches. TV fell from 80 IDs to 56, median 13 to 16. Identity matches rose from 26 to 28 of 36, switches fell from 7/27 to 3/26 transitions, total point matches fell from 33 to 32. 32/32 matched kit labels agreed. Tuning set, no whole-match claim. See outputs/validation/retrack/field and outputs/logs/track_field.log. Original videos and the already running upload use the earlier tracker. The two new motion tests passed in 4.53 s after repairing a featureless-frame failure. See outputs/logs/unit_motion_fixed.log.
* studio/shots.js preserves playback position while toggling probabilities. tests/browser.cjs covers this case. studio/studio.js and tests/soak.cjs distinguish paused, measured and inferred frames. README.md now explains launch, source terms and operation.
* Next step after a restart. Read outputs/validation/broadcast.json and outputs/studio/9e4a7f0733df/status.json first. If the worker is still running, let it finish. If the test was interrupted before verification, run `.venv\Scripts\python.exe tests/accept_broadcast.py` to reconnect to the same job. Then run pytest, the browser check with ONZE_EXPORT=1, and tests/run_browser.py --tv --soak 905 sequentially. Inspect logs and verify the movie with ffprobe. Check only the original football11n.zip in Downloads, run app.compare --deploy when available. Launch .\Lancer.cmd. No retraining. Monitor the active Codex five-hour and weekly quota. At 5% remaining for either, save and stop.

## Safe stop • 19 December 2026, 14h13 UTC

Supersedes earlier pending tasks. At the final check Codex reported 4% five-hour and 43% weekly. No new tests started after the stop instruction. Studio opened in Brave via .\Lancer.cmd and the local health endpoint responded.

* PASS · Existing 120 s broadcast job 9e4a7f0733df finished, exit 0, all built-in integrity checks passed. 3,000 H.264 frames, 444 main and 156 paused samples, 269 calibrated main samples, 199 IDs, median 17, zero exported team changes, 101 ball samples (22.748%), no shot triggers. No claim of shot accuracy. This job predates c0744b1 tracking changes. Results in outputs/studio/9e4a7f0733df, manifest outputs/validation/broadcast.json, log outputs/logs/broadcast_full.log. Do not reprocess.
* PASS · Download received in Downloads/gzaz, 14,121,407 bytes, SHA-256 7e7404d978ff6719c78e003f0e68ed2e4fd27f5b3fc9f0a987f1b71c0e1babff matches Colab. NOT TESTED · Model comparison and deployment.

### Resume in PowerShell after the user resumes development

Run these one at a time. Check outputs/training/football11n/comparison.json and deployment.json after the first command. Never restart Colab training. Keep the current fallback if rejected.

```powershell
Set-Location 'C:\Users\lenovo\Desktop\football_analysis'
.\.venv\Scripts\python.exe -u -m app.compare "$env:USERPROFILE\Downloads\gzaz\football11n.zip" --deploy *> outputs/logs/compare65.log
.\.venv\Scripts\python.exe -m pytest -q
$env:ONZE_EXPORT='1'
.\.venv\Scripts\python.exe tests/run_browser.py
ffprobe -v error -count_frames -show_entries stream=codec_name,nb_read_frames,duration outputs/validation/browser/verified-clip.mp4
.\.venv\Scripts\python.exe tests/run_browser.py --tv --soak 905
.\Lancer.cmd
```

Then score broadcast pauses and shot misses against visual annotations, check live metrics with the accepted model, and finish the report. Preserve the original proof and existing 905 s fixed-camera stream evidence.
