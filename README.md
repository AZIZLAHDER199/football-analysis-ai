# Football AI • 11 vs 11

Base code by Abdullah Tarek, used with permission, adapted and extended by Abdelaziz Lahder.

[Dépôt GitHub public](https://github.com/AZIZLAHDER199/football-analysis-ai) · Le code source et les notebooks y sont publiés ; les vidéos, jeux de données, résultats générés et grands modèles restent exclus du dépôt.

## Ouvrir le studio Onze

Sur ce PC, dans PowerShell, exécuter la commande suivante. Le lanceur démarre le serveur local et ouvre la page dans le navigateur par défaut.

```powershell
Set-Location 'C:\Users\lenovo\Desktop\football_analysis'
.\Lancer.cmd
```

Adresse locale [127.0.0.1:8765](http://127.0.0.1:8765/). Laisser la console ouverte. Ctrl+C arrête le serveur. Un second lancement réutilise le serveur s’il répond. On peut aussi lancer `.venv\Scripts\python.exe -m app.studio --open`. Serveur FastAPI réservé à la machine locale. Le navigateur dessine les calques sans relancer la détection.

1. Dans **Plan large**, avancer à 4 s et sélectionner un joueur. Dans l’effectif, indiquer nom, numéro et couleurs des équipes puis appliquer. Tester les boutons d’affichage pendant la lecture. Après une rupture de suivi, confirmer à nouveau l’association. Les noms sont saisis par le coach, sans identification biométrique.
2. Sélectionner une équipe ou une piste. Activer la carte, la chaleur et les traces. Les données métriques exigent une géométrie validée. En caméra fixe, placer au moins cinq correspondances bien réparties entre le terrain et l’image. En mode TV, les repères automatiques sont propagés pendant de courtes périodes. La couverture varie selon le plan.
3. Dans **Résumé TV**, observer la suspension des statistiques. Utiliser le ralenti VAR et la ligne indicative sans en déduire une décision officielle. Le profil de diffusion est dans `models/broadcast.json`.
4. Dans **Étude des tirs**, comparer l’annotation à la flèche, masquer la probabilité ou regarder le ralenti. Cette reconstitution emploie les trajectoires de référence Metrica Sports. Les images courantes peuvent ne produire aucune flèche. Le vert indique une direction cadrée estimée, le rouge un écart ou un obstacle et le jaune une incertitude. Une fourchette représente la conversion observée dans un groupe comparable. Elle reste cachée si le contexte manque.
5. Ouvrir **Exporter**. La vidéo initiale est disponible immédiatement. Le rendu personnalisé utilise les options visibles, le filtre et l’effectif. Le rapport HTML, les CSV, la planche et les JSON restent disponibles séparément. Les MP4 annotés sont muets.
6. Dans **Quasi-direct**, choisir le fichier pour calculer de nouvelles détections, une caméra, un partage de fenêtre ou une source HTTP MJPEG autorisée par le navigateur. Le mode simulation lit les résultats enregistrés. Les chiffres d’une caméra distante sans horodatage commencent à l’arrivée. Les affectations du direct restent temporaires. Quitter le mode avant de changer de vidéo.
7. Importer un MP4 ou un extrait YouTube autorisé. Le mode qualité est coûteux sur CPU. Les tâches de fond enregistrent leurs résultats sous `outputs/studio`. Après interruption, choisir le même match et **Reprendre**. Garder la source, le cache SQLite et les morceaux encodés. Pour reprendre un export personnalisé, redemander les mêmes options.

### Modèle spécialisé

Les 65 époques Colab sont terminées. Ne pas relancer l’entraînement. Télécharger le fichier original depuis [Drive](https://drive.google.com/drive/search?q=football11n.zip), dossier `Football_AI/football11n-v1`. Dans le panneau Qualité choisir le ZIP ou lancer la comparaison à partir de Downloads.

```powershell
.venv\Scripts\python.exe -m app.compare --deploy
```

L’empreinte attendue est `7e7404d978ff6719c78e003f0e68ed2e4fd27f5b3fc9f0a987f1b71c0e1babff`. Le comparateur contrôle les fichiers, choisit sur 49 images de validation, puis confronte les performances sur 33 images réservées aux références football et généraliste. Seule une décision positive active le modèle rapide à la session suivante. Le modèle qualité reste disponible. Consulter `outputs/training/football11n/comparison.json` et `deployment.json`. En attendant, YOLO11n COCO confond les rôles et manque souvent le ballon.

[Mesures et reprise](PROGRESS.md) · [Préparation](PREFLIGHT.md). Le dépôt conserve les sources. Les modèles lourds, médias et analyses locales sont exclus de Git. Pour une nouvelle installation, utiliser Python 3.12, FFmpeg et ffprobe, recréer .venv puis installer requirements.txt, rétablir les médias et modèles de confiance, produire les deux analyses initiales puis lancer `python -m app.analysis`. Les essais navigateur requièrent Chrome, Node et `npm install --prefix .venv playwright-core`. Le lancement sur ce PC utilise les résultats déjà présents.

### Sources et conditions

* [Metrica Sports](https://github.com/metrica-sports/sample-data) fournit les matchs anonymisés et événements pour valider les trajectoires. [StatsBomb Open Data](https://github.com/statsbomb/open-data) fournit le contexte et les issues des tirs. Conserver l’attribution et respecter les conditions de diffusion, y compris le [logo StatsBomb](https://statsbomb.com/media-pack/) pour la publication de résultats. Les vidéos de diffuseurs restent réservées aux essais locaux autorisés.
* [Modèle terrain](https://huggingface.co/SzymonKulpinski/football-pitch-detection-onnx) et [Ultralytics](https://github.com/ultralytics/ultralytics) sous AGPL-3.0 selon leurs fiches. Vérifier les droits de redistribution des poids historiques et spécialisés avant partage. Les données locales et les effectifs restent privés.

## Backend commands for a new installation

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
