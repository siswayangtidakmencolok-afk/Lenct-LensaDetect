"""
Detection service: interacts with Roboflow Serverless Workflow for Object Detection.

Workflow Details:
- Workspace: fhazwan-athar-ramadhan
- Workflow ID: circu-hno8b
- API URL: https://serverless.roboflow.com
- Expected Output Classes: damaged, dried, old, ripe, unripe

Kept strictly separate from analyze.py (EfficientNet classification).
Does NOT touch or modify the existing classifier.
"""

from __future__ import annotations

import base64
import json
import os
import urllib.error
import urllib.request
from io import BytesIO
from typing import Any

from PIL import Image

# ======================================================
# ROBOFLOW CONFIGURATION
# ======================================================

ROBOFLOW_WORKSPACE = os.getenv("ROBOFLOW_WORKSPACE", "fhazwan-athar-ramadhan")
ROBOFLOW_WORKFLOW_ID = os.getenv("ROBOFLOW_WORKFLOW_ID", "circu-hno8b")
ROBOFLOW_BASE_URL = os.getenv("ROBOFLOW_API_URL", "https://serverless.roboflow.com").rstrip("/")
ROBOFLOW_TIMEOUT_SECONDS = 30.0

CLASSES = [
    "damaged",
    "dried",
    "old",
    "ripe",
    "unripe",
]

DEFAULT_CONF_THRESHOLD = 0.25


def get_api_key() -> str | None:
    """Retrieve Roboflow API key from environment variable."""
    key = os.getenv("ROBOFLOW_API_KEY")
    if key:
        key = key.strip()
    return key if key else None


def is_inference_available() -> bool:
    """Check if the service is configured to run inference."""
    return get_api_key() is not None


def get_service_status() -> dict[str, Any]:
    """Return status details regarding Roboflow workflow readiness."""
    has_key = is_inference_available()
    return {
        "service": "roboflow-serverless",
        "workspace": ROBOFLOW_WORKSPACE,
        "workflow_id": ROBOFLOW_WORKFLOW_ID,
        "inference_available": has_key,
        "message": (
            "Ready for inference."
            if has_key
            else "ROBOFLOW_API_KEY environment variable is not set."
        ),
    }


# ======================================================
# PARSING & NORMALIZATION
# ======================================================

def _extract_predictions_from_response(data: Any) -> list[dict]:
    """
    Recursively or structurally look for detection predictions in Roboflow workflow response.
    Standard Roboflow workflow outputs usually have:
      {"outputs": [{"predictions": [...]}]} or
      {"outputs": {"predictions": [...]}} or
      {"predictions": [...]}
    """
    if isinstance(data, list):
        if len(data) > 0:
            return _extract_predictions_from_response(data[0])
        return []

    if not isinstance(data, dict):
        return []

    # Check common workflow wrapper keys
    if "outputs" in data:
        outputs = data["outputs"]
        if isinstance(outputs, list) and len(outputs) > 0:
            res = _extract_predictions_from_response(outputs[0])
            if res:
                return res
        elif isinstance(outputs, dict):
            res = _extract_predictions_from_response(outputs)
            if res:
                return res

    # Check direct predictions key
    if "predictions" in data:
        preds = data["predictions"]
        if isinstance(preds, list):
            return preds
        if isinstance(preds, dict) and "predictions" in preds:
            return preds["predictions"]

    # Sometimes workflows label the node e.g. "model_predictions" or custom step name
    for key, val in data.items():
        if isinstance(val, dict) and "predictions" in val and isinstance(val["predictions"], list):
            return val["predictions"]
        if isinstance(val, list) and len(val) > 0 and isinstance(val[0], dict):
            if "class" in val[0] or "label" in val[0] or "class_name" in val[0]:
                return val

    return []


def _normalize_box(
    pred: dict,
    img_width: int,
    img_height: int,
) -> tuple[list[float], str, float]:
    """
    Normalize prediction into:
      bbox: [x, y, w, h] (top-left pixel coordinates)
      label: str
      confidence: float (0.0 to 1.0)
    """
    label = (
        pred.get("class")
        or pred.get("label")
        or pred.get("class_name")
        or pred.get("name")
        or "unknown"
    )

    conf = pred.get("confidence", 0.0)
    try:
        conf = float(conf)
    except (ValueError, TypeError):
        conf = 0.0

    # Roboflow object detection format standard: x, y (center), width, height
    if "x" in pred and "y" in pred and "width" in pred and "height" in pred:
        cx = float(pred["x"])
        cy = float(pred["y"])
        w = float(pred["width"])
        h = float(pred["height"])

        # Check if coordinates are normalized [0..1]
        if 0.0 <= cx <= 1.0 and 0.0 <= cy <= 1.0 and w <= 1.0 and h <= 1.0 and (img_width > 1 or img_height > 1):
            cx *= img_width
            cy *= img_height
            w *= img_width
            h *= img_height

        x = cx - (w / 2.0)
        y = cy - (h / 2.0)
    elif "x_min" in pred and "y_min" in pred and "x_max" in pred and "y_max" in pred:
        x = float(pred["x_min"])
        y = float(pred["y_min"])
        w = float(pred["x_max"]) - x
        h = float(pred["y_max"]) - y
    elif "box" in pred and isinstance(pred["box"], (list, tuple)) and len(pred["box"]) == 4:
        # Assumed [x, y, w, h] or [x1, y1, x2, y2]
        b = pred["box"]
        x, y, w, h = float(b[0]), float(b[1]), float(b[2]), float(b[3])
    else:
        x, y, w, h = 0.0, 0.0, 0.0, 0.0

    # Clamp bounding box within image boundaries
    x = max(0.0, min(float(img_width), x))
    y = max(0.0, min(float(img_height), y))
    w = max(0.0, min(float(img_width) - x, w))
    h = max(0.0, min(float(img_height) - y, h))

    bbox = [round(x, 2), round(y, 2), round(w, 2), round(h, 2)]
    return bbox, str(label).lower(), round(conf, 4)


# ======================================================
# INFERENCE EXECUTION
# ======================================================

def run_detection(
    image_bytes: bytes,
    conf_threshold: float = DEFAULT_CONF_THRESHOLD,
) -> list[dict]:
    """
    Send image to Roboflow Serverless Workflow and parse detection results.

    Returns:
        [
            {
                "bbox": [x, y, w, h],
                "bbox_format": "xywh",
                "label": "ripe",
                "confidence": 0.88
            },
            ...
        ]
    """
    api_key = get_api_key()
    if not api_key:
        raise RuntimeError("ROBOFLOW_API_KEY environment variable is not configured on the backend.")

    try:
        pil_img = Image.open(BytesIO(image_bytes))
        img_width, img_height = pil_img.size
    except Exception as exc:
        raise ValueError(f"Invalid image format: {exc}")

    # Encode image to Base64
    b64_image = base64.b64encode(image_bytes).decode("utf-8")

    # Workflow URL format:
    # https://serverless.roboflow.com/{workspace}/workflows/{workflow_id}?api_key={api_key}
    endpoint_url = (
        f"{ROBOFLOW_BASE_URL}/"
        f"{ROBOFLOW_WORKSPACE}/workflows/{ROBOFLOW_WORKFLOW_ID}"
    )

    payload = {
        "api_key": api_key,
        "inputs": {
            "image": {
                "type": "base64",
                "value": b64_image,
            }
        }
    }

    req_data = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        endpoint_url,
        data=req_data,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=ROBOFLOW_TIMEOUT_SECONDS) as response:
            status_code = response.getcode()
            response_body = response.read().decode("utf-8")
            response_json = json.loads(response_body)
            print(
                "[ROBOFLOW RAW RESPONSE]",
                json.dumps(response_json, ensure_ascii=False)[:12000],
                flush=True,
            )
    except urllib.error.HTTPError as http_err:
        err_msg = http_err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Roboflow API HTTP {http_err.code}: {err_msg}")
    except urllib.error.URLError as url_err:
        raise RuntimeError(f"Cannot connect to Roboflow API: {url_err.reason}")
    except TimeoutError:
        raise RuntimeError(f"Roboflow API request timed out after {ROBOFLOW_TIMEOUT_SECONDS}s")
    except Exception as exc:
        raise RuntimeError(f"Unexpected error communicating with Roboflow: {exc}")

    raw_predictions = _extract_predictions_from_response(response_json)

    detections = []
    for pred in raw_predictions:
        bbox, label, conf = _normalize_box(pred, img_width, img_height)
        if conf >= conf_threshold:
            detections.append({
                "bbox": bbox,
                "bbox_format": "xywh",
                "label": label,
                "confidence": conf,
            })

    return detections
