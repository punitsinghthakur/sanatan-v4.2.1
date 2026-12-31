"""Pinned CPU-only portrait background drafts (adapted from the user's V0.6.15).
No hosted inference, no automatic approval. Source and exact draft hashes are recorded.
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUESTS = ROOT / "asset_requests" / "backgrounds"
APPROVALS = ROOT / "asset_requests" / "background_approvals"
ART = ROOT / "public" / "art" / "backgrounds"
CACHE = ROOT / "models" / "background-drafts"
OUT = ROOT / "out" / "background-drafts"
MODEL = "OpenVINO/LCM_Dreamshaper_v7-int8-ov"
REVISION = "340a03e5488f36f7f222e6efa29819850ad7e4be"
RAW = (448, 768)
CROP = (8, 0, 440, 768)
SIZE = (432, 768)
STEPS = 4
ID = re.compile(r"bg_[a-z0-9_]{2,61}")
SHA = re.compile(r"[a-f0-9]{64}")
CONTRACT = "portrait-draft-v1"
LICENSE_NOTES = "OpenVINO model card MIT; original DreamShaper CreativeML OpenRAIL-M. See docs/AI-BACKGROUNDS.md."

def digest(data):
    return hashlib.sha256(data).hexdigest()

def canonical(data):
    return json.dumps(data, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))

def write_json(path, data):
    Path(path).write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

def read_request(path):
    path = Path(path)
    r = read_json(path)
    if not isinstance(r, dict) or set(r) != {"id","description","prompt","seed"}:
        raise ValueError("Expected id, description, prompt, seed only")
    if not isinstance(r["id"], str) or not ID.fullmatch(r["id"]) or path.stem != r["id"]:
        raise ValueError("Invalid background ID or filename")
    for k, limit in [("description", 200), ("prompt", 1000)]:
        if not isinstance(r[k], str) or not 1 <= len(r[k].strip()) <= limit:
            raise ValueError("Invalid "+k)
    if type(r["seed"]) is not int or not 0 <= r["seed"] < 2**32:
        raise ValueError("Invalid seed")
    return r

def fingerprint(r):
    return digest(canonical({"contract": CONTRACT, "request": r, "model": MODEL,
      "revision": REVISION, "raw_size": RAW, "crop": CROP, "steps": STEPS,
      "runtime": {"openvino": "2025.4.0", "openvino-genai": "2025.4.0.0",
                  "openvino-tokenizers": "2025.4.0.0", "huggingface-hub":"0.34.4", "Pillow":"11.3.0"}}))

def validate_image(path, size):
    from PIL import Image
    with Image.open(path) as im:
        if im.format != "PNG" or im.size != size or im.mode != "RGB":
            raise ValueError("Unexpected PNG dimensions, mode or format")
        im.load()
        if max(b-a for a,b in im.getextrema()) < 30:
            raise ValueError("Blank or low-range image")

def verify(directory, r):
    directory = Path(directory)
    report = read_json(directory / "draft.json")
    checks = {"id":r["id"], "fingerprint":fingerprint(r), "model":MODEL,
              "revision":REVISION, "production_approved":False,
              "size":list(SIZE), "raw_size":list(RAW), "steps":STEPS}
    if any(report.get(k) != v for k,v in checks.items()):
        raise ValueError("Draft metadata mismatch")
    for file, size, field in [("raw.png", RAW, "raw_sha256"), ("background.png", SIZE, "sha256")]:
        p = directory / file
        validate_image(p, size)
        if digest(p.read_bytes()) != report.get(field):
            raise ValueError("Draft image hash mismatch")
    return report

def plan(requests=REQUESTS, art=ART):
    requests = [read_request(p) for p in sorted(Path(requests).glob("*.json"))]
    builtins = set(read_json(ROOT/"catalog.json")["backgrounds"])
    if len(requests)>100:
        raise ValueError("Request archive exceeds 100 entries")
    missing = []
    for r in requests:
        name=r["id"]
        if name in builtins:
            raise ValueError("Background ID collides with built-in")
        existing = [p for p in Path(art).glob(name+".*") if p.suffix.lower() in (".jpg",".jpeg",".png",".webp")]
        if not existing:
            missing.append(r)
        elif len(existing)!=1 or existing[0].suffix!=".png" or not (Path(art)/(name+".json")).is_file():
            raise ValueError("Unrecognized existing art; choose a fresh ID")
        else:
            meta=read_json(Path(art)/(name+".json"))
            if meta.get("ai",{}).get("fingerprint") != fingerprint(r) or meta.get("ai",{}).get("sha256") != digest(existing[0].read_bytes()):
                raise ValueError("Existing approved art differs; use a new background ID")
    if len(missing)>12:
        raise ValueError("At most 12 new backgrounds per run")
    return missing

def infer(pipeline, r):
    import openvino_genai
    from PIL import Image
    result = pipeline.generate(r["prompt"], width=RAW[0], height=RAW[1],
        num_inference_steps=STEPS, num_images_per_prompt=1,
        generator=openvino_genai.CppStdGenerator(r["seed"]))
    return Image.fromarray(result.data[0]).convert("RGB")

def generate_one(r, create_image, cache=CACHE):
    key=fingerprint(r)
    dest=Path(cache)/key
    if dest.exists():
        verify(dest,r)
        print(r["id"]+": exact cache hit",flush=True)
        return dest
    dest.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="draft-",dir=dest.parent) as tmp:
        temp=Path(tmp)
        start=time.monotonic()
        im=create_image(r)
        if im.size != RAW or im.mode != "RGB":
            raise ValueError("Model output must be portrait RGB 448x768")
        im.save(temp/"raw.png")
        im.crop(CROP).save(temp/"background.png")
        report={"id":r["id"],"fingerprint":key,"model":MODEL,"revision":REVISION,
                "production_approved":False,"size":list(SIZE),"raw_size":list(RAW),
                "steps":STEPS,"request":r,"crop":list(CROP),
                "raw_sha256":digest((temp/"raw.png").read_bytes()),
                "sha256":digest((temp/"background.png").read_bytes()),
                "inference_seconds":round(time.monotonic()-start,3),"license":LICENSE_NOTES}
        write_json(temp/"draft.json",report)
        verify(temp,r)
        # The temporary directory and final cache are on the same filesystem.
        temp.rename(dest)
    print(r["id"]+": "+str(report["inference_seconds"])+"s; draft",flush=True)
    return dest

def generate():
    requests=plan()
    pipe=None
    def create(r):
        nonlocal pipe
        if pipe is None:
            from huggingface_hub import snapshot_download
            import openvino_genai
            loc=snapshot_download(MODEL,revision=REVISION,token=False,
                                  cache_dir=str(ROOT/"models"/"hf"/"hub"),max_workers=2)
            pipe=openvino_genai.Text2ImagePipeline(str(loc),"CPU")
        return infer(pipe,r)
    for r in requests:
        src=generate_one(r,create)
        dst=OUT/r["id"]
        dst.mkdir(parents=True,exist_ok=True)
        for file in ["raw.png","background.png","draft.json"]:
            shutil.copy2(src/file,dst/file)
        verify(dst,r)

def read_approval(path):
    path=Path(path)
    a=read_json(path)
    if not isinstance(a,dict) or set(a)!={"id","run_id","artifact","fingerprint","sha256","review"}:
        raise ValueError("Invalid approval fields")
    if not isinstance(a["id"],str) or not ID.fullmatch(a["id"]) or path.stem != a["id"]:
        raise ValueError("Invalid approval ID")
    if type(a["run_id"]) is not int or a["run_id"]<=0:
        raise ValueError("Invalid source run")
    if not isinstance(a["artifact"],str) or not re.fullmatch(r"portrait-background-drafts-[0-9]+-[0-9]+",a["artifact"]) or not a["artifact"].startswith(f'portrait-background-drafts-{a["run_id"]}-'):
        raise ValueError("Invalid artifact name")
    if not all(isinstance(a[k],str) and SHA.fullmatch(a[k]) for k in ("fingerprint","sha256")):
        raise ValueError("Invalid approval hash")
    if not isinstance(a["review"],str) or not 10<=len(a["review"].strip())<=500:
        raise ValueError("Explicit visual review note required")
    return a

def import_approved(a, artifact, requests=REQUESTS, art=ART):
    r=read_request(Path(requests)/(a["id"]+".json"))
    if a["id"] in read_json(ROOT/"catalog.json")["backgrounds"]:
        raise ValueError("Background ID collides with built-in")
    src=Path(artifact)/a["id"]
    report=verify(src,r)
    if (a["fingerprint"],a["sha256"]) != (report["fingerprint"],report["sha256"]):
        raise ValueError("Approval does not match exact reviewed draft")
    art=Path(art); art.mkdir(parents=True,exist_ok=True)
    p=art/(a["id"]+".png")
    j=art/(a["id"]+".json")
    if p.exists():
        if digest(p.read_bytes())==a["sha256"] and j.is_file() and read_json(j).get("ai",{}).get("fingerprint")==a["fingerprint"]:
            print(a["id"]+": already approved; skipped")
            return
        raise ValueError("Refusing to overwrite existing background")
    if any(art.glob(a["id"]+".*")):
        raise ValueError("Conflicting existing asset")
    shutil.copy2(src/"background.png",p)
    write_json(j,{"name":r["description"],"desc":r["description"],"particles":"none",
       "ai":{"model":MODEL,"revision":REVISION,"fingerprint":a["fingerprint"],"sha256":a["sha256"],
             "source_run":a["run_id"],"source_artifact":a["artifact"],"review":a["review"],
             "license":LICENSE_NOTES,"size":list(SIZE)}})
    print(a["id"]+": approved and registered")

def main():
    p=argparse.ArgumentParser()
    sub=p.add_subparsers(dest="cmd",required=True)
    sub.add_parser("plan")
    sub.add_parser("generate")
    q=sub.add_parser("approval-info");q.add_argument("approval",type=Path)
    q=sub.add_parser("import");q.add_argument("approval",type=Path);q.add_argument("artifact",type=Path)
    args=p.parse_args()
    if args.cmd=="plan":
        missing=plan()
        print(json.dumps([r["id"] for r in missing]))
    elif args.cmd=="generate": generate()
    elif args.cmd=="approval-info":
        a=read_approval(args.approval)
        print(a["run_id"]);print(a["artifact"])
    else: import_approved(read_approval(args.approval),args.artifact)

if __name__=="__main__":
    main()
