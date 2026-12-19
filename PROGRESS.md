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
