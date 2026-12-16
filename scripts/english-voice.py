"""
Tillfälliga engelska Piper-röster (offline, 0 credits) för en luckas repliker "Namn: text" i berättelsestegen.

  <piper>/venv/Scripts/python.exe -I scripts/english-voice.py <lucka.json> "Namn=modell[:halvtoner]" ...

Modellen är filnamnet utan .onnx i <piper>/model/. Bara namngivna figurer läses in (svenska repliker rörs inte).
Befintliga ljudfiler skrivs aldrig över. index.json uppdateras efter varje figur.
"""
import importlib.util
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "public" / "julljud" / "rost"

spec = importlib.util.spec_from_file_location("robot_voice", ROOT / "scripts" / "robot-voice.py")
rv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rv)


def voice_key(text):
    """Samma kontrollsumma som voiceKey i webbläsaren (FNV-1a, 32 bitar)."""
    h = 0x811C9DC5
    for c in unicodedata.normalize("NFC", text):
        h = ((h ^ ord(c)) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def main():
    home = Path(os.environ.get("PIPER_HOME") or Path(os.environ["LOCALAPPDATA"]) / "adventskalendern-piper")
    door = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    # Alla repliker "Namn: text" i stegen (berättelser, platser, pussel, julkort, helskärmsvisning), plus paketets hälsning (premium.intro, talare = premium.from).
    texts = []

    def walk(o):
        if isinstance(o, dict):
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
        elif isinstance(o, str):
            texts.append(o)

    for b in door["blocks"]:
        for s in b["data"].get("steps", []):
            walk(s)
            p = s.get("premium") or {}
            if p.get("from") and p.get("intro"):
                texts.append(f"{p['from']}: {p['intro']}")
    rows = [row for t in texts for row in t.split("\n")]
    for arg in sys.argv[2:]:
        name, model = arg.split("=", 1)
        model, _, semitones = model.partition(":")
        factor = 2 ** (float(semitones or 0) / 12)
        voice = rv.PiperVoice.load(str(home / "model" / f"{model}.onnx"))
        new = old = 0
        for row in rows:
            if not row.startswith(name + ":"):
                continue
            line = re.sub(r"\s*\[[^\]]*\]", "", row[len(name) + 1:]).strip()
            key = voice_key(line)
            if (OUT / f"{key}.wav").exists() or (OUT / f"{key}.mp3").exists():
                old += 1
                continue
            x, rate = rv.speak(voice, line, "albert", None, None)
            rv.write(str(OUT / f"{key}.wav"), rv.finish(rv.resample(x, factor), rate))
            new += 1
            print(key, name, line)
        files = sorted(f for f in os.listdir(OUT) if re.fullmatch(r"[0-9a-f]{8}\.(wav|mp3)", f))
        (OUT / "index.json").write_text(json.dumps(files, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
        print(f"{name} ({model}): {new} nya, {old} fanns redan.", flush=True)


if __name__ == "__main__":
    main()
