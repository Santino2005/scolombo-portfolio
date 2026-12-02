"""Runs the final project's pipeline (the same functions the Gradio app calls) on the sample photos
and saves the corner detection, the detected position and the FEN for each one.

Run from VisionArtificial/:  python demo/tools/tpfinal_assets.py
"""

import json
import sys
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parents[2]
TPF = ROOT / "tpFinal"
OUT = ROOT / "demo" / "assets" / "tpfinal"
sys.path.insert(0, str(TPF))
import fen  # noqa: E402
import main as app  # noqa: E402  (loads both YOLO models; the Gradio UI is built but not launched)

# Direction white moves in each photo, read from the printed coordinates on the board.
SAMPLES = {"sample1.jpg": "Right", "sample2.jpg": "Right", "sample3.jpg": "Right", "sample5.jpg": "Up"}
CASTLING = [flag for _, flag in fen.CASTLING_CHOICES]


def save_rgb(path, rgb, max_side=1400):
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR) if rgb.ndim == 3 else rgb
    h, w = bgr.shape[:2]
    scale = min(1.0, max_side / max(h, w))
    if scale < 1:
        bgr = cv2.resize(bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(path), bgr)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    results = []
    for name, direction in SAMPLES.items():
        photo = cv2.cvtColor(cv2.imread(str(TPF / "samples" / name)), cv2.COLOR_BGR2RGB)
        corners, source, corner_preview, corner_status = app.detect_board_corners(photo)
        result, position, status, lichess, details = app.analyze_photo(
            photo, "White", CASTLING, "-", direction, corners, source
        )
        stem = Path(name).stem
        save_rgb(OUT / f"{stem}_corners.jpg", corner_preview)
        save_rgb(OUT / f"{stem}_result.jpg", result)
        results.append(
            {
                "sample": name,
                "white_moves": direction,
                "corners": corner_status,
                "fen": position,
                "status": status,
                "lichess": lichess,
                "details": details,
            }
        )
        print(name, "|", corner_status, "|", position, "|", status)
    (OUT / "summary.json").write_text(json.dumps(results, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
