#!/usr/bin/env python3
"""
सारी मुफ़्त आवाज़ों के 10-10 सेकंड के नमूने — एक ही लाइन, अलग-अलग आवाज़।
GitHub पर "Voice samples" workflow इसे चलाता है; PC पर भी:  python pipeline/voice_samples.py out/voice-samples

जो इंजन इंस्टॉल नहीं है या फ़ेल हो, वह छोड़ दिया जाता है और README.txt में कारण लिखा जाता है।
"""
import asyncio
import array
import os
import subprocess
import sys
import time
import traceback

OUT = sys.argv[1] if len(sys.argv) > 1 else "out/voice-samples"
ONLY = set((os.environ.get("ONLY") or "edge,parler,piper,indicf5,indictts").replace(" ", "").split(","))
os.makedirs(OUT, exist_ok=True)

TEXT = os.environ.get(
    "SAMPLE_TEXT",
    "बहुत समय पहले की बात है। हिमालय की गोद में एक छोटा सा आश्रम था, "
    "जहाँ एक तपस्वी ऋषि रहते थे। एक दिन उनके द्वार पर स्वयं भगवान विष्णु पधारे।",
)

report = []


def to_mp3(wav, name):
    mp3 = os.path.join(OUT, name + ".mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-b:a", "128k", mp3], check=True)
    os.remove(wav)
    return mp3


def ok(name, t0):
    path = os.path.join(OUT, name + ".mp3")
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-xerror", "-i", path, "-ac", "1",
                                   "-ar", "16000", "-f", "s16le", "-"])
    samples = array.array("h", raw)
    if len(samples) < 1600 or max(map(abs, samples)) < 32:
        raise ValueError("Empty, silent or truncated audio")
    report.append(f"✅ {name}  ({time.time() - t0:.0f} सेकंड में बना)")
    print(report[-1], flush=True)


def fail(name, e):
    for ext in (".mp3", ".wav"):
        path = os.path.join(OUT, name + ext)
        if os.path.isfile(path):
            os.remove(path)
    report.append(f"❌ {name} — {str(e).splitlines()[0][:300] if str(e) else type(e).__name__}")
    print(report[-1], flush=True)
    traceback.print_exc()


# ---------------- 1. Edge (Microsoft, ऑनलाइन, मुफ़्त) — तुलना के लिए ----------------
def edge():
    import edge_tts

    for voice, label, rate, pitch in [
        ("hi-IN-MadhurNeural", "01_edge_madhur_purush", "-8%", "-2Hz"),
        ("hi-IN-SwaraNeural", "02_edge_swara_stri", "-8%", "+0Hz"),
    ]:
        t0 = time.time()
        try:
            path = os.path.join(OUT, label + ".mp3")
            asyncio.run(edge_tts.Communicate(TEXT, voice, rate=rate, pitch=pitch).save(path))
            ok(label, t0)
        except Exception as e:
            fail(label, e)


# ---------------- 2. Indic Parler-TTS (लोकल) — अलग वक्ता और अंदाज़ ----------------
PARLER = [
    ("10_parler_rohit_kathavachak",
     "Rohit speaks in a deep, warm and expressive storytelling voice, like a kathavachak narrating a sacred story, at a slightly slow pace with natural pauses. The recording is very clear with no background noise."),
    ("11_parler_rohit_shant",
     "Rohit speaks in a calm, soft and devotional voice at a slow pace with long pauses. The recording is very clear with no background noise."),
    ("12_parler_aman_kathavachak",
     "Aman speaks in a deep, warm and expressive storytelling voice at a slightly slow pace with natural pauses. The recording is very clear with no background noise."),
    ("13_parler_aman_josh",
     "Aman speaks in an energetic, dramatic and expressive voice at a moderate pace. The recording is very clear with no background noise."),
    ("14_parler_divya_stri",
     "Divya speaks in a soft, warm and expressive storytelling voice at a moderate pace with natural pauses. The recording is very clear with no background noise."),
    ("15_parler_rani_stri",
     "Rani speaks in a warm, gentle and expressive voice at a slightly slow pace. The recording is very clear with no background noise."),
    ("16_parler_bina_naam_gambhir",
     "A male speaker with a deep, low-pitched voice delivers a serious, expressive narration at a slow pace. The recording is very clear with no background noise."),
]


def parler():
    import soundfile as sf
    import torch
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer

    t0 = time.time()
    model_id = os.environ.get("PARLER_MODEL", "ai4bharat/indic-parler-tts")
    model = ParlerTTSForConditionalGeneration.from_pretrained(model_id)
    tok = AutoTokenizer.from_pretrained(model_id)
    desc_tok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
    print(f"Parler मॉडल लोड: {time.time() - t0:.0f}s", flush=True)
    for label, desc in PARLER:
        t0 = time.time()
        try:
            torch.manual_seed(42)
            d = desc_tok(desc, return_tensors="pt")
            p = tok(TEXT, return_tensors="pt")
            with torch.no_grad():
                gen = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                                     prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
            wav = os.path.join(OUT, label + ".wav")
            sf.write(wav, gen.cpu().numpy().squeeze(), model.config.sampling_rate)
            to_mp3(wav, label)
            ok(label, t0)
        except Exception as e:
            fail(label, e)


# ---------------- 3–5. Piper, IndicF5, Indic-TTS (local_tts_batch.py से) ----------------
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def _batch(engine, items):
    import local_tts_batch as L

    for label, gender, extra_env in items:
        t0 = time.time()
        old = {k: os.environ.get(k) for k in extra_env}
        os.environ.update(extra_env)
        try:
            wav = os.path.join(OUT, label + ".wav")
            L.ENGINES[engine]([{"text": TEXT, "out": wav, "gender": gender}])
            to_mp3(wav, label)
            ok(label, t0)
        except Exception as e:
            fail(label, e)
        finally:
            for k, v in old.items():
                if v is None:
                    os.environ.pop(k, None)
                else:
                    os.environ[k] = v


def piper():
    import local_tts_batch as L

    L.PIPER_VOICES["male"] = "hi/hi_IN/pratham/medium/hi_IN-pratham-medium"
    _batch("piper", [("20_piper_pratham_purush", "male", {})])
    L.PIPER_VOICES["male"] = "hi/hi_IN/rohan/medium/hi_IN-rohan-medium"
    _batch("piper", [("21_piper_rohan_purush", "male", {})])
    _batch("piper", [("22_piper_priyamvada_stri", "female", {})])


def indicf5():
    _batch("indicf5", [("30_indicf5_madhur_jaisi_purush", "male", {}),
                       ("31_indicf5_swara_jaisi_stri", "female", {})])


def indictts():
    _batch("indictts", [("40_indictts_purush", "male", {}),
                        ("41_indictts_stri", "female", {})])


for name, fn in [("edge", edge), ("parler", parler), ("piper", piper), ("indicf5", indicf5), ("indictts", indictts)]:
    if name not in ONLY:
        continue
    print(f"\n===== {name} =====", flush=True)
    try:
        fn()
    except Exception as e:
        fail(f"{name} (पूरा इंजन)", e)

# कई बार (हर इंजन अलग venv में) चलने पर रिपोर्ट जोड़ते जाओ
rp = os.path.join(OUT, "README.txt")
first = not os.path.exists(rp)
with open(rp, "a", encoding="utf-8") as f:
    if first:
        f.write("सबमें एक ही लाइन:\n" + TEXT + "\n\n")
    f.write("\n".join(report) + "\n")
print("\n".join(report))

expected = {"edge": 2, "parler": len(PARLER), "piper": 3, "indicf5": 2, "indictts": 2}
if not ONLY or not ONLY.issubset(expected) or sum(x.startswith("✅") for x in report) != sum(expected.get(e, 0) for e in ONLY):
    sys.exit(1)
