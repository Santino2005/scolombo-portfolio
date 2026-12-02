"""Sample 5: the corner model misses the near corners, so this redoes it with corners marked by hand,
the app's fallback (record_corner -> corner_source "manual").

Run from VisionArtificial/:  python demo/tools/tpfinal_manual.py
"""

import json
import sys
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tpFinal"))
import fen  # noqa: E402
import main as app  # noqa: E402

OUT = ROOT / "demo" / "assets" / "tpfinal"
MANUAL_CORNERS = [[112, 286], [524, 282], [619, 701], [20, 713]]  # outer corners of the 8x8 squares

photo = cv2.cvtColor(cv2.imread(str(ROOT / "tpFinal" / "samples" / "sample5.jpg")), cv2.COLOR_BGR2RGB)
result, position, status, lichess, details = app.analyze_photo(
    photo, "White", [flag for _, flag in fen.CASTLING_CHOICES], "-", "Up", MANUAL_CORNERS, "manual"
)
cv2.imwrite(str(OUT / "sample5_manual_result.jpg"), cv2.cvtColor(result, cv2.COLOR_RGB2BGR) if result.ndim == 3 else result)
summary = json.loads((OUT / "summary.json").read_text())
summary.append({"sample": "sample5.jpg (manual corners)", "white_moves": "Up", "fen": position, "status": status, "lichess": lichess, "details": details})
(OUT / "summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False))
print(position, "|", status, "|", details)
