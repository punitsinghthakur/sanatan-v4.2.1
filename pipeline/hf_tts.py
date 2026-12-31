"""Mithi Tiny CPU narration adapter. Only an explicit --voice mithi runs it."""
import importlib.util
import json
import os
import sys
import time
from pathlib import Path
from hf_models import MODELS, fetch


def run(jobs):
    import numpy as np
    import soundfile as sf
    import torch
    from audio_pacing import process_wav

    model = MODELS["mithi"]
    torch.set_num_threads(max(1, min(4, int(os.environ.get("MITHI_THREADS", "2")))))
    directory = fetch("mithi")
    spec = importlib.util.spec_from_file_location("sanatan_mithi_runtime", directory / "run.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    tts = module.Mithi(model_dir=str(directory), device="cpu")
    for job in jobs:
        start = time.monotonic()
        speaker = job.get("speaker", "charvi" if job.get("gender") == "female" else "satvik")
        if speaker not in model["voices"] or speaker not in tts.voices:
            raise ValueError(f"Unsupported Mithi speaker: {speaker}")
        if job.get("modelRevision", model["revision"]) != model["revision"]:
            raise ValueError("Mithi revision mismatch")
        if not job["text"].strip():
            raise ValueError("Empty speech text")
        with torch.inference_mode():
            audio = np.asarray(tts.synthesize(job["text"], lang="hi", voice=speaker, seed=0), dtype=np.float32).squeeze()
        if audio.ndim != 1 or not audio.size or not np.isfinite(audio).all() or np.max(np.abs(audio)) < 1e-5:
            raise RuntimeError("Mithi produced invalid/silent audio")
        sf.write(job["out"], audio, 24000, subtype="PCM_16")
        stats = process_wav(job["out"], {"maxSentencePause": .23, "targetRmsDbfs": -20, "peakDbfs": -1, **job.get("pacing", {})})
        stats.update(speaker=speaker, model=model["repo"], revision=model["revision"], synthesis_seconds=round(time.monotonic()-start, 3))
        Path(job["out"] + ".pacing.json").write_text(json.dumps(stats, ensure_ascii=False), encoding="utf-8")
        print(f"Mithi {speaker}: {json.dumps(stats, ensure_ascii=False)}", flush=True)
