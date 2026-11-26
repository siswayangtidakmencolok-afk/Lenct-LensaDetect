"""
Detection API router: /api/detect endpoints.

Completely separate from /api/analyze (EfficientNet classification).
Does NOT touch analyze.py or the risk engine.

Routes:
    GET  /api/detect/health  — Roboflow detection service availability status
    POST /api/detect         — run object detection on uploaded images via Roboflow Workflow
"""

from __future__ import annotations

from fastapi import APIRouter, File, Form, UploadFile
from pydantic import BaseModel

from services import detection_service


router = APIRouter(
    prefix="/api",
    tags=["Detection"],
)


# ======================================================
# RESPONSE MODELS
# ======================================================

class Detection(BaseModel):
    bbox: list[float]       # [x, y, w, h] pixel coords
    bbox_format: str        # always "xywh"
    label: str
    confidence: float


class ImageDetectionResult(BaseModel):
    filename: str
    detections: list[Detection]
    detection_count: int


class DetectResponse(BaseModel):
    success: bool
    inference_available: bool
    predictions: list[ImageDetectionResult] | None = None
    message: str | None = None


class DetectHealthResponse(BaseModel):
    inference_available: bool
    service: str
    workspace: str
    workflow_id: str
    message: str | None = None


# ======================================================
# HEALTH ENDPOINT
# ======================================================

@router.get(
    "/detect/health",
    response_model=DetectHealthResponse,
)
def detect_health():
    """
    Returns whether Roboflow detection service is configured and ready.
    Does not perform inference.
    """
    status = detection_service.get_service_status()

    return DetectHealthResponse(
        inference_available=status["inference_available"],
        service=status["service"],
        workspace=status["workspace"],
        workflow_id=status["workflow_id"],
        message=status["message"],
    )


# ======================================================
# DETECT ENDPOINT
# ======================================================

@router.post(
    "/detect",
    response_model=DetectResponse,
)
async def detect_batch(
    images: list[UploadFile] = File(...),
    conf_threshold: float = Form(0.25),
):
    """
    Run object detection on one or more uploaded images via Roboflow Workflow.

    Returns bounding boxes, labels, and confidence values per image.
    Returns inference_available=false if ROBOFLOW_API_KEY is not configured.
    """
    if not detection_service.is_inference_available():
        status = detection_service.get_service_status()
        return DetectResponse(
            success=False,
            inference_available=False,
            message=status["message"],
        )

    predictions: list[ImageDetectionResult] = []

    for image_file in images:
        image_bytes = await image_file.read()

        try:
            detections_raw = detection_service.run_detection(
                image_bytes=image_bytes,
                conf_threshold=conf_threshold,
            )

            detections = [
                Detection(**d)
                for d in detections_raw
            ]

            predictions.append(
                ImageDetectionResult(
                    filename=image_file.filename or "unknown",
                    detections=detections,
                    detection_count=len(detections),
                )
            )

        except RuntimeError as exc:
            return DetectResponse(
                success=False,
                inference_available=True,
                message=str(exc),
            )

        except ValueError as exc:
            predictions.append(
                ImageDetectionResult(
                    filename=image_file.filename or "unknown",
                    detections=[],
                    detection_count=0,
                )
            )

        except Exception as exc:
            print(
                f"Detection error for {image_file.filename}: {exc}"
            )
            predictions.append(
                ImageDetectionResult(
                    filename=image_file.filename or "unknown",
                    detections=[],
                    detection_count=0,
                )
            )

    return DetectResponse(
        success=True,
        inference_available=True,
        predictions=predictions,
    )
