"""Builds the TP2 demo assets without a camera: the trained tree on the dataset images, a rotation
check of the Hu moments, and leave-one-out accuracy on the training CSV.

Run from VisionArtificial/:  python demo/tools/tp2_assets.py
"""

import json
import math
import sys
from pathlib import Path

import cv2
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import LeaveOneOut, cross_val_predict
from sklearn.tree import DecisionTreeClassifier

ROOT = Path(__file__).resolve().parents[2]
TP2 = ROOT / "tp2"
OUT = ROOT / "demo" / "assets" / "tp2"
sys.path.insert(0, str(TP2 / "utils"))
from label_converters import int_to_label  # noqa: E402

BLOCK_SIZE, C_CONSTANT = 45, 10  # same values as utils/dataset_generator.py
NAMES = {
    "cleveland_z": "Z",
    "orange_ricky": "L",
    "hero": "I",
    "smashboy": "O",
    "teewee": "T",
}
COLORS = {
    "cleveland_z": (60, 60, 230),
    "orange_ricky": (0, 150, 255),
    "hero": (210, 190, 0),
    "smashboy": (0, 200, 230),
    "teewee": (200, 60, 200),
}


def largest_contour(image):
    """Same steps as hu_moments_of_file, without the manual review windows."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    binary = 255 - cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, BLOCK_SIZE, C_CONSTANT
    )
    binary = cv2.morphologyEx(binary, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    return (max(contours, key=cv2.contourArea) if contours else None), binary.shape


def hu_of(contour, shape):
    filled = np.zeros(shape, dtype=np.uint8)
    cv2.fillPoly(filled, [contour], 255)
    hu = cv2.HuMoments(cv2.moments(filled)).flatten()
    return np.array([0.0 if v == 0 else -math.copysign(1.0, v) * math.log10(abs(v)) for v in hu])


def tile(image, contour, title, color, size=360):
    canvas = image.copy()
    cv2.drawContours(canvas, [contour], -1, color, max(2, image.shape[1] // 160))
    h, w = canvas.shape[:2]
    scale = size / max(h, w)
    canvas = cv2.resize(canvas, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    board = np.full((size + 44, size, 3), 255, np.uint8)
    y0, x0 = 44 + (size - canvas.shape[0]) // 2, (size - canvas.shape[1]) // 2
    board[y0 : y0 + canvas.shape[0], x0 : x0 + canvas.shape[1]] = canvas
    cv2.putText(board, title, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (30, 30, 30), 2, cv2.LINE_AA)
    return board


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    model = joblib.load(TP2 / "models" / "decision_tree_model.joblib")
    results, tiles = [], []
    for label in NAMES:
        files = sorted((TP2 / "tetris" / label).glob("*"))
        for i, path in enumerate(files):
            image = cv2.imread(str(path))
            if image is None:
                continue
            contour, shape = largest_contour(image)
            if contour is None:
                continue
            predicted = int_to_label(int(model.predict([hu_of(contour, shape)])[0]))
            results.append({"file": path.name, "label": label, "predicted": predicted})
            if i == 0:
                ok = "ok" if predicted == label else "X"
                tiles.append(tile(image, contour, f"{NAMES[label]} -> {NAMES[predicted]} ({ok})", COLORS[predicted]))
    cv2.imwrite(str(OUT / "pieces.png"), np.hstack(tiles))

    # Rotation check on one piece: Hu moments barely move, the class doesn't change.
    base = cv2.imread(str(sorted((TP2 / "tetris" / "teewee").glob("*"))[0]))
    pad = max(base.shape[:2]) // 3
    base = cv2.copyMakeBorder(base, pad, pad, pad, pad, cv2.BORDER_REPLICATE)
    h, w = base.shape[:2]
    rotation_rows, rotation_tiles = [], []
    for angle in (0, 45, 90, 135):
        rotated = cv2.warpAffine(
            base, cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1.0), (w, h), borderMode=cv2.BORDER_REPLICATE
        )
        contour, shape = largest_contour(rotated)
        hu = hu_of(contour, shape)
        predicted = int_to_label(int(model.predict([hu])[0]))
        rotation_rows.append({"angle": angle, "hu": [round(float(v), 3) for v in hu[:3]], "predicted": predicted})
        rotation_tiles.append(tile(rotated, contour, f"{angle} deg -> {NAMES[predicted]}", COLORS[predicted], 300))
    cv2.imwrite(str(OUT / "rotation.png"), np.hstack(rotation_tiles))

    # Honest accuracy: leave-one-out over the training CSV with the same tree settings.
    data = pd.read_csv(TP2 / "dataset" / "tetris-hu-moments.csv", header=None)
    x, y = data.iloc[:, :-1], data.iloc[:, -1]
    loo = cross_val_predict(DecisionTreeClassifier(random_state=42), x, y, cv=LeaveOneOut())
    summary = {
        "dataset_rows": int(len(data)),
        "loo_accuracy": round(float((loo == y).mean()), 3),
        "images_classified": len(results),
        "images_correct": sum(r["label"] == r["predicted"] for r in results),
        "rotation": rotation_rows,
    }
    (OUT / "summary.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
