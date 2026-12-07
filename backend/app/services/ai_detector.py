
from ultralytics import YOLO
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "ai_model" / "best.pt"

model = YOLO(str(MODEL_PATH))


def detect_road_damage(image_path: str):
    results = model.predict(
        source=image_path,
        conf=0.25,
        verbose=False
    )

    detections = []

    for result in results:
        for box in result.boxes:
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])

            detections.append({
                "class": model.names[class_id],
                "confidence": round(confidence, 4),
                "box": [round(float(x), 2) for x in box.xyxy[0].tolist()]
            })

    return {
        "detected": len(detections) > 0,
        "count": len(detections),
        "detections": detections
    }
