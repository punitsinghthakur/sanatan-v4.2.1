#!/usr/bin/env python3
"""
लोकल (मुफ़्त, बिना API) हिंदी आवाज़ें — Piper, IndicF5, AI4Bharat Indic-TTS।
(Parler अलग फ़ाइल parler_tts_batch.py में है।)

make-video.mjs इसे अपने आप चलाता है:  python local_tts_batch.py <engine> jobs.json
jobs.json = [{"text": "...", "out": "/abs/scene-01.wav", "gender": "male"|"female"}, ...]

इंजन:
  piper    — बहुत तेज़, हल्का (60 MB)। pip install piper-tts huggingface_hub
  indicf5  — आवाज़ की नकल (reference आवाज़ जैसी बोलेगा)। GPU के बिना बहुत धीमा।
             pip install git+https://github.com/ai4bharat/IndicF5.git
             अपनी आवाज़: public/voices/kathavachak.wav (10–15 सेकंड) + kathavachak.txt (उसमें बोले गए शब्द)
             न हो तो Edge "मधुर" से एक reference अपने आप बनती है।
  indictts — AI4Bharat का FastPitch मॉडल (भारतीय कलाकारों की आवाज़)। pip install TTS
"""
import json
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(os.path.expanduser("~"), ".cache", "sanatan-voices")
os.makedirs(CACHE, exist_ok=True)


def log(*a):
    print(*a, flush=True)


def write_wav(path, audio, sr):
    import numpy as np
    import soundfile as sf

    audio = np.asarray(audio)
    if audio.dtype == np.int16:
        audio = audio.astype(np.float32) / 32768.0
    sf.write(path, audio.astype(np.float32).squeeze(), sr)


# ------------------------------------------------------------------ Piper
PIPER_VOICES = {
    "male": os.environ.get("PIPER_MALE", "hi/hi_IN/pratham/medium/hi_IN-pratham-medium"),
    "female": os.environ.get("PIPER_FEMALE", "hi/hi_IN/priyamvada/medium/hi_IN-priyamvada-medium"),
}


def piper_voice(base):
    from piper import PiperVoice
    model_dir = os.environ.get("PIPER_MODEL_DIR")
    if model_dir:
        filename = os.path.join(model_dir, os.path.basename(base) + ".onnx")
        if os.path.isfile(filename):
            return PiperVoice.load(filename)
    from huggingface_hub import hf_hub_download

    onnx = hf_hub_download("rhasspy/piper-voices", base + ".onnx")
    hf_hub_download("rhasspy/piper-voices", base + ".onnx.json")
    return PiperVoice.load(onnx)


def piper_say(voice, text, out, slow=float(os.environ.get("PIPER_SLOW", "1.12"))):
    import wave

    with wave.open(out, "wb") as wf:
        if hasattr(voice, "synthesize_wav"):  # piper-tts 1.3+
            try:
                from piper import SynthesisConfig

                voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=slow))
            except Exception:
                voice.synthesize_wav(text, wf)
        else:  # piper-tts 1.2
            voice.synthesize(text, wf, length_scale=slow)


def run_piper(jobs):
    voices = {}
    for i, j in enumerate(jobs, 1):
        t = time.time()
        g = j.get("gender", "male")
        key = j.get("piper", PIPER_VOICES[g])
        if key not in voices:
            voices[key] = piper_voice(key)
        piper_say(voices[key], j["text"], j["out"], float(j.get("slow", os.environ.get("PIPER_SLOW", "1.12"))))
        log(f"[{i}/{len(jobs)}] {os.path.basename(j['out'])} ({time.time() - t:.0f}s)")


# ------------------------------------------------------------------ IndicF5
REF_SENTENCE = "नमस्कार, आज मैं आपको एक बहुत पुरानी और सुंदर कथा सुनाने जा रहा हूँ, ध्यान से सुनिए।"
REF_SENTENCE_F = "नमस्कार, आज मैं आपको एक बहुत पुरानी और सुंदर कथा सुनाने जा रही हूँ, ध्यान से सुनिए।"


def indicf5_ref(gender, reference=None):
    """अपनी आवाज़ public/voices/ में हो तो वही, वरना Edge से एक reference बनाओ।"""
    name = reference or ("kathavachak" if gender == "male" else "kathavachak_stri")
    wav = os.path.join(ROOT, "public", "voices", name + ".wav")
    txt = os.path.join(ROOT, "public", "voices", name + ".txt")
    if os.path.exists(wav) and os.path.exists(txt):
        return wav, open(txt, encoding="utf-8").read().strip()
    # Edge से reference (GitHub पर काम करता है)
    import asyncio

    import edge_tts

    sentence = REF_SENTENCE if gender == "male" else REF_SENTENCE_F
    voice = "hi-IN-MadhurNeural" if gender == "male" else "hi-IN-SwaraNeural"
    mp3 = os.path.join(CACHE, f"ref_{gender}.mp3")
    wav = os.path.join(CACHE, f"ref_{gender}.wav")
    if not os.path.exists(wav):
        asyncio.run(edge_tts.Communicate(sentence, voice, rate="-8%", pitch="-2Hz").save(mp3))
        import subprocess

        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", "24000", "-ac", "1", wav], check=True)
    log(f"IndicF5 reference: Edge {voice} (अपनी आवाज़ के लिए public/voices/{name}.wav + .txt डालें)")
    return wav, sentence


def run_indicf5(jobs):
    from transformers import AutoModel

    t = time.time()
    model = AutoModel.from_pretrained(os.environ.get("INDICF5_MODEL", "ai4bharat/IndicF5"), trust_remote_code=True)
    log(f"IndicF5 मॉडल लोड: {time.time() - t:.0f}s")
    refs = {}
    for i, j in enumerate(jobs, 1):
        t = time.time()
        g = j.get("gender", "male")
        key = (g, j.get("reference"))
        if key not in refs:
            refs[key] = indicf5_ref(*key)
        ref_wav, ref_text = refs[key]
        audio = model(j["text"], ref_audio_path=ref_wav, ref_text=ref_text)
        write_wav(j["out"], audio, 24000)
        log(f"[{i}/{len(jobs)}] {os.path.basename(j['out'])} ({time.time() - t:.0f}s)")


# ------------------------------------------------------------------ AI4Bharat Indic-TTS (FastPitch + HiFi-GAN)
INDICTTS_URL = os.environ.get(
    "INDICTTS_URL", "https://github.com/AI4Bharat/Indic-TTS/releases/download/v1-checkpoints-release/hi.zip"
)


def indictts_files():
    import glob
    import urllib.request
    import zipfile

    base = os.path.join(CACHE, "indictts")
    if not all(glob.glob(os.path.join(base, "**", component, "best_model.pth"), recursive=True)
               for component in ("fastpitch", "hifigan")):
        os.makedirs(base, exist_ok=True)
        z = os.path.join(base, "hi.zip")
        log("Indic-TTS हिंदी मॉडल डाउनलोड हो रहा है...")
        urllib.request.urlretrieve(INDICTTS_URL, z)
        if not os.getenv("INDICTTS_URL"):
            import hashlib
            with open(z, "rb") as stream:
                digest = hashlib.sha256()
                for chunk in iter(lambda: stream.read(1024*1024), b""):
                    digest.update(chunk)
            if digest.hexdigest() != "97837585b45ebe9454845fe98004a01f8311692016ec5b14bfbc046bda6b1203":
                raise ValueError("Unexpected Indic-TTS hi.zip content, check the upstream release")
        with zipfile.ZipFile(z) as archive:
            archive.extractall(base)
        os.remove(z)
    fp = glob.glob(os.path.join(base, "**", "fastpitch", "best_model.pth"), recursive=True)[0]
    hg = glob.glob(os.path.join(base, "**", "hifigan", "best_model.pth"), recursive=True)[0]
    fdir, hdir = os.path.dirname(fp), os.path.dirname(hg)
    # config के अंदर के रास्ते (speakers.pth वग़ैरह) असली जगह पर करो
    cfg_path = os.path.join(fdir, "config.json")
    cfg = json.load(open(cfg_path, encoding="utf-8"))
    changed = False
    for key in ("speakers_file",):
        for holder in (cfg, cfg.get("model_args", {})):
            if holder.get(key):
                real = os.path.join(fdir, os.path.basename(holder[key]))
                if os.path.exists(real) and holder[key] != real:
                    holder[key] = real
                    changed = True
    if changed:
        json.dump(cfg, open(cfg_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return fp, cfg_path, hg, os.path.join(hdir, "config.json")


def pick_indic_speaker(names, gender, explicit=None):
    """Same strict native-speaker selection as the reference 2D generator."""
    if gender not in ("male", "female"):
        raise ValueError("Indic-TTS gender must be male or female")
    if explicit is not None:
        if names and explicit not in names:
            raise ValueError(f"Unknown Indic-TTS speaker: {explicit}; available: {names}")
        return explicit
    want = os.environ.get("INDICTTS_MALE" if gender == "male" else "INDICTTS_FEMALE", gender)
    if not names or want in names:
        return want
    candidates = [n for n in names if gender in n.lower() and not (gender == "male" and "female" in n.lower())]
    if not candidates:
        raise RuntimeError(f"No {gender} native Indic-TTS speaker: {names}")
    return candidates[0]


def normalize_indic_text(text):
    import unicodedata
    return unicodedata.normalize("NFC", text).replace("॥", ".").replace("।", ".").strip()


def run_indictts(jobs):
    import torch
    import numpy as np
    from TTS.utils.synthesizer import Synthesizer
    from audio_pacing import process_wav

    torch.set_num_threads(max(1, min(4, int(os.environ.get("INDIC_THREADS", "2")))))
    fp, fcfg, hg, hcfg = indictts_files()
    t = time.time()
    syn = Synthesizer(tts_checkpoint=fp, tts_config_path=fcfg, vocoder_checkpoint=hg, vocoder_config=hcfg, use_cuda=False)
    log(f"Indic-TTS मॉडल लोड: {time.time() - t:.0f}s")
    manager = getattr(syn.tts_model, "speaker_manager", None)
    names = list(getattr(manager, "name_to_id", {}))
    log(f"Indic-TTS वक्ता: {names}")

    for i, j in enumerate(jobs, 1):
        t = time.time()
        speech_text = normalize_indic_text(j["text"])
        if not speech_text:
            raise ValueError("Empty speech text")
        speaker = pick_indic_speaker(names, j.get("gender", "male"), j.get("speaker"))
        with torch.inference_mode():
            wav = syn.tts(text=speech_text, speaker_name=speaker)
        samples = np.asarray(wav, dtype=np.float32)
        if not samples.size or not np.isfinite(samples).all() or np.max(np.abs(samples)) < 1e-5:
            raise RuntimeError("Indic-TTS produced invalid/silent samples")
        syn.save_wav(wav, j["out"])
        pacing = {"maxSentencePause": .23, "targetRmsDbfs": -20, "peakDbfs": -1, **j.get("pacing", {})}
        stats = process_wav(j["out"], pacing)
        stats["speaker"] = speaker
        with open(j["out"] + ".pacing.json", "w", encoding="utf-8") as report:
            json.dump(stats, report, ensure_ascii=False)
        log(f"[{i}/{len(jobs)}] {os.path.basename(j['out'])} ({time.time() - t:.0f}s) | Pacing: {json.dumps(stats, ensure_ascii=False)}")


def run_mithi(jobs):
    from hf_tts import run
    run(jobs)


ENGINES = {"mithi": run_mithi, "piper": run_piper, "indicf5": run_indicf5, "indictts": run_indictts}

if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ENGINES:
        print("उपयोग: local_tts_batch.py piper|indicf5|indictts|mithi jobs.json", file=sys.stderr)
        sys.exit(2)
    jobs = json.load(open(sys.argv[2], encoding="utf-8"))
    try:
        ENGINES[sys.argv[1]](jobs)
    except ImportError as e:
        print(f"NO_ENGINE: {sys.argv[1]} के पैकेज इंस्टॉल नहीं हैं — pipeline/requirements-{sys.argv[1]}.txt देखें ({e})", file=sys.stderr)
        sys.exit(3)
