"""
Roboflow integration validation (read-only, manual run).

Compares the configured Roboflow Workflow with direct hosted model inference on
locally annotated CVAT images, and reports what actually comes back.

Nothing here guesses a model ID: direct inference runs only if you set
ROBOFLOW_MODEL_ID yourself (format "project-slug/version", copied from the
Roboflow UI or from step 1 of this script).

Environment (read only from env, never printed):
    ROBOFLOW_API_KEY      required
    ROBOFLOW_WORKSPACE    default fhazwan-athar-ramadhan
    ROBOFLOW_WORKFLOW_ID  default circu-hno8b
    ROBOFLOW_MODEL_ID     optional, e.g. "my-project/2"

Usage (from backend/):
    python scripts/validate_roboflow.py --split test --limit 5
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

CLASSES = {"damaged", "dried", "old", "ripe", "unripe"}
ROOT = Path(__file__).resolve().parents[2]
CVAT = ROOT / "data" / "cvat"

API_KEY = (os.getenv("ROBOFLOW_API_KEY") or "").strip()
WORKSPACE = os.getenv("ROBOFLOW_WORKSPACE", "fhazwan-athar-ramadhan")
WORKFLOW_ID = os.getenv("ROBOFLOW_WORKFLOW_ID", "circu-hno8b")
MODEL_ID = (os.getenv("ROBOFLOW_MODEL_ID") or "").strip()


def redact(text: str) -> str:
    return text.replace(API_KEY, "***") if API_KEY else text


def http(url: str, data: bytes | None = None, headers: dict | None = None, timeout: float = 60) -> tuple[int, object]:
    req = urllib.request.Request(url, data=data, headers=headers or {}, method="POST" if data else "GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read().decode("utf-8")
            return r.getcode(), json.loads(body) if body else None
    except urllib.error.HTTPError as e:
        return e.code, redact(e.read().decode("utf-8", errors="replace"))[:600]
    except Exception as e:  # noqa: BLE001
        return -1, redact(str(e))


def shape(obj: object, depth: int = 0) -> str:
    """Compact structural summary of a JSON value (keys and types only)."""
    if depth > 3:
        return "…"
    if isinstance(obj, dict):
        return "{" + ", ".join(f"{k}: {shape(v, depth + 1)}" for k, v in list(obj.items())[:12]) + "}"
    if isinstance(obj, list):
        return f"[{len(obj)}× {shape(obj[0], depth + 1)}]" if obj else "[]"
    return type(obj).__name__


def iou(a: list[float], b: list[float]) -> float:
    ax2, ay2, bx2, by2 = a[0] + a[2], a[1] + a[3], b[0] + b[2], b[1] + b[3]
    iw = max(0.0, min(ax2, bx2) - max(a[0], b[0]))
    ih = max(0.0, min(ay2, by2) - max(a[1], b[1]))
    inter = iw * ih
    union = a[2] * a[3] + b[2] * b[3] - inter
    return inter / union if union > 0 else 0.0


def to_xywh(p: dict) -> list[float]:
    return [p["x"] - p["width"] / 2, p["y"] - p["height"] / 2, p["width"], p["height"]]


def find_predictions(obj: object) -> list[dict] | None:
    """Return the first list that looks like Roboflow detections, else None."""
    if isinstance(obj, list):
        if obj and isinstance(obj[0], dict) and {"x", "y", "width", "height"} <= obj[0].keys():
            return obj
        for v in obj:
            r = find_predictions(v)
            if r is not None:
                return r
    elif isinstance(obj, dict):
        if isinstance(obj.get("predictions"), list):
            return obj["predictions"]
        for v in obj.values():
            r = find_predictions(v)
            if r is not None:
                return r
    return None


def report(tag: str, preds: list[dict] | None, gt: list[dict], w: int, h: int) -> None:
    if preds is None:
        print(f"    {tag}: NO prediction list found in response")
        return
    labels = [str(p.get("class", p.get("class_name", "?"))) for p in preds]
    unknown = sorted({l for l in labels if l.lower() not in CLASSES})
    oob = sum(
        1 for p in preds
        if {"x", "y", "width", "height"} <= p.keys()
        and (p["x"] - p["width"] / 2 < -1 or p["y"] - p["height"] / 2 < -1
             or p["x"] + p["width"] / 2 > w + 1 or p["y"] + p["height"] / 2 > h + 1)
    )
    matched = 0
    for g in gt:
        best = max((iou(g["bbox"], to_xywh(p)) for p in preds if {"x", "y", "width", "height"} <= p.keys()), default=0)
        best_p = [p for p in preds if {"x", "y", "width", "height"} <= p.keys() and iou(g["bbox"], to_xywh(p)) == best]
        if best >= 0.5 and best_p and str(best_p[0].get("class", "")).lower() == g["label"]:
            matched += 1
    conf = ", ".join(f"{l}:{float(p.get('confidence', 0)):.2f}" for l, p in zip(labels, preds))
    print(f"    {tag}: {len(preds)} pred [{conf}]")
    print(f"      GT matched (IoU>=0.5 & same label): {matched}/{len(gt)} · labels outside 5 classes: {unknown or 'none'} · out-of-bounds boxes: {oob}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--split", default="test", choices=["train", "val", "test"])
    ap.add_argument("--limit", type=int, default=5)
    ap.add_argument("--workflow-input", default="image", help="Workflow input name (default: image)")
    args = ap.parse_args()

    if not API_KEY:
        print("ROBOFLOW_API_KEY is not set in this shell. Set it locally first; do not paste it into chat.")
        return 2

    # 1. Workspace identity via the official REST API
    print(f"[1] Workspace '{WORKSPACE}' projects (GET api.roboflow.com)")
    code, ws = http(f"https://api.roboflow.com/{WORKSPACE}?api_key={API_KEY}")
    if code == 200 and isinstance(ws, dict):
        for p in ws.get("workspace", {}).get("projects", []):
            print(f"    project id={p.get('id')} type={p.get('type')} versions={p.get('versions')} "
                  f"images={p.get('images')} classes={list((p.get('classes') or {}).keys())}")
        print("    -> For per-version model details: GET https://api.roboflow.com/<project-id>?api_key=…")
    else:
        print(f"    HTTP {code}: {ws}")

    # 2. Load annotated local images
    split = json.loads((CVAT / "splits" / f"{args.split}.json").read_text(encoding="utf-8"))
    cats = {c["id"]: c["name"] for c in split["categories"]}
    gt_by_img: dict[int, list[dict]] = {}
    for a in split["annotations"]:
        gt_by_img.setdefault(a["image_id"], []).append({"bbox": a["bbox"], "label": cats[a["category_id"]]})
    images = split["images"][: args.limit]

    print(f"\n[2] Inference on {len(images)} '{args.split}' images")
    if not MODEL_ID:
        print("    (ROBOFLOW_MODEL_ID not set — direct hosted inference skipped; only the Workflow is tested)")

    for im in images:
        path = CVAT / "images" / im["file_name"]
        b64 = base64.b64encode(path.read_bytes()).decode()
        gt = gt_by_img.get(im["id"], [])
        print(f"\n  {im['file_name']}  ({im['width']}x{im['height']}, GT: {[g['label'] for g in gt]})")

        # Workflow
        body = json.dumps({"api_key": API_KEY, "inputs": {args.workflow_input: {"type": "base64", "value": b64}}}).encode()
        code, res = http(f"https://serverless.roboflow.com/{WORKSPACE}/workflows/{WORKFLOW_ID}", body,
                         {"Content-Type": "application/json"})
        print(f"    workflow HTTP {code} shape: {shape(res) if code == 200 else res}")
        if code == 200:
            report("workflow", find_predictions(res), gt, im["width"], im["height"])

        # Direct hosted model inference (documented: POST base64 body, form-urlencoded)
        if MODEL_ID:
            url = f"https://serverless.roboflow.com/{MODEL_ID}?" + urllib.parse.urlencode({"api_key": API_KEY, "confidence": 1})
            code, res = http(url, b64.encode(), {"Content-Type": "application/x-www-form-urlencoded"})
            print(f"    direct   HTTP {code} shape: {shape(res) if code == 200 else res}")
            if code == 200:
                report("direct", find_predictions(res), gt, im["width"], im["height"])

    print("\nNote: confidence=1 (%) requests all boxes from the direct model; the app filters at 0.25.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
