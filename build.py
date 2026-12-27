#!/usr/bin/env python3
"""Put the page, the rules and the 3D pieces together into index.html, the file people play."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"

page = (SRC / "game.html").read_text(encoding="utf-8")
for marker, name in {"/*MODELS*/": "models.json", "/*ENGINE*/": "engine.js", "/*SOUND*/": "sound.js", "/*BEAST*/": "beast.js", "/*LANDS*/": "lands.js", "/*SEATS*/": "seats.js", "/*PROPS*/": "props.js", "/*SCENES*/": "scenes.js", "/*TAVERN*/": "tavern.js", "/*RIVALS*/": "rivals.js", "/*ENDING*/": "ending.js", "/*REFEREE*/": "referee.js", "/*ONLINE*/": "online.js"}.items():
    if page.count(marker) != 1:
        raise SystemExit(f"src/game.html should contain {marker} exactly once")
    page = page.replace(marker, (SRC / name).read_text(encoding="utf-8"))
# the web config of the Firebase project that online games run on. Without it, the online button stays hidden
config = ROOT / "firebase" / "config.json"
if config.exists():
    page = page.replace("/*CONFIG*/null", json.dumps(json.loads(config.read_text(encoding="utf-8"))))
# the version shown in Settings counts the saved changes, so players can tell whether their page is up to date
count = subprocess.run(["git", "rev-list", "--count", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
page = page.replace("/*VERSION*/", str(int(count or 0) + 1))
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"index.html written, {len(page) / 1e6:.1f} MB")
