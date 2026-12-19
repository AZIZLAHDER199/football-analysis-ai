# Football AI: 11 vs 11

An open-source football video analysis studio and computer-vision toolkit. Original project by Abdullah Tarek, used with permission and adapted and extended by Abdelaziz Lahder.

[Public GitHub repository](https://github.com/AZIZLAHDER199/football-analysis-ai). Source code, documentation, tests, and training notebooks are included. Local footage, datasets, generated analysis, caches, credentials, and large model weights are excluded.

## Features

### Match analysis studio

- Import a local match video and run background analysis, or open saved analyses from the library.
- Review video with seeking, playback-speed controls, frame overlays, and annotated match playback.
- Detect and track players, goalkeepers, referees, and the ball. View track IDs, confidence and analysis metrics; filter by team or track.
- Assign detected tracks to a roster manually. Edit player names and numbers, team names and kit colors, and review uncertain or broken assignments. Names are user-entered; the app does not identify people biometrically.
- Explore calibrated pitch positions, player trails, heat maps, team shape and tactical summaries. Calibration quality and coverage are shown; fixed-camera calibration uses image-to-pitch correspondences, while TV-camera anchors are propagated over short periods.
- Inspect broadcast video with replay/close-up pause detection, a configurable broadcast profile, slow-motion review and an indicative offside line. These are analysis aids, not official VAR decisions.
- Review shot examples alongside trajectory overlays, estimated shot direction, uncertainty and contextual conversion ranges when the required data is available. The included shot reconstruction uses reference Metrica Sports trajectories; it does not guarantee detections or predictions on arbitrary footage.
- Export the original or customized annotated video, HTML reports, CSV tables, JSON data and contact sheets. Annotated MP4 exports are silent.
- Check model and analysis quality, compare models, and review measured performance before activating an accepted model.

### Live and near-live analysis

- Analyze a selected video file, a browser-supported camera or window share, or an HTTP MJPEG stream when the browser permits access.
- Use live inference over WebSockets or replay previously recorded results in simulation mode.
- Inspect throughput and latency telemetry. For remote sources without source timestamps, timing begins when frames arrive. Live roster assignments are temporary.

### Detection, tracking and recovery

- The Python pipeline supports configurable YOLO/ONNX detection, CPU inference, benchmarking and model selection through `models/registry.yaml`.
- Track identities across gaps using motion, camera movement, velocity, appearance and tracker association; suppress duplicate person detections and report tracking diagnostics.
- Estimate team colors from persistent torso-color clusters and per-track voting. Report raw label changes separately from exported labels.
- Cache per-sample detections in SQLite, keyed by source/model and analysis settings. Restart interrupted jobs with the same input and output directory; validated video segments can be reused or rebuilt.
- Produce verification reports, per-frame statistics, tracks, contact sheets and annotated H.264 output. The CLI supports local files.

### Training and evaluation tools

- Keep reproducible GPU/Colab training notebooks and training scripts, including checkpoint resume support.
- Fetch and prepare attributed public training data, audit grouped splits, evaluate pitch and player detection, and compare candidate models against reference data.
- Validate shot analysis with Metrica Sports sample events and use StatsBomb Open Data for shot-outcome context.
- Run automated Python tests and optional browser checks. See [PROGRESS.md](PROGRESS.md) for measured results, evidence, limitations and the latest project checkpoint; see [PREFLIGHT.md](PREFLIGHT.md) for setup notes.

## Launch the studio

On Windows, run from PowerShell:

```powershell
Set-Location 'C:\Users\lenovo\Desktop\football_analysis'
.\Lancer.cmd
```

The launcher starts the local server and opens the studio in the default browser. Open [http://127.0.0.1:8765](http://127.0.0.1:8765) if needed. Keep the console open; press Ctrl+C to stop the server. Alternatively, run `.venv\Scripts\python.exe -m app.studio --open`. The FastAPI server binds to the local machine by default.

In the studio, choose **Tactics** to inspect the pitch map, team shape and player metrics; **Roster** to edit teams and associate tracks; **Quality** to inspect model performance; **Shot Review** to inspect available shot examples; **Reports & Exports** to download results; or **Near Live** to configure a source. Select a saved analysis in the library to review it.

For trustworthy metric positions, calibrate the pitch and review the reported coverage. For a fixed camera, place at least five well-distributed image-to-pitch correspondences. TV-camera anchor propagation is short-lived and coverage depends on the shot. Use roster assignments as coach-provided labels and reconfirm them after identity breaks.

## Specialized model

The 65-epoch Colab training run is complete; do not restart it. The original bundle is available from [Google Drive search](https://drive.google.com/drive/search?q=football11n.zip), in `Football_AI/football11n-v1`. Download the ZIP, then choose it in the **Quality** panel or run the comparison from the project root:

```powershell
.\.venv\Scripts\python.exe -m app.compare "$env:USERPROFILE\Downloads\football11n.zip" --deploy
```

Expected SHA-256: `7e7404d978ff6719c78e003f0e68ed2e4fd27f5b3fc9f0a987f1b71c0e1babff`. The comparison verifies the archive, selects using 49 validation images, and evaluates on 33 held-out images against football and general-purpose references. The fast model is activated for the next session only if the acceptance checks pass. The quality model remains available. Review `outputs/training/football11n/comparison.json` and `deployment.json`. Until a specialized model passes comparison, the generic COCO YOLO11n model may confuse football roles and miss the ball.

## Install and run the backend

Use Python 3.12 and install FFmpeg and ffprobe separately. Model weights and sample videos are not included in this repository; acquire assets you have permission to use and verify their hashes before loading them. From the repository root in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -q
```

After supplying the authorized local media and compatible model files, example commands are:

```powershell
.\.venv\Scripts\python.exe -m app.run_pipeline path\to\match.mp4 --output-dir outputs\match
.\.venv\Scripts\python.exe -m app.verify outputs\match
.\.venv\Scripts\python.exe -m app.benchmark --existing-onnx models\best.onnx
```

The pipeline writes an annotated video, tracks CSV, statistics, tracker configuration, contact sheet and verification report. The verifier decodes the rendered output and checks the sampling, CSV, team-switch and tracker details. Add `--clean` to the verifier for clean-clip checks and `--swap-teams` to the pipeline to reverse team colors. ONNX models must expose compatible class names and YOLO outputs.

To fetch and prepare the public training dataset or run the recovery tests:

```powershell
.\.venv\Scripts\python.exe -m app.fetch_data
.\.venv\Scripts\python.exe -m app.prepare_data
$env:PYTHONPATH = $PWD.Path
.\.venv\Scripts\python.exe tests\check_training.py
.\.venv\Scripts\python.exe tests\check_hour.py
```

Browser tests additionally require Chrome, Node.js and Playwright Core (for example, `npm install --prefix .venv playwright-core`). Read [PROGRESS.md](PROGRESS.md) before training or recovery work; preserve existing proof directories and use new output paths for experiments.

## Data sources, licensing and privacy

- [Metrica Sports sample data](https://github.com/metrica-sports/sample-data) provides anonymized matches and events for trajectory validation.
- [StatsBomb Open Data](https://github.com/statsbomb/open-data) provides shot context and outcomes. Preserve attribution and follow its publication terms, including the [StatsBomb logo requirements](https://statsbomb.com/media-pack/) when publishing results.
- The [football player detection dataset](https://huggingface.co/datasets/martinjolif/football-player-detection) is attributed to Roboflow and identified as CC BY 4.0 in its `data.yaml`. Confirm the license and attribution terms before redistributing data or derived materials.
- The [pitch model](https://huggingface.co/SzymonKulpinski/football-pitch-detection-onnx) and [Ultralytics](https://github.com/ultralytics/ultralytics) are listed as AGPL-3.0; check the relevant model cards and project licenses for the exact assets you use. Verify redistribution rights for historical and specialized model weights before sharing them.
- Broadcaster footage is for authorized local testing only. Confirm match boundaries, club consent and footage rights before training or publishing derived material. Local data and roster information should remain private.

This project is an analysis aid, not an officiating system. Tracking labels, player counts, pitch coordinates, ball detections and shot estimates have known errors and vary with the footage. Review the evidence and limitations in [PROGRESS.md](PROGRESS.md) before relying on any metric.

## Historical backend and Phase 0–1 reference

The following legacy commands, asset notes, and measurements describe an earlier revision. They are retained for historical context only; use the current installation instructions above.

Run from the repository root in PowerShell with Python 3.12 and FFmpeg plus ffprobe on PATH. Use the supplied models/best.pt and sample videos. For a clean clone see the author's [model](https://drive.google.com/file/d/1DC2kCygbBWUKheQ_9cFziCsYVSRw6axK/view) and [sample](https://drive.google.com/file/d/1t6agoqggZKx6thamUuPAIdN_1zR9v9S_/view) and verify the hashes below before loading. Keep datasets, local media, generated artifacts and weights out of Git.

```powershell
python -m pip install -r requirements.txt
python -m pytest -q
python -m app.run_pipeline sample/sample_30s.mp4 --output-dir outputs/clean
python -m app.verify outputs/clean --clean
python -m app.run_pipeline sample/tv_botola_0-30.mp4 --output-dir outputs/tv
python -m app.verify outputs/tv
python -m app.benchmark --existing-onnx models/best.onnx
```

The CLI writes annotated.mp4, contact_sheet.jpg, tracks.csv, tracker.json and stats.json. The verifier independently decodes the export and checks sampling, CSV, team switches and tracker configuration. It writes verification.json. Add --swap-teams to reverse the two colours. Change the active model in models/registry.yaml. ONNX models must expose compatible class names and YOLO outputs. This version takes local files.

### Tracking and recovery

* The target is 5 samples/s, rounded to whole source frames. The measured rate is exported. Analysis pauses for replays and close-ups. The filter combines the supplied lower-left mint banner detector with the local upper-left goal indicator. The latter has a 5.5-second hold. Elsewhere the default grass HSV range is 35–90 with minimum saturation/value 40 and 25% minimum pitch area.
* Remove duplicate person hypotheses with more than 74% containment of the smaller box. Use ByteTrack with a 120-sample lost buffer. Associate across gaps using camera motion, velocity, shirt colour, size and a ByteTrack match bonus. A confirmed track requires three observations in five main samples. Export earlier observations belonging to the confirmed track. The tracker has no fixed person count. The JSON reports candidate IDs, unconfirmed observations, suppressed duplicates and raw ByteTrack counts.
* Team labels come from a persistent torso-colour KMeans model and a vote for each confirmed track. Raw changes are reported separately. Constant exported labels do not establish ground-truth identity. Ball rows have a blank ID. Ball coverage counts sampled main frames containing any ball detection. This is neither precision nor recall.
* Restart using the same command and output directory. SQLite commits detections per sample, keyed by source and model SHA-256, registry settings and sampling stride. Tracking state is reconstructed in order from cached boxes and the source frames. Rendering validates completed one-minute segments and rebuilds missing, stale or damaged ones. Only small frame buffers and contact images stay in RAM, while per-sample metadata grows with duration. Reserve space for the parts plus the final MP4. The exported video is silent.
* Timing in stats.json separates the current invocation from reused inference. The sum divided by duration is useful for a split detection and export run. It excludes model initialization, idle gaps and prior rendering. Use a new output directory for cold timing.

### Recovery tests and training

```powershell
python -m app.fetch_data
python -m app.prepare_data
$env:PYTHONPATH = $PWD.Path
python tests/check_training.py
python tests/check_hour.py
```

The [public dataset](https://huggingface.co/datasets/martinjolif/football-player-detection) is attributed to Roboflow, CC BY 4.0 according to its data.yaml. The provisional grouped split holds out source 08fd33. Confirm actual match boundaries and club consent before specializing a model. The training smoke test uses four images and has no accuracy purpose. The hour test uses a small generated video and a test detector.

[Colab notebook](training/FootballAI_Colab.ipynb) and [GPU training code](training/train_gpu.py) are retained for reproducibility. The completed 65-epoch run supersedes earlier smoke-test notes. Read PROGRESS.md before running any training or recovery command. Preserve existing proof directories and use new output paths for experiments.

---

## Historical baseline before 18 December 2026

The following describes a previous revision. Its 6 Hz sampling, track totals and commands are historical. The saved TV files were updated after that README was written. Use the commands and measurements above for the current version.


## Football 11 vs 11 Analysis — Phases 0–1

Backend-only implementation of the first two project phases. **Base code by
Abdullah Tarek, used with permission, adapted and extended by Abdelaziz
Lahder.** The permission was provided in writing: “yes i do / u can improve it”.

## Scope delivered

### Phase 0

- The original repository is preserved unchanged in `original/`.
- The active code is in `app/`; supplied reusable modules are in
  `new_functions/`.
- `models/registry.yaml` selects the enabled player model without code
  changes for future models.
- `app/benchmark.py` exports `best.pt` to dynamic-input ONNX and benchmarks
  CPU inference at 1280, 960, and 640.
- The locally supplied assets are the author's Drive-linked assets:

| Asset | Size | SHA-256 |
|---|---:|---|
| `models/best.pt` | 172,628,985 bytes | `53FCD08A5E5283D7BBA705F07FC04022A6AB73A2BA2A847D3BC8143C9ECAD2EB` |
| `sample/sample_30s.mp4` | 20,341,580 bytes | `077985A55B61FE2CA413221C082711655B7BA736A3BBD8FF97B4DFC0E5B03C57` |

Benchmark on 15 uniformly sampled frames, confidence 0.25, CPU, ONNX:

| Input | Median ms/frame | Players + goalkeeper avg | Referees avg | Ball frames |
|---:|---:|---:|---:|---:|
| 1280 | 2868.78 | 22.667 | 2.200 | 53.333% |
| 960 | 2283.48 | 21.067 | 2.733 | 46.667% |
| 640 | 961.43 | 20.067 | 2.667 | 40.000% |

The Phase 1 setting is 1280: it retains the highest measured player and ball
counts, although CPU processing is slow. The ONNX export succeeded and the
exact file is `models/best.onnx`.

### Phase 1

`app/run_pipeline.py` reads frames sequentially and runs detection on every
6-FPS sample. The shot filter is evaluated at that same rate, so main shots
are tracked continuously on every sampled frame and replay frames are excluded
from tracking. ByteTrack uses a 120-frame lost-track buffer. The annotated
video interpolates boxes between adjacent sampled detections; `tracks.csv`
contains only sampled detections. Team labels in the CSV and video use a
per-track majority vote. H.264 output is encoded with FFmpeg/libx264.

The pipeline writes:

- `annotated.mp4`
- `tracks.csv`
- `stats.json`
- `contact_sheet.jpg`

Replay/close-up frames, including the VAR/goal-banner replay sequence, are
labelled **“Replay - analyse en pause”**. `stats.json` reports each sampled
frame's detector counts and the resulting track-length distribution. The
pipeline uses CPU by default and selects CUDA automatically when available.

## Layout

```text
original/                  untouched upstream repository
app/                       Phase 0–1 backend and CLI
new_functions/             supplied shot filter, minimap, team shape
models/registry.yaml       pluggable model registry
models/best.pt             supplied YOLO model
sample/sample_30s.mp4      supplied 30-second sample
outputs/                   generated results
```

## Reproduce

Install pinned dependencies:

```text
python -m pip install -r requirements.txt
```

Run the Phase 0 benchmark:

```text
python -m app.benchmark --model models/best.pt --video sample/sample_30s.mp4
```

Run Phase 1:

```text
python -m app.run_pipeline sample/sample_30s.mp4 --output-dir outputs/sample
```

YouTube URLs are not downloaded by this backend yet; use a local clip.

## Phase 1 measured runs

Both clips were processed with `best.pt`, 1280 input, confidence 0.25,
detection at 6 FPS, CPU:

| Clip | Main-frame players avg / median / max | Track IDs | Ball sampled frames | Processing time |
|---|---:|---:|---:|---:|
| Author sample, 30 s | 18.601 / 19 / 23 | 196 | 60.638% | 621.371 s |
| Botola broadcast, 0:00–0:30 | 5.372 / 4 / 30 | 138 | 44.628% | 589.088 s |

The second clip is **Botola Pro Inwi, Wydad AC vs. Olympique Dcheira
Highlights**, downloaded from YouTube (`XbEizzHeFJM`), source segment 0:00–0:30.
Detected replay/close-up intervals were 0.00–2.00 s, 15.01–20.52 s, and
23.02–23.52 s. The sample clip had no detected replay interval.

The Botola result is weak for full-match analysis: the shot filter correctly
excluded several non-wide intervals, but the main-shot detector count averaged
only 5.372 players and the colour clusters varied substantially. These are
measured outputs, not estimates of actual players.

## Honest limits

No UI, dashboard, calibration, minimap, team-shape report, possession
calculation, or later-phase functionality is included. Track IDs can still
fragment. Ball detection is reported, not inferred. Team labels are
frame-level jersey-colour clusters aggregated by track; errors in per-frame
clustering can still produce a wrong majority label. There are no metres or
calibrated positions.
