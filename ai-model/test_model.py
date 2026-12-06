from ultralytics import YOLO

# Load the trained RoadWatch model
model = YOLO("best.pt")

# Detect potholes in an image
results = model.predict(
    source="pothole.jpeg",
    conf=0.25,
    save=True
)

print("RoadWatch pothole detection completed!")