# CircuLens Project Audit

**Audit date:** 2026-11-18  
**Repository:** `C:\Users\ASUS\Downloads\Data Ayah\circulens`  
**Branch:** `feature/circulens-frontend`

This audit describes files present in the repository at review time. Dataset contents, model inference, and reported training metrics are marked unknown when their source artifacts are absent. The five names in the API are code-defined output labels; they do not verify the dataset's annotations or the model's real-world performance.

## A. Project Overview

CircuLens is a backend prototype for batch image classification and rule-based produce handling advice. The active API accepts one or more images plus batch context, classifies each image into one of five code-defined quality labels, aggregates the predictions, and calculates quality, contextual risk, estimated at-risk quantity, findings, recommendations, and circular handling options.

The implementation is produce-oriented, but the actual commodity scope cannot be established from the available data. The API's `crop_type` is a required free-text field that is echoed into the response; it is not used to condition or validate the classifier. The repository has no frontend implementation.

## Repository Inventory

| Files | Purpose evidenced by implementation |
| --- | --- |
| `backend/main.py` | Creates the FastAPI app, CORS policy, API router, root route, and health route. |
| `backend/api/analyze.py` | Active `/api/analyze` endpoint, PyTorch model loading, image inference, response aggregation, findings, recommendations, and circular options. |
| `backend/api/analyze_backup.py` | Alternate/backup implementation of the same analysis route and model loading. It is not included by `backend/main.py`. |
| `backend/services/risk_engine.py` | Risk score, quality score, at-risk quantity, and a separate structured recommendation helper. The active endpoint uses the three calculation functions but defines its own recommendation logic. |
| `backend/risk_engine.py` | Separate risk engine module; it is not imported by the active API. |
| `backend/requirements.txt` | Declares FastAPI, multipart, and Uvicorn dependencies. It does not declare the API's PyTorch, torchvision, or Pillow imports. |
| `analyze_dataset_distribution.py` | Dataset scanner/report generator configured for a chili source directory and several normalized quality dataset directories. |
| `audit_dataset.py`, `audit_dataset_*.py` | Image integrity, duplicate, leakage, and semantic duplicate audit scripts, configured to read ignored local dataset folders. |
| `audit_quality_*.py` | Quality label, source, split, sequence, and visual audit scripts. Several expect manifests and reports absent from this checkout. |
| `audit_quality_v4_final.py` | TensorFlow EfficientNetB0 baseline training/evaluation script. It expects an external manifest and writes artifacts under `reports/quality_baseline_v4`. |
| `analyze_dataset_distribution.py`, `audit_dataset.py`, `audit_dataset_duplicates.py`, `audit_dataset_leakage_v2.py`, `audit_dataset_semantic_duplicates.py` | Dataset inventory/distribution, image integrity, duplicate, leakage, and semantic-duplicate audits. They expect local dataset directories. |
| `audit_clean_sequence_distribution.py`, `audit_quality_clean_visual.py`, `audit_quality_labels.py`, `audit_quality_source_labels_v1.py`, `audit_quality_sources.py`, `audit_quality_v2_sequence_distribution.py`, `audit_quality_v3_final.py`, `audit_quality_v3_sequence_distribution.py`, `audit_quality_v3_visual.py`, `audit_quality_v4.py`, `audit_quality_visual.py` | Quality label, source, sequence/split, and visual audits. They expect local manifests, images, or generated report paths. |
| `analyze_cross_sequence_root_cause.py`, `analyze_quality_errors.py`, `analyze_quality_errors_v5.py`, `analyze_quality_finetune_v1.py`, `analyze_sequence_0048_post_review.py`, `analyze_sequence_0125_post_review.py`, `analyze_sequence_0136_error_pattern.py`, `analyze_sequence_0136_post_review.py`, `analyze_training_distribution_v6.py`, `analyze_v3_domain_disjoint.py`, `analyze_v3_domain_disjoint_images.py`, `analyze_v3_domain_disjoint_visual.py`, `analyze_v3_label_mapping.py`, `analyze_v5_v6_errors.py`, `analyze_v6_ripe_unripe_global.py`, `analyze_v6_sequence_patterns.py` | Prediction error, label mapping, source/sequence comparison, visual review, and training distribution analysis utilities. Their required prediction/audit artifacts are not present; `analyze_quality_finetune_v1.py` compares existing prediction CSVs and is not a training script. |
| `backend/test_ripe_batch.sh` | Shell-level test/request artifact; its presence does not establish that the model or endpoint is currently runnable. |
| `backend/services/__init__.py`, `backend/api/__init__.py` | Python package markers. |
| `.gitignore` | Excludes virtual environments, datasets, training logs, and related local artifacts. |

There is no tracked `frontend/`, `DESIGN.md`, dataset directory, reports directory, or model checkpoint in this checkout. A local `backend/venv/` is ignored and not treated as a source artifact. The worktree already had a deleted `backend/services/eva` entry and untracked `.agents/` and `skills-lock.json`; they were left untouched.

## B. Dataset Findings

| Item | Finding |
| --- | --- |
| Dataset name | **UNKNOWN as an actual present dataset.** Scripts refer to `dataset/chili/dataset 1`, normalized directories such as `dataset/circulens_quality`, and the training manifest `dataset/circulens_quality_clean_v4/quality_clean_v4_manifest.csv`. These are expected paths, not present contents. |
| Dataset location | No `dataset/`, `data/`, or `datasets/` directory exists in this checkout. `.gitignore` explicitly excludes these local data directories. |
| Actual product categories | **UNKNOWN.** `analyze_dataset_distribution.py` describes `dataset_1` as a chili source and its folder parser includes examples for Bell Pepper, Chile Pepper, New Mexico Green Chile, and Tomato. This documents expected folder-name patterns only; absent images and annotations prevent confirming which commodities are actually included. |
| Actual annotation labels | **UNKNOWN for the available data.** The API and audit/training code define the names `damaged`, `dried`, `old`, `ripe`, and `unripe`. This is not proof that those labels exist in the dataset or are consistently annotated. |
| Number of classes | **Five code-defined output labels** in the active API and V4 baseline script. Actual dataset class count is **UNKNOWN**. |
| Image count per class | **UNKNOWN.** No image files or manifest are present to count. |
| Label provenance | **UNKNOWN.** Audit scripts inspect source and sequence metadata, but the manifest and source records are missing. The repository does not establish whether labels were manually assigned, inherited from a source, or reviewed under a documented protocol. |
| Data splits | The V4 training script expects a manifest with `train`, `val`, and `test` split values and partitions on that field. Whether the dataset contains these splits, their sizes, or whether the final model used them is **UNKNOWN**. |
| Preprocessing and augmentation | The V4 baseline script resizes decoded JPEG images to 224×224 and uses training-only horizontal flips, brightness and contrast changes, plus Keras horizontal flip, rotation, and zoom augmentation. The active API separately applies a 224×224 RGB resize and ImageNet mean/std normalization. These are code paths, not proof that the deployed checkpoint was trained with matching preprocessing. |
| Licensing | **UNKNOWN.** No dataset license or provenance document was found. |

**Dataset conclusion:** Dataset suitability, commodity coverage, class balance, labeling quality, and split integrity cannot be verified without the ignored dataset and manifest artifacts. Do not describe this as a verified chili-only or all-produce model. The analysis script's chili path and its multi-commodity examples are not sufficient evidence either way.

## C. Computer Vision Findings

### Active API model path

`backend/api/analyze.py` constructs a PyTorch `torchvision.models.efficientnet_b0(weights=None)` architecture and replaces the classifier head with a linear layer sized for the five code-defined labels. It loads weights from `../models/circulens_quality_efficientnet_b0_finetuned.pth` at module import time, then switches the model to evaluation mode. The expected checkpoint is absent from this repository, so **model loading and inference are unverified and cannot currently be considered operational**. Since `backend/main.py` imports this API module at startup, the missing checkpoint can also prevent the app from importing and serving even its health route.

For each image, the API converts to RGB, resizes to 224×224, converts to a tensor, normalizes with ImageNet channel statistics, runs a forward pass, applies softmax, and returns the highest-probability label and value as a percentage. This is **whole-image, single-label classification**, repeated independently for each uploaded image. There is no object detection, bounding box, segmentation mask, or within-image multi-object localization. Batch aggregation happens after the per-image predictions.

The confidence value is the maximum softmax output. The code does not calibrate it, so it should be presented as the model's returned confidence value, not as verified probability of correctness.

### Training evidence and compatibility gap

`audit_quality_v4_final.py` defines a TensorFlow/Keras EfficientNetB0 baseline: ImageNet pretrained backbone frozen, global average pooling, dropout 0.30, five-unit softmax head, Adam at 1e-3, sparse categorical cross entropy, class weights, batch size 32, and up to 30 epochs with validation-loss checkpointing, learning-rate reduction, and early stopping. Its data pipeline applies the augmentations listed in Section B. It also contains code to evaluate a test split and emit accuracy, classification reports, balanced accuracy, F1, confusion matrix, and error artifacts.

This baseline script saves `.keras` artifacts under `reports/quality_baseline_v4`; the active API expects a PyTorch `.pth` state dictionary named as a fine-tuned EfficientNet model. No conversion or matching PyTorch fine-tuning script, saved training outputs, checkpoint, or metric report is present in the checkout. Therefore the V4 script does **not** establish the origin or quality of the API checkpoint.

| Model/evaluation item | Finding |
| --- | --- |
| API architecture | PyTorch EfficientNet-B0 with a five-output linear head, as defined in source. |
| API checkpoint | Expected path absent; inference unverified. |
| Baseline training architecture | TensorFlow/Keras EfficientNetB0 baseline, distinct from the API implementation. |
| Training run / actual epoch count | **UNKNOWN.** Script config permits up to 30 epochs; no run artifacts are present. |
| Accuracy, precision, recall, F1, confusion matrix | **UNKNOWN.** The script can generate these, but no measured outputs are available. |
| Supported commodities and generalization | **UNKNOWN.** No dataset, model artifact, or evaluation by commodity is available. |

## D. Backend Findings

### Routes

| Method and path | Behavior |
| --- | --- |
| `GET /` | Returns a static running message and `status: ok`. |
| `GET /api/health` | Returns static `status: healthy` and service name. It does not check model readiness. Because the active API loads the checkpoint during import, missing weights may prevent startup before this route is available. |
| `POST /api/analyze` | Accepts multipart form fields and images, performs per-image classification, calculates batch summaries, and returns JSON. |

No history, authentication, user, database, or persistence route exists. The API keeps no analysis records after the request finishes.

### `/api/analyze` request

| Field | Type and requirement in code | Use |
| --- | --- | --- |
| `crop_type` | Required form string | Echoed into the response. It does not select or validate a model class. |
| `quantity` | Required form float | Used to estimate at-risk quantity. No positive-value validation is defined. |
| `harvest_age` | Required form string | Used by exact-value business rules for `3-4`, `5-7`, and `7+`. |
| `storage_location` | Optional form string, default empty | Rules recognize `open`, `transport`, and `market`. |
| `temperature` | Optional form float, default `None` | Risk/recommendation rules use numeric thresholds such as 10, 27, and 30; no explicit unit validation is defined. |
| `humidity` | Optional form string, default empty | Rules recognize `high` and `low`. |
| `notes` | Optional form string, default empty | Echoed into the response; no further logic uses it. |
| `images` | Required multipart list of uploaded files | Each file is read and passed to Pillow. The API declares no MIME allowlist, image size limit, image count limit, or explicit format list. |

Images that Pillow can open are processed; failures are caught per image and skipped after logging. If no image yields a prediction, the endpoint returns `{"success": false, "message": "No valid images were provided."}`. It does not return a detailed per-file error list for the active implementation. No maximum upload size is enforced in endpoint code.

### Successful response

The active success response contains:

- `success` and `message`.
- `batch`: echoed crop type, quantity, harvest age, storage location, temperature, humidity, notes, and count of valid predictions (`image_count`).
- `analysis`: aggregate `quality` (`mixed` or the dominant label at a 70% threshold), calculated `quality_score`, average per-image `confidence`, calculated `risk_level`, calculated `risk_score`, `risk_factors`, and `estimated_at_risk_kg` range.
- `distribution` and `distribution_percentage`: counts and percentages for the five API labels.
- `findings`: generated descriptions of per-class counts and mixed batches.
- `recommendations`: up to five rule-generated strings.
- `circular_options`: rule-derived labels from `Sell Fresh`, `Process`, `Preserve`, and `Recover`.
- `predictions`: one record per successfully processed image with `filename`, `quality`, and `confidence`.

### Calculated business logic versus model output

- **Model output:** Per-image label and maximum softmax score, if the missing checkpoint can be loaded.
- **Derived summaries:** Class counts/percentages, batch condition, average confidence, and findings, computed from the returned labels.
- **Quality score:** `100 - 100 × (damaged + 0.65×dried + 0.45×old) / valid image count`, rounded and clamped to 0–100. `unripe` is not treated as deterioration in this calculation.
- **Risk score:** Starts with 70 times the share of `damaged`, `dried`, and `old` predictions, then adds context points: temperature ≥30 (+20), ≥27 (+10), ≤10 (+3); humidity high (+10) or low (+5); harvest age `5-7`/`7+` (+10) or `3-4` (+5); storage `open`/`transport`/`market` (+5). It is rounded and capped at 100. High is ≥60, moderate is ≥30, otherwise low.
- **Estimated at-risk quantity:** Quantity times the deterioration share, adjusted by 1.10 for high risk, 1.05 for moderate, and 1.00 otherwise; capped at the supplied quantity, then returned as an 80%-to-100% range. This is a code-derived estimate, not a measured loss amount.
- **Recommendations:** Static rule-based text based on class shares, temperature, humidity, harvest-age strings, storage-location strings, and risk level. These are backend-generated suggestions, not model predictions or validated agronomic advice.
- **Circular options:** Deterministic labels based on class presence: ripe enables `Sell Fresh`; damaged or old enables `Process`; dried or old enables `Preserve`; damaged enables `Recover`. These options are not connected to an execution, marketplace, or recovery service.

`backend/services/risk_engine.py` also defines a structured `generate_decision_recommendations()` helper, but `backend/api/analyze.py` does not call it. The active endpoint has a separate local recommendation function and emits strings instead of the helper's priority/action/reason/pathway objects. `backend/risk_engine.py` is also not imported by the active app.

### Error handling and runtime constraints

- Model loading happens at module import, without a graceful unavailable-model state. The expected checkpoint is missing.
- Required form fields rely on FastAPI parsing; the route defines no domain validation for crop type, quantity range, enumerated contexts, MIME type, upload size, or number of images.
- Individual image processing exceptions are logged and skipped. A fully invalid upload set receives a `success: false` JSON object; an HTTP status override is not specified in the handler.
- `backend/main.py` allows the CORS origin `http://localhost:5173` only. A frontend served from a different host/port may be blocked by the browser unless backend configuration changes, which is outside the approved frontend scope.
- `backend/requirements.txt` does not declare `torch`, `torchvision`, or Pillow (`PIL`), though active API modules import them. Reproducible backend installation is therefore not established by the declared requirements alone.

## E. Actual Product Capabilities

### Implemented and verified by source inspection

- FastAPI route definitions for root, health, and batch analysis.
- Multipart request contract and response structure described above.
- Source code for a PyTorch EfficientNet-B0 classification path with five code-defined labels.
- Per-image prediction aggregation and rule-based quality, risk, at-risk quantity, finding, recommendation, and circular-option calculations.
- No persistent history or authentication implementation.

“Verified” here means the code path exists; it does not mean the missing model-backed route has been run successfully.

### Implemented but not verified at runtime

- Actual image classification and returned confidence, because the required checkpoint is absent.
- Health route availability, because app import loads the missing checkpoint first.
- The expected dataset's class contents, commodity coverage, size, annotation quality, and split integrity.
- Model evaluation metrics and the provenance/compatibility of the API checkpoint.
- Browser API integration, because no frontend exists and the backend was not run.

### Not implemented

- Object detection, instance localization, segmentation, or multi-object boxes within one image.
- Commodity-specific model selection or crop validation.
- Persistent analysis history, database, accounts, authentication, or role management.
- Export/report endpoints, notifications, storage integrations, marketplace actions, or execution of circular options.
- A documented upload size/file-count policy or explicit image MIME allowlist.
- A verified production readiness or model monitoring interface.

### Potential future features, subject to new backend/data evidence

- Persistent history only after a storage layer and history API exist.
- Commodity-specific analysis only after the dataset and checkpoint establish the supported products.
- Detection/localization only after an appropriate model and API response are implemented.
- Trend charts only after persistent, real analysis data is available.

## F. Frontend Scope Recommendation

The frontend should be a focused batch-analysis interface for the existing API contract, with capability and model availability stated plainly.

1. **Single analysis workflow:** one page or tightly scoped dashboard/analyze flow with a multipart form matching the exact field names. Allow multiple image files because the endpoint accepts a list. Present crop type as recorded context only; do not imply the model validates that crop.
2. **Dataset/model limitation notice:** explain that the API's five labels are source-defined labels, the dataset's actual commodities are unverified, and inference is unavailable until the expected checkpoint is installed and the backend can start. Do not describe the model as chili-only, all-food, or verified.
3. **Results view:** when a real successful API response exists, separate each image's returned label/confidence from batch summaries and from calculated business outputs. Show the quality score, risk score/level, estimated-at-risk range, factors, findings, recommendations, and circular options with clear labels that identify them as rule-based calculations or suggestions.
4. **Error and unavailable states:** surface network errors, FastAPI validation errors, `success: false`, and the known model-unavailable condition. Never fill a failed request with sample success data. A health response alone must not be treated as proof that model inference is ready, because the route only reports static health and startup imports the model.
5. **No persistent-history page:** there is no history endpoint or database. If recent analyses are useful in a later approved design, limit them to an explicitly temporary browser session and do not imply persistence.
6. **No analytical charts by default:** there are no historical or measured project metrics. A chart may only visualize the current response's actual class distribution, with the response data clearly identified.

Recommended user-entered context controls are `crop_type`, `quantity`, `harvest_age`, `storage_location`, `temperature`, `humidity`, `notes`, and `images`, using backend-accepted names and handling optional values as implemented. Since allowed values/units are not fully validated or documented by the API, the UI must avoid presenting unsupported precision or claiming those fields are enforced categories. The backend's recognized rule values can be shown as examples only if clearly framed as the current logic's recognized strings.

No frontend implementation has been started. Frontend work should begin only after this audit and scope are reviewed and explicitly approved.

## G. Technical Limitations and Blockers

1. **Missing model checkpoint:** `models/circulens_quality_efficientnet_b0_finetuned.pth` is not present. The active API loads it during import, so inference is unverified and the backend may fail to start.
2. **Dataset and report artifacts are external/ignored:** dataset, manifest, and generated report paths referenced by scripts are absent. Counts, class truth, provenance, metrics, and licensing are unknown.
3. **Training/inference mismatch:** the in-repository V4 baseline uses TensorFlow and saves Keras artifacts; the API uses PyTorch and expects a `.pth` checkpoint. No conversion or matching training provenance is available.
4. **Dependency declaration gap:** the backend requirements omit imported ML/image packages.
5. **Readiness/API caveats:** the health response is static, upload limits and accepted MIME types are unspecified, and the CORS allowlist contains only `http://localhost:5173`.
6. **No data persistence:** analyses cannot be revisited through a backend history API.

## Evidence File Index

- API setup, CORS, root, and health: `backend/main.py`
- Active model, preprocessing, prediction, request and response: `backend/api/analyze.py`
- Alternate API implementation: `backend/api/analyze_backup.py`
- Active risk and estimate formulas plus unused structured recommendations: `backend/services/risk_engine.py`
- Undeclared runtime imports: `backend/requirements.txt`
- Dataset paths, commodity-folder examples, and code-defined quality labels: `analyze_dataset_distribution.py`
- Expected manifest fields, five code labels, split handling, preprocessing, training configuration, and metric-generation code: `audit_quality_v4_final.py`
- Dataset/data/report exclusion rules: `.gitignore`
