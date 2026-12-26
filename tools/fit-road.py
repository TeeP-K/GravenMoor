#!/usr/bin/env python3
"""Shape the packed road piece for the table: wider painted kerbs, so the owner's colour reads from far away.

Usage: tools/fit-road.py packed-road.json   (made by pack-models.mjs), writes the piece into src/models.json
"""
import base64, json, struct, sys
from pathlib import Path

INNER, OUTER, WANTED = 0.172, 0.2082, 0.128  # where the kerb starts and ends now, and where it should start
MODELS = Path(__file__).resolve().parent.parent / "src" / "models.json"

piece = json.loads(Path(sys.argv[1]).read_text())["road"]
raw = base64.b64decode(piece["p"])
values = list(struct.unpack(f"<{len(raw) // 2}h", raw))
for i in range(0, len(values), 3):
    x = values[i] / 32767
    size = abs(x)
    size = size * WANTED / INNER if size < INNER else WANTED + (size - INNER) * (OUTER - WANTED) / (OUTER - INNER)
    values[i] = round((size if x > 0 else -size) * 32767)
piece["p"] = base64.b64encode(struct.pack(f"<{len(values)}h", *values)).decode()

models = json.loads(MODELS.read_text())
models["m"]["road"] = piece
MODELS.write_text(json.dumps(models, separators=(",", ":")))
print("road written to", MODELS.name)
