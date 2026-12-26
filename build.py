#!/usr/bin/env python3
"""Put the page, the rules and the 3D pieces together into index.html, the file people play."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"

page = (SRC / "game.html").read_text(encoding="utf-8")
for marker, name in {"/*MODELS*/": "models.json", "/*ENGINE*/": "engine.js"}.items():
    if page.count(marker) != 1:
        raise SystemExit(f"src/game.html should contain {marker} exactly once")
    page = page.replace(marker, (SRC / name).read_text(encoding="utf-8"))
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"index.html written, {len(page) / 1e6:.1f} MB")
