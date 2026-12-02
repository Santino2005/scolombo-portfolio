"""Counts TP4's detections per image and class (same model and default confidence as tp4/main.py).

Run from VisionArtificial/:  python demo/tools/tp4_summary.py
"""

import json
from collections import Counter
from pathlib import Path

from ultralytics import YOLO

ROOT = Path(__file__).resolve().parents[2]
IMAGES = ["soldados_y_tanque.png", "aviones.png", "varios_autos.jpg", "portaaviones_2.png", "soldadosYCiviles.jpg", "otro_tanque.jpg"]

model = YOLO(str(ROOT / "tp4" / "best.pt"))
rows = []
for name in IMAGES:
    result = model.predict(str(ROOT / "tp4" / name), conf=0.25, verbose=False)[0]
    classes = Counter(result.names[int(c)] for c in result.boxes.cls.tolist())
    confidences = [round(float(c), 2) for c in result.boxes.conf.tolist()]
    rows.append({"image": name, "detections": dict(classes), "max_conf": max(confidences, default=0)})
out = ROOT / "demo" / "assets" / "tp4" / "summary.json"
out.write_text(json.dumps(rows, indent=2))
print(json.dumps(rows, indent=2))
