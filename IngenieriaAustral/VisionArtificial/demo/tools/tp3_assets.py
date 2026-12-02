"""Runs TP3's real registration and localization on a synthetic camera: a table drawn in millimetres
with printed ArUco markers, seen through a tilted-camera perspective. Because every marker's true
position is known, it reports the error in mm and degrees, and renders a short clip of a marker moving.

Run from VisionArtificial/:  python demo/tools/tp3_assets.py
"""

import json
import math
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
TP3 = ROOT / "tp3"
OUT = ROOT / "demo" / "assets" / "tp3"
sys.path.insert(0, str(TP3))
import config  # noqa: E402
from localization import LocalizationMode  # noqa: E402
from registration import RegistrationMode  # noqa: E402
from utils.detector import ArucoDetector  # noqa: E402
from utils.homography import HomographyManager  # noqa: E402
from utils.renderer import Renderer  # noqa: E402

TABLE_W, TABLE_H = 1400, 900  # mm, one pixel per mm on the flat table
ORIGIN = (520, 470)  # where the reference marker's centre sits on the table, in table pixels
FRAME = (config.FRAME_WIDTH, config.FRAME_HEIGHT)
DICTIONARY = cv2.aruco.getPredefinedDictionary(config.ARUCO_DICT_ID)
rng = np.random.default_rng(7)


def table_texture():
    base = np.full((TABLE_H, TABLE_W, 3), (168, 186, 196), np.float32)
    grain = cv2.GaussianBlur(rng.normal(0, 18, (TABLE_H, TABLE_W)).astype(np.float32), (0, 0), sigmaX=40, sigmaY=3)
    return np.clip(base + grain[..., None], 0, 255).astype(np.uint8)


def to_table(x_mm, y_mm):
    """World mm (origin at the reference marker, y up) to table pixels (y down)."""
    return ORIGIN[0] + x_mm, ORIGIN[1] - y_mm


def stamp_marker(table, marker_id, x_mm, y_mm, angle_deg, side=config.MARKER_SIDE_MM):
    side = int(side)
    margin = side // 4
    paper = np.full((side + 2 * margin, side + 2 * margin), 255, np.uint8)
    paper[margin : margin + side, margin : margin + side] = cv2.aruco.generateImageMarker(DICTIONARY, marker_id, side)
    size = paper.shape[0]
    cx, cy = to_table(x_mm, y_mm)
    rot = cv2.getRotationMatrix2D((size / 2, size / 2), angle_deg, 1.0)
    rot[:, 2] += (cx - size / 2, cy - size / 2)
    mask = cv2.warpAffine(np.full_like(paper, 255), rot, (TABLE_W, TABLE_H), flags=cv2.INTER_NEAREST)
    paper_on_table = cv2.warpAffine(paper, rot, (TABLE_W, TABLE_H), flags=cv2.INTER_LINEAR, borderValue=255)
    table[mask > 0] = cv2.cvtColor(paper_on_table, cv2.COLOR_GRAY2BGR)[mask > 0]


# Tilted camera: the far edge of the table looks narrower than the near one.
CAMERA_H = cv2.getPerspectiveTransform(
    np.float32([[0, 0], [TABLE_W, 0], [TABLE_W, TABLE_H], [0, TABLE_H]]),
    np.float32([[230, 70], [1060, 90], [1240, 690], [40, 660]]),
)


def camera_view(table):
    frame = cv2.warpPerspective(table, CAMERA_H, FRAME, borderValue=(40, 44, 48))
    frame = cv2.GaussianBlur(frame, (3, 3), 0.8)
    noise = rng.normal(0, 3, frame.shape).astype(np.float32)
    return np.clip(frame.astype(np.float32) + noise, 0, 255).astype(np.uint8)


def side_by_side(cam, w2d):
    h = cam.shape[0]
    w2d = cv2.resize(w2d, (h, h))
    return np.hstack([cam, w2d])


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    detector, homography, renderer = ArucoDetector(config.ARUCO_DICT_ID), HomographyManager(), Renderer()
    registration = RegistrationMode(detector, homography, renderer, config.METRIC_POSITIONS)
    localization = LocalizationMode(detector, homography, renderer)

    background = table_texture()

    # 1. Registration: only the reference marker (id 0) on the table.
    table = background.copy()
    stamp_marker(table, 0, 0, 0, 0)
    frame = camera_view(table)
    cv2.imwrite(str(OUT / "registration.png"), registration.process_frame(frame))
    assert registration.try_register(frame), "registration failed"

    # 2. Localization with known poses: error in mm and degrees.
    truth = {7: (320.0, 180.0, 30.0), 23: (-260.0, 210.0, -45.0), 12: (180.0, -250.0, 120.0)}
    table = background.copy()
    for marker_id, (x, y, a) in truth.items():
        stamp_marker(table, marker_id, x, y, a)
    cam, w2d = localization.process_frame(camera_view(table))
    cv2.imwrite(str(OUT / "localization.png"), side_by_side(cam, w2d))
    errors = []
    detected = dict(zip(*reversed(detector.detect_and_refine(camera_view(table))[:2])))
    for marker_id, (x, y, a) in truth.items():
        centroid, angle = homography.marker_pose_metric(detected[marker_id])
        d_angle = (angle - a + 180) % 360 - 180
        errors.append(
            {
                "id": marker_id,
                "true_mm": [x, y],
                "estimated_mm": [round(float(centroid[0]), 1), round(float(centroid[1]), 1)],
                "error_mm": round(float(math.hypot(centroid[0] - x, centroid[1] - y)), 2),
                "true_deg": a,
                "estimated_deg": round(angle, 1),
                "error_deg": round(abs(d_angle), 2),
            }
        )

    # 3. A short clip: marker 7 travels an arc and turns while marker 23 stays put.
    frames_dir = OUT / "frames"
    frames_dir.mkdir(exist_ok=True)
    steps = 120
    for i in range(steps):
        t = i / (steps - 1)
        x, y = 300 * math.cos(math.pi * t) + 40, 220 * math.sin(math.pi * t) - 60
        table = background.copy()
        stamp_marker(table, 23, -260, 210, -45)
        stamp_marker(table, 7, x, y, 360 * t)
        cam, w2d = localization.process_frame(camera_view(table))
        cv2.imwrite(str(frames_dir / f"{i:03d}.png"), side_by_side(cam, w2d) if w2d is not None else cam)
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-framerate", "24", "-i", str(frames_dir / "%03d.png"),
            "-vf", "scale=1280:-2,format=yuv420p", "-c:v", "libopenh264", "-b:v", "900k", "-an",
            str(OUT / "tp3-clip.mp4"),
        ],
        check=True,
    )
    for f in frames_dir.glob("*.png"):
        f.unlink()
    frames_dir.rmdir()

    summary = {"scene": "synthetic, 1 px = 1 mm on the table, tilted-camera perspective + blur + noise", "markers": errors}
    (OUT / "summary.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
