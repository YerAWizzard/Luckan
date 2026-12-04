"""
Retro robotröst med Piper (offline). Används av `npm run voice:lines -- --engine piper` och för ljudprov.

  python -I scripts/robot-voice.py <jobb.json>

jobb.json: {"model": "...onnx", "out": "katalog", "lines": [{"key": "...", "text": "...", "who": "sprak"}],
            "sample": {"file": "prov.wav", "pauses": [ms, ...]}}   (sample är valfritt)

Sprak: ljus, pigg robot från ett 90-talsbarnprogram. Tonen höjs fem halvtoner, lite plåt men tydligt tal.
Vid "..." tvekar han och visslar elektroniskt medan han tänker; sfx "hello" ger bip-bop först och "happy" glada pip sist.
Hatten (Sorteringshatten): mörk, raspig och åldrad mansröst, långsam och teatralisk. Tonen sänks tre halvtoner,
lite hes saturering och andning, och efterklang som i Stora salen. Vid "..." görs en lång, dramatisk paus. En replik
helt i versaler (elevhemmet, t.ex. "SLYTHERIN!") föregås av en lång paus och sägs extra långsamt med mer efterklang.
Filerna blir 16 kHz mono WAV, döpta efter textens kontrollsumma (samma som voiceKey i webbläsaren).
"""
import io
import json
import re
import sys
import wave

import numpy as np
from piper import PiperVoice, SynthesisConfig

RATE_OUT = 16000
PITCH = 2 ** (5 / 12)  # fem halvtoner upp

STYLE = {
    # Ljus, pigg och lite snabb: Piper talar långsamt, sedan höjs tonen (och tempot) med PITCH.
    "sprak": dict(length_scale=1.2, noise_scale=0.55, noise_w_scale=0.6),
    "albert": dict(length_scale=1.0, noise_scale=0.6, noise_w_scale=0.8),
    # Långsam och eftertänksam; tonsänkningen nedan gör den ännu lite långsammare.
    "hatten": dict(length_scale=1.15, noise_scale=0.75, noise_w_scale=0.9),
    "hatten-rop": dict(length_scale=1.5, noise_scale=0.6, noise_w_scale=0.7),
}
HAT_PITCH = 2 ** (-3 / 12)  # tre halvtoner ned


def synth(voice, text, cfg):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        voice.synthesize_wav(text, w, syn_config=SynthesisConfig(**cfg))
    buf.seek(0)
    with wave.open(buf, "rb") as r:
        rate = r.getframerate()
        x = np.frombuffer(r.readframes(r.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return x, rate


def silence(ms, rate):
    return np.zeros(int(rate * ms / 1000), dtype=np.float32)


def resample(x, factor):
    n = int(len(x) / factor)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


# Små robotljud, gjorda här (inga inspelningar). De är korta och tysta så att talet hörs.
def chirp(f0, f1, ms, rate, vol=0.22, wobble=0.0):
    t = np.arange(int(rate * ms / 1000)) / rate
    f = np.linspace(f0, f1, len(t)) * (1 + wobble * np.sin(2 * np.pi * 28 * t))
    tone = np.sin(2 * np.pi * np.cumsum(f) / rate)
    env = np.minimum(1, np.minimum(t / 0.008, (t[-1] - t) / 0.02 + 1e-9))
    return (vol * tone * env).astype(np.float32)


def bipbop(rate, rng):
    notes = []
    for _ in range(rng.integers(3, 6)):
        a = rng.uniform(900, 2600)
        notes += [chirp(a, a * rng.uniform(0.7, 1.5), rng.uniform(50, 110), rate), silence(rng.uniform(20, 60), rate)]
    return np.concatenate(notes)


def whistle(rate, rng):
    a = rng.uniform(1200, 1800)
    return np.concatenate([chirp(a, a * 1.8, 260, rate, 0.16, 0.04), chirp(a * 1.8, a * 0.9, 320, rate, 0.16, 0.04)])


def happy(rate):
    notes = [chirp(f, f * 1.08, 80, rate, 0.2) for f in (1320, 1660, 1980, 2640)]
    return np.concatenate([np.concatenate([n, silence(25, rate)]) for n in notes])


def speak(voice, text, who, sfx, rng):
    """Talar en replik. Vid "..." tvekar Sprak och visslar ibland medan han tänker."""
    parts = [p.strip() for p in re.split(r"\.\.\.|…", text)]
    parts = [p if re.search(r"\w", p) else "" for p in parts]
    out, rate = [], 22050
    whistled = False
    shout = who == "hatten" and text.strip(" !.…").isupper()
    if shout:
        # Elevhemmets namn: uttalas som ett ord (inte bokstav för bokstav), efter en lång, laddad paus.
        parts = [p.capitalize() for p in parts]
        out.append(silence(700, rate))
    for i, part in enumerate(parts):
        if i > 0:
            if who == "sprak" and not whistled and part:
                out += [silence(150, rate), whistle(rate, rng), silence(150, rate)]
                whistled = True
            else:
                out.append(silence(450 if who == "sprak" else 750 if who == "hatten" else 300, rate))
        if not part:
            continue
        x, rate = synth(voice, part, STYLE["hatten-rop" if shout else who])
        if who == "sprak":
            x = resample(x, PITCH)
        if who == "hatten":
            x = resample(x, HAT_PITCH)
        out.append(x)
    if who == "hatten":
        out.append(silence(900 if shout else 400, rate))  # plats för efterklangen
    if who == "sprak" and sfx == "hello":
        out = [bipbop(rate, rng), silence(120, rate)] + out
    if who == "sprak" and sfx == "happy":
        out += [silence(150, rate), happy(rate)]
    return np.concatenate(out), rate


def delay(x, samples):
    return np.concatenate([np.zeros(samples, dtype=np.float32), x[:-samples]])


def robot(x, rate):
    t = np.arange(len(x)) / rate
    # En aning plåt: svag ringmodulering och ett mycket kort eko. Talet ska vara tydligt.
    y = 0.88 * x + 0.14 * x * np.sin(2 * np.pi * 70 * t)
    y = y + 0.12 * delay(y, int(rate * 0.003))
    crushed = np.round(y * 64) / 64
    return 0.92 * y + 0.08 * crushed


def hat(x, rate, shout):
    """Åldrad, raspig röst i ett stort stenvalv."""
    rng = np.random.default_rng(len(x))
    drive = 2.4
    y = 0.65 * x + 0.35 * np.tanh(drive * x) / np.tanh(drive)
    # Hes andning: brus som följer talets styrka.
    env = np.convolve(np.abs(x), np.ones(int(rate * 0.02)) / int(rate * 0.02), mode="same")
    breath = rng.standard_normal(len(x)).astype(np.float32)
    breath = np.convolve(breath, np.ones(6) / 6, mode="same")
    y = y + 0.18 * env * breath
    wet = 0.35 if shout else 0.24
    for ms, g in ((47, 0.5), (83, 0.38), (131, 0.28), (197, 0.2), (283, 0.13)):
        y = y + wet * g * delay(y, int(rate * ms / 1000))
    return y.astype(np.float32)


def finish(x, rate):
    n = int(len(x) * RATE_OUT / rate)
    y = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)
    peak = np.max(np.abs(y)) or 1
    return (y / peak * 0.89 * 32767).astype(np.int16)


def write(path, pcm):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE_OUT)
        w.writeframes(pcm.tobytes())


def main():
    job = json.load(open(sys.argv[1], encoding="utf-8"))
    voice = PiperVoice.load(job["model"])
    clips = []
    for line in job["lines"]:
        rng = np.random.default_rng(int(line["key"], 16) if re.fullmatch(r"[0-9a-f]+", line["key"]) else len(line["text"]))
        x, rate = speak(voice, line["text"], line["who"], line.get("sfx"), rng)
        x = robot(x, rate) if line["who"] == "sprak" else x
        if line["who"] == "hatten":
            x = hat(x, rate, line["text"].strip(" !.…").isupper())
        pcm = finish(x, rate)
        clips.append(pcm)
        if job.get("out"):
            write(f"{job['out']}/{line['key']}.wav", pcm)
        print(line["key"], line["text"], flush=True)
    sample = job.get("sample")
    if sample:
        parts = []
        for pcm, ms in zip(clips, sample["pauses"]):
            parts += [pcm, np.zeros(int(RATE_OUT * ms / 1000), dtype=np.int16)]
        write(sample["file"], np.concatenate(parts))


if __name__ == "__main__":
    main()
