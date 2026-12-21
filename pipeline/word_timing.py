"""Local PCM timing. Keep original Hindi script even if ASR disagrees."""
import os
import array
import json
import sys
import unicodedata
import wave


def energy_times(filename, tokens):
    with wave.open(filename, "rb") as audio:
        if audio.getsampwidth() != 2:
            raise ValueError("Expected 16-bit PCM WAV")
        rate = audio.getframerate()
        step = max(1, rate // 100)
        duration = audio.getnframes() / rate
        peaks = []
        while data := audio.readframes(step):
            samples = array.array("h", data)
            if sys.byteorder == "big":
                samples.byteswap()
            peaks.append(max(map(abs, samples)))
    if not peaks or max(peaks) < 2:
        raise ValueError("Silent WAV")
    threshold = max(peaks) * .035
    speech = [i for i, peak in enumerate(peaks) if peak >= threshold]
    weights = [max(1, sum(unicodedata.category(c)[0] in "LN" for c in t)) ** .7 for t in tokens]
    total = sum(weights)
    ends, count = [], 0
    for weight in weights:
        count += weight
        ends.append(round(len(speech) * count / total))
    if len(speech) < len(tokens) or ends[0] == 0 or any(a >= b for a, b in zip(ends, ends[1:])):
        return [{"text": t, "start": duration*i/len(tokens), "end": duration*(i+1)/len(tokens)}
                for i, t in enumerate(tokens)]
    return [{"text": t, "start": speech[a]*step/rate, "end": min(duration, (speech[b-1]+1)*step/rate)}
            for t, a, b in zip(tokens, [0]+ends, ends)]


def timing(job, model):
    tokens = job["text"].split()
    estimated = energy_times(job["out"], tokens)
    if model:
        import numpy as np
        # Pass mono PCM directly so timing does not depend on PyAV's container API.
        with wave.open(job["out"], "rb") as f:
            rate = f.getframerate()
            pcm = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2")
            pcm = pcm.reshape(-1, f.getnchannels()).mean(axis=1) / 32768
        audio = np.interp(np.arange(0, len(pcm), rate/16000), np.arange(len(pcm)), pcm).astype("float32")
        from faster_whisper.tokenizer import Tokenizer
        from faster_whisper.audio import pad_or_trim
        tokenizer = Tokenizer(model.hf_tokenizer, True, task="transcribe", language="hi")
        groups = [tokenizer.encode(" " + t) for t in tokens]
        ids = [x for group in groups for x in group]
        # Align the script tokens directly. Never substitute a decoded transcript.
        if len(audio) <= 480000 and len(ids) <= 440:
            features = model.feature_extractor(audio)
            states = model.encode(pad_or_trim(features))
            alignment = model.model.align(states, tokenizer.sot_sequence, [ids],
                                          max(1, features.shape[1]-1))[0]
            first = {}
            for idx, frame in alignment.alignments:
                first.setdefault(idx, frame / model.tokens_per_second)
            boundaries = [first.get(int(i)) for i in np.cumsum([0]+list(map(len, groups)))]
            if all(x is not None for x in boundaries):
                boundaries[0] = max(boundaries[0], estimated[0]["start"])
                boundaries[-1] = min(len(audio)/16000, max(boundaries[-1], estimated[-1]["end"]))
                if all(b-a >= .019 for a,b in zip(boundaries,boundaries[1:])):
                    return {"source":"whisper", "words":[{"text":t,"start":a,"end":b}
                            for t,a,b in zip(tokens,boundaries,boundaries[1:])]}
        print("Alignment unavailable for this line, using energy estimate", flush=True)
    return {"source": "energy-estimate", "words": estimated}


if __name__ == "__main__":
    mode, output, jobs = sys.argv[1:]
    model = None
    if mode == "whisper":
        from faster_whisper import WhisperModel
        model = WhisperModel(os.environ.get("WHISPER_MODEL", "base"), device="cpu", compute_type="int8", cpu_threads=2)
    with open(jobs, encoding="utf-8") as f:
        results = [timing(job, model) for job in json.load(f)]
    with open(output, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False)
