# Object Detection Model Recommendation

**Project:** CircuLens  
**Date:** 2026-11-22  
**Dataset:** 125 images / 242 bounding boxes / 5 classes (chili pepper quality)

---

## Dataset Constraints

| Constraint | Value | Implication |
|---|---|---|
| Total images | 125 | Extremely small for detection training |
| Training images (~70%) | ~87 | ~17 per class |
| Annotation format | COCO JSON | Native support required or easy conversion |
| Rotation (OBB) | 197/242 boxes non-zero | Approximated as axis-aligned for initial training |
| Image size | 256×256 px | Small images; model must handle well |
| Classes | 5 | Moderate multi-class detection |

---

## Candidates Evaluated

### 1. YOLOv8n (Ultralytics) ✅ **Recommended**

| Attribute | Detail |
|---|---|
| License | AGPL-3.0 (free for research/non-commercial) |
| Pretrained weights | COCO-pretrained available, download with one line |
| Training API | `model.train(data=..., epochs=..., imgsz=...)` — minimal boilerplate |
| COCO input | Native — accepts COCO JSON directly with Ultralytics format converter |
| Inference speed | Fast on CPU; real-time on GPU |
| Model size | YOLOv8n: ~3.2M parameters, ~6 MB |
| Small dataset handling | Strong — COCO pretrained weights transfer well to small custom datasets |
| Community / docs | Extensive, actively maintained (Ultralytics) |
| OBB support | YOLOv8-OBB variant exists for rotated boxes (future upgrade path) |

**Why chosen:** Best trade-off of ease-of-training, pretrained weight quality, and
small-dataset transfer performance for a 125-image dataset. The fine-tuning API is
simple enough to run without custom training loop boilerplate.

---

### 2. RT-DETR-s (Transformer-based)

| Attribute | Detail |
|---|---|
| License | Apache-2.0 |
| Pretrained weights | Available (COCO) |
| Training API | More complex (HuggingFace Transformers or PaddlePaddle) |
| COCO input | Supported |
| Small dataset | Transformers generally require more data to fine-tune stably |
| Inference speed | Slower than YOLOv8n on CPU |

**Decision:** Rejected. Transformer architectures typically generalize worse than
CNN-based detectors on very small datasets without extensive augmentation.

---

### 3. SSD-MobileNetV2

| Attribute | Detail |
|---|---|
| License | Apache-2.0 |
| Pretrained weights | Available (COCO via TensorFlow Model Zoo) |
| Training API | TensorFlow Object Detection API — high setup complexity |
| COCO input | Supported |
| Small dataset | Moderate — lighter architecture helps, but TF setup is heavy |

**Decision:** Rejected. Setup overhead is too high relative to benefit given
Ultralytics YOLOv8 handles the same use case with far less configuration.

---

### 4. FCOS (Fully Convolutional One-Stage)

| Attribute | Detail |
|---|---|
| License | Various (Detectron2 / MMDetection wrappers) |
| Pretrained weights | Available |
| Training API | MMDetection or Detectron2 — complex config system |
| Small dataset | Decent, but config complexity reduces iteration speed |

**Decision:** Rejected. Config system overhead is not justified at this dataset size.

---

## Recommended Architecture: YOLOv8n

**Model checkpoint target:** `models/circulens_detect_yolov8n.pt`

### Training plan

```python
from ultralytics import YOLO

model = YOLO("yolov8n.pt")  # starts from COCO pretrained weights

model.train(
    data="data/cvat/yolo_dataset.yaml",  # see below
    epochs=100,
    imgsz=256,
    batch=16,
    lr0=0.001,
    patience=20,
    augment=True,          # enables mosaic, HSV, flip, scale jitter
    degrees=10,            # additional rotation augmentation
    seed=42,
)
```

### Dataset YAML (to be created before training)

```yaml
# data/cvat/yolo_dataset.yaml
path: .
train: data/cvat/splits/train_yolo/images
val:   data/cvat/splits/val_yolo/images

nc: 5
names: [damaged, dried, ripe, old, unripe]
```

> [!NOTE]
> Ultralytics requires YOLO-format `.txt` label files, not COCO JSON directly.
> A conversion script (`data/cvat/convert_to_yolo.py`) must be written to convert
> `splits/train.json` → YOLO label `.txt` files and arrange images.
> This is tracked as the next dataset pipeline step.

### Expected metrics (preliminary estimate, unverified)

Given 125 images with COCO-pretrained weights and heavy augmentation:

- mAP@0.5 may reach 0.40–0.65 on the test set
- Results are highly sensitive to augmentation settings
- **Do not treat these estimates as commitments** — actual training required

---

## OBB Decision

Initial training uses **axis-aligned approximation**: the `rotation` attribute is
discarded and `[x, y, w, h]` from COCO is used as-is.

If axis-aligned mAP is insufficient, the upgrade path is:
- Use `YOLOv8-OBB` model variant
- Convert COCO OBB format to Ultralytics OBB format (requires CVAT re-export in OBB format)

---

## EfficientNet Preservation

The existing classification model (`backend/api/analyze.py`) is **not modified**.
Detection runs as a completely separate API endpoint (`/api/detect`).
Both can run simultaneously if the respective checkpoints are present.

---

## Dependency

```
ultralytics>=8.0
```

Add to `backend/requirements.txt` before training or running inference.
Ultralytics installs PyTorch-compatible inference; ensure torch version compatibility
with the existing `backend/` environment.
