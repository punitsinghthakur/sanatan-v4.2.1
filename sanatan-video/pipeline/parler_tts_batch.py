#!/usr/bin/env python3
"""
लोकल हिंदी कथावाचक आवाज़ — AI4Bharat Indic Parler-TTS (कंप्यूटर पर चलता है, कोई API नहीं)।
make-video.mjs इसे "--voice parler" पर अपने आप चलाता है: एक बार मॉडल लोड, फिर सारी लाइनें।

पहली बार:  pip install -r pipeline/requirements-parler.txt
मॉडल (~3.5 GB) पहली बार Hugging Face से अपने आप डाउनलोड होता है, फिर cache में रहता है।
GPU हो तो तेज़, सिर्फ़ CPU पर हर वाक्य में कुछ सेकंड से आधा मिनट तक लग सकता है।

आवाज़ का अंदाज़ (description) .env से बदलें:
  PARLER_MALE_DESC / PARLER_FEMALE_DESC
"""
import json
import os
import sys
import time

MODEL = os.environ.get("PARLER_MODEL", "ai4bharat/indic-parler-tts")
MALE = os.environ.get(
    "PARLER_MALE_DESC",
    "Rohit speaks in a deep, warm and expressive storytelling voice, like a kathavachak narrating a sacred story, "
    "at a slightly slow and steady pace with natural pauses. The recording is very clear with no background noise.",
)
FEMALE = os.environ.get(
    "PARLER_FEMALE_DESC",
    "Divya speaks in a soft, warm and expressive storytelling voice at a moderate pace with natural pauses. "
    "The recording is very clear with no background noise.",
)


def main() -> None:
    if len(sys.argv) < 2:
        print("उपयोग: parler_tts_batch.py jobs.json", file=sys.stderr)
        sys.exit(2)
    jobs = json.load(open(sys.argv[1], encoding="utf-8"))
    try:
        import soundfile as sf
        import torch
        from parler_tts import ParlerTTSForConditionalGeneration
        from transformers import AutoTokenizer
    except ImportError as e:
        print(f"NO_PARLER: pip install -r pipeline/requirements-parler.txt ({e})", file=sys.stderr)
        sys.exit(3)

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    t0 = time.time()
    model = ParlerTTSForConditionalGeneration.from_pretrained(MODEL).to(device)
    tok = AutoTokenizer.from_pretrained(MODEL)
    desc_tok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
    print(f"model loaded on {device} in {time.time() - t0:.0f}s", flush=True)

    for i, job in enumerate(jobs, 1):
        t1 = time.time()
        desc = job.get("description") or (FEMALE if job.get("gender") == "female" else MALE)
        d = desc_tok(desc, return_tensors="pt").to(device)
        p = tok(job["text"], return_tensors="pt").to(device)
        with torch.no_grad():
            gen = model.generate(
                input_ids=d.input_ids,
                attention_mask=d.attention_mask,
                prompt_input_ids=p.input_ids,
                prompt_attention_mask=p.attention_mask,
            )
        audio = gen.cpu().numpy().squeeze()
        sf.write(job["out"], audio, model.config.sampling_rate)
        print(f"[{i}/{len(jobs)}] {os.path.basename(job['out'])} ({time.time() - t1:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
