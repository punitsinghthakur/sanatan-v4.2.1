#!/usr/bin/env python3
"""
Edge TTS (Python वाला, ज़्यादा भरोसेमंद) — आवाज़ + हर शब्द का समय।
make-video.mjs इसे अपने आप चलाता है।  ज़रूरत:  pip install edge-tts

उपयोग: python3 edge_tts_words.py --text "..." --voice hi-IN-MadhurNeural --rate -5% --pitch +0Hz --out a.mp3 --words a.words.json
"""
import argparse
import asyncio
import json
import sys

try:
    import edge_tts
except ImportError:
    print("NO_EDGE_TTS: pip install edge-tts", file=sys.stderr)
    sys.exit(3)


async def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--text", required=True)
    p.add_argument("--voice", default="hi-IN-MadhurNeural")
    p.add_argument("--rate", default="-8%")
    p.add_argument("--pitch", default="-2Hz")
    p.add_argument("--out", required=True)
    p.add_argument("--words", required=True)
    a = p.parse_args()

    kwargs = dict(rate=a.rate, pitch=a.pitch)
    try:
        com = edge_tts.Communicate(a.text, a.voice, boundary="WordBoundary", **kwargs)
    except TypeError:  # पुराने edge-tts में boundary नहीं था (वहाँ WordBoundary डिफ़ॉल्ट था)
        com = edge_tts.Communicate(a.text, a.voice, **kwargs)

    words = []
    got_audio = False
    with open(a.out, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
                got_audio = True
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7
                words.append({"text": chunk["text"], "start": start, "end": start + chunk["duration"] / 1e7})
    if not got_audio:
        print("NO_AUDIO", file=sys.stderr)
        sys.exit(4)
    with open(a.words, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False)


if __name__ == "__main__":
    asyncio.run(main())
