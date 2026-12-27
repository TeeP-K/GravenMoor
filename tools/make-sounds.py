#!/usr/bin/env python3
"""Makes every sound in the game with Earshot and packs them into sound/.

    pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
    python3 tools/make-sounds.py [work folder] [names to make again]

Each sound is a short list of parts. Everything goes through the same stone room, and all the notes are in D minor, so the
whole game sounds like one place. Earshot's sounds are free to use without credit.
Writes sound/pack.json (the short sounds, as mp3), and sound/room.mp3 and sound/moor.mp3 (the two backgrounds)."""
import base64
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
SR = 44100


def p(sound, **k):
    return {"sound": sound, **k}


def n(voice, pitch, at=0, gain=0, dur=None):
    return {"note": voice, "pitch": pitch, "at": at, "gain": gain, "dur": dur}


def chord(voice, pitches, at=0, gap=0.13, gain=0):
    return [n(voice, x, at + i * gap, gain) for i, x in enumerate(pitches)]


# name: (takes, loudness in dB, how much of the stone room, longest length in seconds, parts)
S = {
    # the table and the menus
    "tap": (4, -33, .10, .3, [p("tock/wood", pitch=-5, lowpass=3800), p("knock/wood", pitch=-7, gain=-6)]),
    "pick": (4, -30, .10, .35, [p("paper/card", lowpass=6500)]),
    "unpick": (3, -32, .10, .35, [p("paper/card", pitch=-5, lowpass=5000)]),
    "page": (3, -30, .06, .8, [p("paper/page")]),
    "shut": (2, -31, .12, .6, [p("book/close", pitch=-2)]),
    "toggle": (2, -31, .12, .4, [p("lock/latch", pitch=-5, lowpass=6000)]),
    "deny": (2, -30, .12, .5, [p("knock/hollow", pitch=-9), p("knock/hollow", pitch=-11, at=.12, gain=-3)]),
    "spot": (3, -29, .14, .5, [p("knock/table", pitch=-4, cut=[0, .12]), p("step/gravel", pitch=-3, gain=-9)]),
    "shuffle": (2, -27, .06, 1.7, [p("cards/shuffle")]),
    "start": (1, -23, .30, 3.2, [p("lock/key", pitch=-5), p("door/creak", pitch=-6, at=.5), p("door/close", pitch=-6, at=2.3, gain=-2)]),
    "seat": (2, -25, .14, 1.8, [p("door/creak", pitch=-5, cut=[.2, 1], fade_in=.05, fade_out=.2), p("step/floorboard", pitch=-2, at=.7), p("cloth/rustle", at=.9, gain=-7)]),
    # a turn
    "roll": (4, -21, .09, 1.7, [p("dice/throw", pitch=-2), p("dice/roll", pitch=-3, at=.6, gain=-4)]),
    "card": (4, -25, .07, .6, [p("paper/card"), p("paper/page", at=.06, gain=-7)]),
    "none": (2, -33, .14, .7, [p("cup/set", pitch=-9, lowpass=1800)]),
    "lost": (2, -24, .10, 1.2, [p("leather/grab", pitch=-2), p("coins/handful", pitch=-1, at=.08, gain=-4), p("hit/drop", pitch=-3, at=.45, gain=-4)]),
    "turn": (1, -24, .35, 3.6, [n("church_bell", "D4", 0, -5), n("harp", "D3", .02), n("harp", "A3", .16, -3)]),
    "rival": (3, -36, .15, .8, [p("cloth/rustle", pitch=-3), p("floor/creak", pitch=-5, gain=-9)]),
    "pass": (2, -28, .20, .8, [p("gavel/strike", pitch=-6), p("cup/set", pitch=-5, at=.12, gain=-10)]),
    "slow": (1, -25, .10, 2.4, [p("clock/mechanical", events={"count": 4, "gap": .5})]),
    "offer": (2, -25, .10, 1.0, [p("knock/table", pitch=-2), p("knock/hollow", pitch=-4, at=.3, gain=-2)]),
    "trade": (3, -24, .08, 1.2, [p("leather/grab", gain=-8), p("coins/floor", at=.08)]),
    "merchant": (2, -25, .10, 1.6, [p("coins/floor", pitch=-1), p("coin/drop", pitch=-1, at=.35, gain=-5), p("drawer/slide", pitch=-3, at=.75, gain=-5)]),
    # what the lands pay
    "good0": (3, -25, .16, .9, [p("land/wood", pitch=-3), p("knock/hollow", pitch=-6, at=.13), p("knock/hollow", pitch=-8, at=.25, gain=-3)]),
    "good1": (3, -27, .08, 1.0, [p("coin/drop"), p("coins/floor", at=.1)]),
    "good2": (3, -26, .08, 1.1, [p("step/leaves", events={"count": 2, "gap": .3})]),
    "good3": (3, -25, .12, 1.0, [p("dice/throw", pitch=-5, cut=[0, .6], fade_out=.15), p("tick/wood", pitch=-4, scatter={"rate": 14, "rate_to": 4, "dur": .5, "pitch": 4, "gain": 8}, gain=-5)]),
    # building
    "road": (3, -22, .12, 1.4, [p("break/rock", pitch=-3), p("step/pebbles", pitch=-3, gain=-3, at=.15), p("hit/drop", pitch=-4, at=.8, gain=-4)]),
    "build": (3, -21, .20, 2.6, [p("land/wood", pitch=-4), p("knock/hollow", pitch=-7, at=.28, gain=-1), p("knock/hollow", pitch=-8, at=.52, gain=-1), p("knock/hollow", pitch=-6, at=.74), n("harp", "D4", .95, -15), n("harp", "A4", 1.08, -17)]),
    "castle": (1, -19, .38, 5, [p("drawer/wood", pitch=-12), p("break/rock", pitch=-12, at=.2, gain=-3), p("door/slam", pitch=-8, at=1.25), p("chain/rattle", pitch=-6, at=.5, gain=-9), n("church_bell", "D3", 1.4, -11)]),
    "guard": (2, -23, .26, 2.2, [p("step/metal", pitch=-5), p("step/metal", pitch=-6, at=.32), p("sword/draw", pitch=-4, at=.5, gain=-4)]),
    "award": (1, -23, .35, 3.4, [*chord("harp", ["D4", "F4", "A4", "D5"], 0, .13), n("church_bell", "D4", .4, -10)]),
    "coin": (3, -27, .16, 1.0, [p("coin/drop", pitch=-3)]),
    # the event cards
    "watch": (1, -21, .32, 3.4, [p("step/metal", pitch=-6, events={"count": 4, "gap": .34}), p("sword/draw", pitch=-3, at=1.35), n("church_bell", "D3", 1.4, -9)]),
    "howl": (1, -19, .38, 5.5, [p("wolf/howl", pitch=-4), p("lion/roar", pitch=-6, gain=-9, lowpass=2500), p("wolf/howl", pitch=-7, at=.7, gain=-10, lowpass=2200, seed=1)]),
    "vampire": (1, -21, .38, 3.6, [p("wings/flap", pitch=-6), p("cat/hiss", pitch=-6, at=.9, gain=-3), p("sigh/person", pitch=-6, at=1.1, gain=-3)]),
    "witches": (1, -22, .32, 3.6, [p("laugh/person", pitch=4), p("laugh/person", pitch=2, at=.45, gain=-6, seed=1), p("straw/bubbles", pitch=-8, gain=-8)]),
    "crypt": (1, -20, .42, 4.4, [p("drawer/wood", pitch=-12, stretch=1.4), p("break/rock", pitch=-12, at=.3, gain=-4), p("coins/handful", pitch=-4, at=1.9, gain=-6), *chord("harp", ["D3", "A3", "D4", "F4"], 1.8, .14, -7)]),
    "coach": (1, -21, .30, 4, [p("horse/trot", pitch=-2), p("skateboard/roll", pitch=-10, cut=[0, 3], fade_out=.8, gain=-6), p("horse/neigh", pitch=-4, at=.8, gain=-9, lowpass=3000)]),
    "horn": (1, -20, .40, 5, [p("braam/swell", pitch=5, lowpass=2600), p("cow/moo", pitch=-2, lowpass=1600, gain=-6), p("lion/roar", pitch=-6, at=1.9, gain=-3)]),
    "toll": (1, -21, .42, 6, [n("church_bell", "D3"), n("church_bell", "D3", 1.1, -2), n("church_bell", "C#3", 2.2, -2), p("underwater/deep", dur=5, gain=-10, fade_in=.5, fade_out=1.5), p("bubble/rise", pitch=-7, at=1.6, gain=-9)]),
    "candle": (1, -25, .16, 3.2, [p("match/strike"), p("fire/whoosh", at=.35, gain=-12, lowpass=2500), *chord("music_box", ["D4", "F4", "A4"], 1.1, .2, -18)]),
    "supper": (1, -24, .22, 3.6, [p("plate/set", pitch=-3), p("cup/set", pitch=-3, at=.3), p("laugh/crowd", pitch=-3, at=.5, gain=-10, lowpass=2600), *chord("harp", ["D4", "F4", "A4", "G4", "F4", "D4"], .5, .19, -4)]),
    "banquet": (1, -23, .34, 4, [*chord("harpsichord", ["D3", "F3", "G#3", "D4"], 0, .2), p("glass/clink", pitch=-4, at=1, gain=-7), p("knife/chop", pitch=-4, at=1.7, gain=-4)]),
    "steps": (2, -20, .24, 2.4, [p("step/mud", pitch=-8, events={"count": 5, "gap": .36}), p("hit/drop", pitch=-8, events={"count": 5, "gap": .36}, gain=-3)]),
    "wisps": (1, -26, .45, 4, [*chord("wine_glass", ["A4", "D5", "F5"], 0, .42), n("wind_chime", "D5", .4, -12), p("sigh/person", pitch=2, at=.2, gain=-8, lowpass=3500)]),
    "tide": (1, -20, .34, 4.4, [p("yawn/person", pitch=-9, lowpass=2600), p("snore/person", pitch=-7, at=.5, gain=-6, lowpass=2200), p("step/mud", pitch=-6, scatter={"rate": 5, "dur": 2.6, "pitch": 3, "gain": 6}, gain=-3)]),
    # the beast
    "beast": (2, -18, .36, 4, [p("lion/roar", pitch=-7), p("horse/neigh", pitch=-12, at=.1, gain=-7, lowpass=3200), p("door/creak", pitch=-9, at=.15, gain=-10), p("bear/growl", pitch=-4, cut=[0, 2.6], fade_out=.8, gain=-8)]),
    "flee": (1, -19, .36, 5, [p("horse/neigh", pitch=-8, lowpass=4000), p("lion/roar", pitch=-3, gain=-3, cut=[0, 1.6], fade_out=.6), p("horse/trot", pitch=-7, at=1, gain=-3, level=[[0, 0], [2.4, -20]]), *chord("harp", ["D4", "F4", "A4", "D5"], 1.8, .14, -6)]),
    "growl": (2, -21, .16, 2.4, [p("cat/purr", pitch=-6, lowpass=2600, cut=[0, 2]), p("lion/roar", pitch=2, cut=[0, 1.6], fade_out=.6, gain=-1), p("dog/bark", pitch=-4, at=1.1, gain=-3)]),
    "throw": (2, -24, .18, .9, [p("whoosh/stick", pitch=-4), p("paper/card", pitch=-6, at=.1, gain=-4), p("hit/drop", pitch=-3, at=.45, gain=-3)]),
    "mire": (1, -22, .30, 4, [p("underwater/deep", dur=3.8, fade_in=.4, fade_out=1.2, gain=-7), p("bubble/rise", pitch=-10, events={"count": 3, "gap": .9}, at=.3), p("step/mud", pitch=-9, at=1.7)]),
    # the night
    "knell": (1, -21, .42, 6, [n("church_bell", "D3"), n("church_bell", "D4", .01, -14)]),
    "dusk": (1, -21, .24, 5.5, [n("church_bell", "D3", 0, -8), p("door/close", pitch=-3, at=1.2), p("door/slam", pitch=-4, at=2, gain=-3), p("lock/latch", pitch=-4, at=2.6, gain=-6)]),
    "dark": (1, -20, .42, 6.5, [n("church_bell", "D3"), n("church_bell", "G#3", .9, -5), p("wolf/howl", pitch=-5, at=1.6, gain=-9, lowpass=1700)]),
    "snuff": (3, -26, .10, 1.0, [p("whoosh/soft", pitch=-2), p("water/sizzle", pitch=-3, cut=[0, .6], fade_out=.4, at=.25, gain=-14)]),
    "thunder": (2, -21, .10, 6.5, [p("thunder/distant", lowpass=5000, fade_in=.3, fade_out=2), p("thunder/roll", lowpass=1500, fade_in=.6, gain=-5)]),
    "fire": (1, -22, .24, 2.6, [p("fire/whoosh", pitch=-3)]),
    "win": (1, -18, .40, 7, [n("church_bell", "D3"), n("church_bell", "A3", .7, -3), n("church_bell", "D4", 1.4, -3), *chord("harp", ["D3", "A3", "D4", "F4", "A4", "D5"], .1, .16, -3), *chord("harp", ["D4", "F#4", "A4", "D5"], 1.5, .1, -3), p("crowd/cheer", pitch=-2, at=1.2, gain=-13, lowpass=3000)]),
    # the rivals
    "thump": (2, -21, .10, .8, [p("hit/wood", pitch=-6), p("knock/table", pitch=-6, cut=[0, .12], gain=-4)]),
    "lean": (3, -30, .10, 1.2, [p("door/creak", pitch=-5, cut=[.2, 1], fade_in=.05, fade_out=.2), p("cloth/rustle", at=.1, gain=-7)]),
    "grumble": (3, -27, .10, 1.2, [p("yawn/person", pitch=-5, cut=[.3, 1.2], fade_in=.08, fade_out=.3, lowpass=3000), p("pig/oink", pitch=-10, gain=-9, lowpass=1500)]),
    # single notes for the score
    "box0": (1, -26, 0, 2.2, [n("music_box", "D4")]),
    "box1": (1, -26, 0, 2.2, [n("music_box", "A4")]),
    "box2": (1, -26, 0, 2.2, [n("music_box", "D5")]),
    "low": (1, -25, .25, 4, [n("felt_piano", "D3")]),
    "heart": (1, -24, .10, 1.0, [p("tom/floor", pitch=-6, lowpass=500), p("tom/floor", pitch=-8, lowpass=400, at=.24, gain=-4)]),
}


def make1(want, out, **k):
    from earshot import make
    r = make.make(want, str(out), **k)
    return r


def load(f):
    x, r = sf.read(f, always_2d=True)
    x = x.mean(1)
    if r != SR:
        from math import gcd

        from scipy.signal import resample_poly
        g = gcd(SR, r)
        x = resample_poly(x, SR // g, r // g)
    return x


def room(x, wet, seed=7):
    """the same stone room for every sound: early knocks off the walls, then a dark tail"""
    if not wet:
        return x
    g = np.random.default_rng(seed)
    t = np.arange(int(1.5 * SR)) / SR
    h = g.standard_normal(len(t)) * np.exp(-t / (.07 + .5 * wet))
    h = sosfilt(butter(2, [180, 2400], "band", fs=SR, output="sos"), h)
    h[: int(.012 * SR)] = 0
    for d, a in ((.013, 5), (.021, -4), (.034, 3)):
        h[int(d * SR)] += a
    h /= np.sqrt((h**2).sum())
    y = fftconvolve(x, h)
    y *= np.sqrt((x**2).sum() / ((y**2).sum() + 1e-12)) * wet * 1.3
    y[: len(x)] += x
    return y


def loud(x):
    """the loudest fifth of a second as a small speaker plays it, in dB"""
    y = sosfilt(butter(2, 170, "high", fs=SR, output="sos"), x)
    y = y + .6 * sosfilt(butter(1, 1800, "high", fs=SR, output="sos"), y)
    w = int(.2 * SR)
    e = np.convolve(np.pad(y, (0, w)) ** 2, np.ones(w) / w)
    return 10 * np.log10(e.max() + 1e-12)


def render(job):
    name, take, work = job
    takes, level, wet, longest, parts = S[name]
    foley = [dict(q) for q in parts if "sound" in q]
    out = np.zeros(int(14 * SR))
    said = []
    if foley:
        for q in foley:
            q["seed"] = q.get("seed", 0) + take
        f = work / f"{name}{take}-parts.wav"
        r = make1(name, f, recipe={"name": name, "says": name, "layers": foley, "space": "dry"})
        said.append(str(r.get("line") or r.get("summary") or "")[:200] if isinstance(r, dict) else str(r)[:200])
        x = load(f)[: len(out)]
        out[: len(x)] += x / (abs(x).max() + 1e-9)
    for q in parts:
        if "note" not in q:
            continue
        f = work / f"note-{q['note']}-{q['pitch'].replace('#', 's')}.wav"
        if not f.exists():
            t = work / f"tmp-{name}{take}-{f.name}"
            make1(q["note"].replace("_", " ") + " note", t, sound="note/" + q["note"], pitch=q["pitch"])
            os.replace(t, f)
        x = load(f)
        a = int(q["at"] * SR)
        out[a : a + len(x)] += x / abs(x).max() * 10 ** ((q["gain"] - (3 if foley else 0)) / 20)
    out = room(out, wet)
    out = sosfilt(butter(2, 45, "high", fs=SR, output="sos"), out)
    # start with the sound, stop when it has died away, and never cut it off short
    on = np.flatnonzero(abs(out) > abs(out).max() * .004)
    out = out[max(0, on[0] - 60) : on[-1] + 1][: int(longest * SR)]
    fade = min(len(out) // 3, int(.35 * SR if longest > 1 else .1 * SR))
    out[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade)) ** 2
    out[:60] *= np.linspace(0, 1, 60)
    out *= 10 ** ((level - loud(out)) / 20)
    # rounding off the sharpest peaks keeps everything clear of clipping
    top = .7
    over = abs(out) > top * .7
    out[over] = np.sign(out[over]) * (top * .7 + top * .3 * np.tanh((abs(out[over]) - top * .7) / (top * .3)))
    sf.write(work / f"{name}{take}.wav", out, SR)
    return name, take, round(len(out) / SR, 2), round(loud(out), 1), said


def loop(x, secs, over=3):
    """wrap the end round into the start, so the loop has no seam"""
    a, b = int(secs * SR), int(over * SR)
    y = x[:a].copy()
    u = np.linspace(0, np.pi / 2, b)
    y[:b] = x[:b] * np.sin(u) + x[a : a + b] * np.cos(u)
    return y


def calm(x, most, hop, look):
    """hold back anything that jumps out of a background, looking a little ahead so nothing clicks. On a phone, single
    raindrops and sparks come through as random blips, so none may stand out"""
    from scipy.ndimage import maximum_filter1d, median_filter, uniform_filter1d
    h = int(hop * SR)
    k = len(x) // h
    e = abs(x[: k * h]).reshape(k, h).max(1) + 1e-9
    slow = median_filter(e, int(1.5 / hop) | 1, mode="wrap")
    g = np.minimum(1, most * slow / maximum_filter1d(e, look, mode="wrap"))
    g = uniform_filter1d(g, look, mode="wrap")
    return x * np.interp(np.arange(len(x)) / h - .5, np.arange(k), g, period=k)


def bed(name, layers, secs, level, most, work):
    """a long background made of a few of Earshot's beds. Written as tail + loop + head, so the game can loop inside the file"""
    out = 0
    for i, (sound, gain, lo, hi) in enumerate(layers):
        f = work / f"{name}-{i}.wav"
        if sound == "wind":  # a smooth moan with slow gusts. The recorded winds have knocks in them
            x = np.random.default_rng(3).standard_normal(int((secs + 4) * SR))
            t = np.arange(len(x)) / SR
            x *= 1 + .45 * np.sin(2 * np.pi * t * 2 / secs) + .25 * np.sin(2 * np.pi * t * 5 / secs + 1)
        else:
            if not f.exists():
                make1(sound, f, sound=sound, dur=secs + 4, seed=i)
            x = load(f)
        if len(x) < (secs + 3) * SR:
            x = np.concatenate([loop(x, len(x) / SR - 2, 2)] * (int(secs * SR / len(x)) + 3))
        x = sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)[: int((secs + 3) * SR)]
        out = out + x / np.sqrt((x**2).mean()) * 10 ** (gain / 20)
    y = loop(out, secs)
    # the part a phone can play is steadied by itself, since the low rumble would hide its jumps
    low = sosfilt(butter(2, 300, "low", fs=SR, output="sos"), np.tile(y, 2))[len(y):]
    high = y - low
    for hop, look in ((.01, 7), (.002, 5), (.002, 5), (.002, 5)):
        low, high = calm(low, most, hop, look), calm(high, most, hop, look)
    y = low + high
    y *= 10 ** (level / 20) / np.sqrt((y**2).mean())
    sf.write(work / f"{name}.wav", y, SR)
    e = int(SR)
    sf.write(work / f"{name}-file.wav", np.concatenate([y[-e:], y, y[:e]]), SR)


def mp3(src, dst, rate):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-b:a", rate, "-map_metadata", "-1", dst], check=True)


def main():
    work = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/gravenmoor-sounds")
    work.mkdir(parents=True, exist_ok=True)
    only = sys.argv[2:]
    jobs = [(k, t, work) for k, v in S.items() if not only or k in only for t in range(v[0])]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(render, jobs):
            print(*r[:4], *r[4])
    if not only or "room" in only:
        bed("room", [("rain/window", 0, 160, 5200), ("fire/large", -7, 60, 420), ("wind/window", -13, 120, 900)], 26, -31, 1.3, work)
    if not only or "moor" in only:
        bed("moor", [("drone/dark", 0, 60, 700), ("wind", -13, 250, 620)], 24, -33, 1.3, work)
    (ROOT / "sound").mkdir(exist_ok=True)
    pack = {}
    for k, v in S.items():
        pack[k] = []
        for t in range(v[0]):
            f = work / f"{k}{t}.mp3"
            mp3(work / f"{k}{t}.wav", f, "48k")
            pack[k].append(base64.b64encode(f.read_bytes()).decode())
    (ROOT / "sound/pack.json").write_text(json.dumps(pack, separators=(",", ":")))
    for k in ("room", "moor"):
        mp3(work / f"{k}-file.wav", ROOT / f"sound/{k}.mp3", "64k")
    print({f.name: f.stat().st_size // 1000 for f in (ROOT / "sound").iterdir()}, "KB")


if __name__ == "__main__":
    main()
