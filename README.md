# Gravenmoor

A dark, gothic 3D board game for four players, on phone and PC. Play against computer rivals, or with up to three friends online.

Settle a moor of blackwood, silver, nightshade and bone. Trade for what you lack, stand guard against werewolves and vampires, and reach 14 points before the Long Night falls.

## Play it

Play online: https://teep-k.github.io/GravenMoor/


### With friends

Tap **Play with friends**, host a game, and send the invite link or the four-letter code. Nobody needs an account. The computer plays any empty seat, and takes over when someone leaves.

The host's device runs the game, so it waits whenever the host's page is closed or their phone is locked, and carries on when they come back. Every other player's device only ever receives its own hand. The host's device does hold everyone's cards, although the game never shows them.

### Your own copy

To run your own copy: the game loads its art from files next to the page, so open it through a small web server:

```
python3 -m http.server 8000
```

Then go to http://localhost:8000. You need an internet connection, because three.js and the fonts load from the web.

## What is where

| Path | What it holds |
| --- | --- |
| `index.html` | The finished game. It is built, so don't edit it by hand. |
| `src/game.html` | The page: 3D table, panels, menus and effects |
| `src/engine.js` | The rules, the landmasses and the computer rivals, with no drawing |
| `src/beast.js` | The Hollowhide: its skeleton, walk, roar and tracks |
| `src/scenes.js`, `src/ending.js` | The cutscenes, the hunt and the ending |
| `src/lands.js` | The living lands: swaying trees, moving light, and the surge when a land pays out |
| `src/seats.js` | The rivals' 3D figures: their bones, breathing and gestures |
| `src/props.js` | The things on and around the table: tankards, purse, dagger, candlesticks and stools. Their 3D shapes load from `art/props.json` |
| `src/sound.js` | Playing the sounds, the tavern background and the score |
| `src/tavern.js`, `src/rivals.js` | The tavern's storyteller and storms, and the rivals round the table |
| `src/referee.js` | Runs an online game on the host's device: checks moves, plays the computer seats, keeps hands secret |
| `src/online.js` | The connection, the lobby and join screens, and trading with people |
| `firebase/` | The Firebase project's public web config, and the database rules. Paste the rules into the Firebase console after changing them |
| `src/models.json` | The 3D pieces and ground textures, packed for the page |
| `art/` | Hero portraits, resource cards, event cards and title pictures |
| `models/` | The original 3D pieces (`.glb`) and textures |
| `sound/` | Every sound: `pack.json` holds the short ones, `room.mp3` is the tavern and `moor.mp3` is under the score |
| `tools/make-sounds.py` | Makes everything in `sound/` with [Earshot](https://github.com/Leonxlnx/earshot) |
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

`npm run test:sound` plays a game with sound on and checks that every sound exists, that the settings silence them, and that nothing jumps out of the backgrounds.

`npm test` plays full games on a phone-sized screen and checks that a saved game resumes. `npm run balance` plays computer-only games and shows how often each hero wins.

To test online games, run `npm run firebase` in one terminal (it needs Java) and `npm run test:online` in another. Four browsers play a whole game on a local copy of Firebase, with players and the host dropping out and coming back.
