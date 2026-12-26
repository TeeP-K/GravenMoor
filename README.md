# Gravenmoor

A dark, gothic 3D board game for four players, on phone and PC. You play against three computer rivals.

Settle a moor of blackwood, silver, nightshade and bone. Trade for what you lack, stand guard against werewolves and vampires, and reach 10 points before the Long Night falls.

## Play it

Play online: https://teep-k.github.io/GravenMoor/


To run your own copy: the game loads its art from files next to the page, so open it through a small web server:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000. You need an internet connection, because three.js and the fonts load from the web.

## What is where

| Path | What it holds |
| --- | --- |
| `index.html` | The finished game. It is built, so don't edit it by hand. |
| `src/game.html` | The page: 3D table, panels, menus, sounds and effects |
| `src/engine.js` | The rules, the landmasses and the computer rivals, with no drawing |
| `src/models.json` | The 3D pieces and ground textures, packed for the page |
| `art/` | Hero portraits, resource cards, event cards and title pictures |
| `models/` | The original 3D pieces (`.glb`) and textures |
| `tools/pack-models.mjs` | The script that shrinks the original pieces for the page |
| `tests/` | Automatic full games and hero balance games |

## Change it

Edit the files in `src/`, then rebuild:

```
python3 build.py
```

## Test it

```
npm install
npx playwright install chromium
npm test
npm run balance
```

`npm test` plays full games on a phone-sized screen and checks that a saved game resumes. `npm run balance` plays computer-only games and shows how often each hero wins.
