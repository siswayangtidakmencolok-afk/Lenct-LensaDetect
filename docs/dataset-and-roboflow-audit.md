# CircuLens — dataset & Roboflow audit

Date: 2026-11-26 · Read-only. No data was changed, no model was trained.

## 1. Dataset (`data/cvat/`)

| Check | Result |
|---|---|
| Images / annotations | **125 / 242** (all images annotated, all files present on disk, no extra files) |
| Classes | damaged, dried, ripe, old, unripe (COCO ids 1–5) |
| Per class (annotations) | unripe 64 · ripe 56 · damaged 42 · old 42 · dried 38 |
| Image size | all **256×256** |
| Objects per image | 1: 67 · 2: 18 · 3: 25 · 4: 11 · 5: 4 |
| Exact duplicate files | 0 |
| Split (train/val/test) | 85/20/20 images · 169/40/33 annotations · no image in two splits |
| Sources (from filenames) | `new_mexico_green_chile` 70 · `chile_pepper` 55; 13 capture days (2022-05-30 → 2022-09-16) |

### Problems found

1. **Rotated boxes exported as axis-aligned boxes.** 196 of 242 annotations carry a CVAT `rotation`
   attribute ≠ 0 (112 under 15°, 75 at 15–45°, 9 at ≥45°). COCO `bbox` ignores rotation, so for elongated
   chilies these boxes are loose or offset. Whether the Roboflow upload kept or dropped rotation is unknown.
2. **Near-duplicate leakage across splits.** Consecutive shots of the same scene taken ≤60 s apart land in
   different splits **35 times** (e.g. `unripe_105` train / `unripe_125` val, 10 s apart). Every capture day
   appears in at least two splits. Test/val scores are therefore likely optimistic.
3. **6 boxes slightly outside the image** (e.g. x = −2.0, or y+h > 256). Minor; clip before training.
4. **Filename class ≠ annotation:** `old_072` is labelled only `damaged`; `old_075` has old+unripe;
   `unripe_111` has dried+unripe. These may be correct (multi-object images) but should be reviewed.
5. **Size.** 20 test images / 33 test boxes (4 `old`). A single image changes per-class AP by several points;
   the reported mAP (42.8 % / 45.2 %) cannot support general performance claims.

### Not verifiable from the repo

- Whether these exact 125 images / splits were the ones uploaded to Roboflow and used to train either model.
  Requires the Roboflow dataset version export or the version's image list.
- The existing `data/cvat/AUDIT_REPORT.md` (2026-11-22) was left untouched.

## 2. Roboflow integration (`backend/services/detection_service.py`)

**Status: not verified to produce predictions.**

What the code does: POSTs the base64 image to
`https://serverless.roboflow.com/{workspace}/workflows/{workflow_id}` with input name `image`, then searches the
JSON for a `predictions` list, converts center-xywh to top-left xywh, clamps to the image, and filters at 0.25.

Findings:

- The earlier response `{"outputs":[{}],"profiler_trace":[]}` means the workflow returned an **empty output
  object**. This points at the workflow definition (no output bound to a model step, or the input name does
  not match), not at the model. The parser turns this into `[]`, i.e. a "successful" zero-detection result.
- Per-image `ValueError`/unexpected exceptions in `api/detect.py` are also reported as zero detections.
- No model ID, project slug or version is recorded anywhere in the code. Direct hosted inference is not
  implemented.
- Labels outside the 5 classes pass through the backend (the new frontend ignores them).
- EXIF orientation is not applied before reading image size; phone photos may get misaligned boxes.
- The API key is read only from the environment and is not logged (the raw response is logged, not the payload).

Verified live (2026-11-26, no API key in the test shell):
`GET /` → `{"status":"ok"}`, `GET /api/health` → healthy, `GET /api/detect/health` → `inference_available:false`,
`POST /api/detect` → `success:false, inference_available:false`. **No inference was tested.**

## 3. How to validate (run locally, key stays in your terminal)

```powershell
cd "C:\Users\ASUS\Downloads\Data Ayah\circulens\backend"
$env:ROBOFLOW_API_KEY = Read-Host "Roboflow key" -AsSecureString | ConvertFrom-SecureString -AsPlainText  # PS7
#   (Windows PowerShell 5.1: $env:ROBOFLOW_API_KEY = "<paste locally>")
.\.venv\Scripts\python.exe scripts\validate_roboflow.py --split test --limit 5
```

Step [1] lists the workspace projects and versions from the official API, which gives you the real project
slug. Then set the model to compare directly (copy it, don't guess):

```powershell
$env:ROBOFLOW_MODEL_ID = "<project-slug>/<version>"
.\.venv\Scripts\python.exe scripts\validate_roboflow.py --split test --limit 5
# if the workflow input is not called "image":
.\.venv\Scripts\python.exe scripts\validate_roboflow.py --workflow-input <name>
```

Then through the app API:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
curl.exe http://127.0.0.1:8000/api/detect/health
curl.exe -F "images=@..\data\cvat\images\ripe_079__new_mexico_green_chile_ripe_IMG_20220602_084708.jpg" http://127.0.0.1:8000/api/detect
```

For each image the script prints the response shape, every prediction with confidence, ground-truth matches
(IoU ≥ 0.5 and same label), labels outside the 5 classes, and out-of-bounds boxes.
