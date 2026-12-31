"""Run optional Hindi ASR on generated voice clips. Never replaces script text/timings."""
import argparse
import gzip
import json
import shutil
import subprocess
import tempfile
import unicodedata
from pathlib import Path

from hf_models import MODELS, fetch


def normalize(text):
    return "".join(c if unicodedata.category(c)[0] in ("L", "M", "N") else " " for c in unicodedata.normalize("NFC", text))


def edit_distance(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        next_row = [i]
        for j, y in enumerate(b, 1):
            next_row.append(min(next_row[-1]+1, row[j]+1, row[j-1]+(x != y)))
        row = next_row
    return row[-1]


def audit(binary, clips, out):
    model = MODELS["tinyasr"]
    directory = fetch("tinyasr")
    reports = []
    with tempfile.TemporaryDirectory(prefix="tinyasr-") as tmp:
        files = []
        for name in model["files"][:2]:
            path = Path(tmp) / Path(name).stem
            with gzip.open(directory / name, "rb") as source, path.open("wb") as target:
                shutil.copyfileobj(source, target)
            files.append(str(path))
        for wav in sorted(clips.glob("*.wav")):
            metadata = json.loads(wav.with_suffix(".json").read_text(encoding="utf-8"))
            pcm = subprocess.run(["ffmpeg","-v","error","-i",str(wav),"-ar","16000","-ac","1","-f","f32le","-"],
                                 check=True, stdout=subprocess.PIPE).stdout
            result = subprocess.run([str(binary.resolve()), *files], input=pcm, check=True, stdout=subprocess.PIPE)
            words = [w for line in result.stdout.decode("utf-8").splitlines() if line.strip() for w in json.loads(line)]
            if not words:
                raise RuntimeError(f"No Hindi speech recognized: {wav.name}")
            recognized = " ".join(w["text"] for w in words)
            expected = normalize(metadata["text"]).split()
            actual = normalize(recognized).split()
            reports.append({"clip":wav.name, "expected":metadata["text"], "recognized":recognized,
                            "word_error_rate":round(edit_distance(expected,actual)/max(1,len(expected)),4), "words":words})
    if not reports:
        raise RuntimeError("No WAV clips to audit")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"model":model["repo"],"revision":model["revision"],"clips":reports,
                              "note":"ASR is imperfect; review independently. No subtitle or script changes."},
                             ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    p=argparse.ArgumentParser()
    p.add_argument("binary",type=Path)
    p.add_argument("clips",type=Path)
    p.add_argument("out",type=Path)
    a=p.parse_args()
    audit(a.binary,a.clips,a.out)
