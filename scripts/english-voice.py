"""
Tillfälliga engelska Piper-röster (offline, 0 credits) för en luckas repliker "Namn: text" i berättelsestegen.

  <piper>/venv/Scripts/python.exe -I scripts/english-voice.py <lucka.json> "Namn=modell[:halvtoner]" ...

  ... --narrator <modell>[:halvtoner]   (valfritt, t.ex. sv_SE-nst-medium) läser också in berättartext i steg med narratorVoice: true
  (stycken utan "Namn:" i story/explore/find/puzzle, samt find intro/found/hint, puzzle text, explore found/slutfrågans svar/ledtrådar;
  choice text och svar utan "Namn:", logic text, guess text/svar/found,
  text och found i bins/sequence/quiz/map/melody/toss/video/stations, lines i sequence, wrongLines i bins/melody, wrongText i sequence utan lines.wrong och toss lines).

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


TAIL = re.compile(r"\s*\[[^\]]*\]\s*$")
# Choice.tsx: ett svar "Namn: text" är en figurreplik (läses inte av berättaren), även utan cast.
SPEAKER = re.compile(r'^[A-ZÅÄÖ][^:\n."]{0,39}:')


def narrator_lines(text, names):
    """Berättarstycken: split på tom rad, avslutande [taggar] bort, trimmat; stycken med känd talare ("Namn:") hoppas över."""
    out = []
    for raw in re.split(r"\n\s*\n", text or ""):
        p = raw.strip()
        while TAIL.search(p):
            p = TAIL.sub("", p)
        m = re.match(r"^([^:\n]{1,40}):\s*([\s\S]+)$", p)
        if m and m.group(1).strip() in names:
            continue
        if p:
            out.append(p)
    return out


def narrator_texts(door):
    """Alla texter som klienten läser med berättarrösten, med exakt den nyckeltext klienten slår upp."""
    out = []
    for b in door["blocks"]:
        for s in b["data"].get("steps", []):
            if not s.get("narratorVoice"):
                continue
            names = [c.get("name", "") for c in s.get("cast") or []]
            para = lambda t: out.extend(narrator_lines(t, names))
            whole = lambda t: out.append(t.strip()) if t and t.strip() else None
            kind = s.get("kind")
            if kind == "story":
                para(s.get("text"))
                para(s.get("declineText"))
            elif kind == "explore":
                para(s.get("text"))
                for pl in s.get("places") or []:
                    para(pl.get("text"))
                    para(pl.get("clue"))
                para(s.get("found"))
                fin = s.get("final") or {}
                para(fin.get("right"))
                para(fin.get("wrong"))
            elif kind == "find":
                whole(s.get("intro"))
                whole(s.get("found"))
                for it in (s.get("items") or []) + (s.get("decoys") or []):
                    para(it.get("reply"))
                for it in s.get("items") or []:
                    whole(it.get("hint"))
            elif kind == "puzzle":
                whole(s.get("text"))
                para(s.get("okLine"))
            elif kind == "choice":
                # Stycken utan omgivande citattecken (unquote i Choice.tsx); frågan läses inte av klienten.
                for p in re.split(r"\n\s*\n", s.get("text") or ""):
                    whole(re.sub(r'\s*["“”„»«]+$', "", re.sub(r'^["“”„»«]+\s*', "", TAIL.sub("", p.strip()))))
                for a in s.get("alternatives") or []:
                    r = (a.get("reply") or "").strip()
                    if not SPEAKER.match(r):
                        whole(r)
            elif kind == "logic":
                para(s.get("text"))
            elif kind == "guess":
                para(s.get("text"))
                for c in s.get("cases") or []:
                    whole(c.get("reply"))
                para(s.get("found"))
            elif kind in ("bins", "sequence", "quiz", "map", "melody", "toss", "video", "stations"):
                para(s.get("text"))
                if kind in ("bins", "map", "melody") or kind in ("toss", "stations", "sequence") and not (s.get("afterDialog") or "").strip():
                    para(s.get("found"))
                # Reaktionerna slås upp med hela raden (useSpeaker); rader med "Namn:" i casten läses inte av berättaren.
                says = lambda t: out.extend(x for x in [(t or "").strip()] if x and narrator_lines(x, names))
                for t in s.get("wrongLines") or []:
                    says(t)
                if kind == "sequence" and not ((s.get("lines") or {}).get("wrong") or "").strip():
                    says(s.get("wrongText"))
                if kind == "sequence":
                    ln = s.get("lines") or {}
                    for t in [ln.get("intro"), *(ln.get("rounds") or []), ln.get("wrong"), *(ln.get("wrongs") or []), ln.get("done")]:
                        says(t)
                if kind in ("sequence", "stations") and (s.get("afterDialog") or "").strip():
                    after = [c.get("name", "") for c in s.get("afterCast") or []]
                    out.extend(narrator_lines(s.get("afterDialog"), after))
                if kind == "stations":
                    # Handgrepp: lines.start/done/misses och sakernas line är repliker "Namn: text" (figurerna läses in av walk ovan); rader utan känd talare läses av berättaren.
                    for st in s.get("stations") or []:
                        ln = st.get("lines") or {}
                        for t in [ln.get("start"), ln.get("done"), *(ln.get("misses") or []), *[it.get("line") for it in st.get("items") or []]]:
                            says(t)
                if kind == "toss":
                    for group in ("short", "hit", "long"):
                        for t in (s.get("lines") or {}).get(group) or []:
                            says(t)
                    names = [c.get("name", "") for c in s.get("afterCast") or []]
                    out.extend(narrator_lines(s.get("afterDialog"), names))
    return list(dict.fromkeys(out))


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
    args = sys.argv[2:]
    narrator = None
    if "--narrator" in args:
        i = args.index("--narrator")
        narrator = args[i + 1]
        del args[i : i + 2]
    for arg in args:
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

    if narrator:
        model, _, semitones = narrator.partition(":")
        factor = 2 ** (float(semitones or 0) / 12)
        voice = rv.PiperVoice.load(str(home / "model" / f"{model}.onnx"))
        new = old = 0
        for line in narrator_texts(door):
            key = voice_key(line)
            if (OUT / f"{key}.wav").exists() or (OUT / f"{key}.mp3").exists():
                old += 1
                continue
            x, rate = rv.speak(voice, line, "albert", None, None)
            rv.write(str(OUT / f"{key}.wav"), rv.finish(rv.resample(x, factor), rate))
            new += 1
            print(key, "berättare", line[:60])
        files = sorted(f for f in os.listdir(OUT) if re.fullmatch(r"[0-9a-f]{8}\.(wav|mp3)", f))
        (OUT / "index.json").write_text(json.dumps(files, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
        print(f"berättare ({model}): {new} nya, {old} fanns redan.", flush=True)


if __name__ == "__main__":
    main()
