"""Native Hindi narration post-processing.

Pause compaction adapted from the user's indian-2d-cartoon-story-generator
feature/v0.6.12-multi-actor-interaction, cartoon/story/pacing.py.
Only generated Indic-TTS and Mithi WAVs are modified; user recordings are not processed.
"""
import math
import wave
from pathlib import Path

import numpy as np

RATE = 22050
FRAME_SECONDS = .01
EDGE_PAD = .045


def _blocks(data, rate):
    block = max(1, round(rate * FRAME_SECONDS))
    padded = np.pad(data, (0, (-len(data)) % block))
    rms = np.sqrt(np.mean(padded.reshape(-1, block) ** 2, axis=1))
    return block, rms


def _runs(mask):
    edges = np.flatnonzero(np.diff(np.r_[False, mask, False]))
    return [(int(a), int(b)) for a, b in zip(edges[::2], edges[1::2])]


def _db(value):
    return round(20 * math.log10(max(float(value), 1e-10)), 2)


def compact_silences(samples, rate=RATE, max_pause=.23, edge_pad=EDGE_PAD):
    """Only remove quiet 10 ms blocks; retain material on both sides of a pause."""
    if not .08 <= max_pause <= 1:
        raise ValueError("maxSentencePause must be 0.08–1.0 seconds")
    data = np.asarray(samples, dtype=np.float32)
    if data.ndim != 1 or not len(data) or not np.isfinite(data).all():
        raise ValueError("Expected finite, nonempty mono speech")
    block, rms = _blocks(data, rate)
    threshold = max(.00065, float(np.max(rms)) * .016)
    voiced = np.flatnonzero(rms > threshold)
    if not len(voiced):
        raise ValueError("Silent speech")
    pad = round(edge_pad * rate)
    left = max(0, int(voiced[0]) * block - pad)
    right = min(len(data), (int(voiced[-1]) + 1) * block + pad)
    cap = max(1, round(max_pause * rate))
    parts, prev, removed, longest_before, longest_after = [], left, 0, 0, 0
    for a, b in _runs(rms <= threshold):
        a, b = max(left, a * block), min(right, b * block)
        if a >= b or a <= left or b >= right:
            continue
        longest_before = max(longest_before, b - a)
        longest_after = max(longest_after, min(b - a, cap))
        if b - a > cap:
            half = cap // 2
            parts.append(data[prev:a + half])
            prev = b - (cap - half)
            removed += b - a - cap
    parts.append(data[prev:right])
    result = np.concatenate(parts)
    return result, {
        "raw_seconds": round(len(data) / rate, 4),
        "trimmed_seconds": round(len(result) / rate, 4),
        "removed_seconds": round((len(data) - len(result)) / rate, 4),
        "internal_pause_removed_seconds": round(removed / rate, 4),
        "max_detected_pause_before_seconds": round(longest_before / rate, 4),
        "max_retained_pause_seconds": round(longest_after / rate, 4),
        "edge_removed_seconds": round((left + len(data) - right) / rate, 4),
    }


def level_voice(samples, rate, target_rms_dbfs=-20, peak_dbfs=-1):
    """Bounded gain, not aggressive compression: preserve natural vocal inflection."""
    if not -30 <= target_rms_dbfs <= -12 or not -6 <= peak_dbfs <= -.5:
        raise ValueError("Invalid voice level settings")
    data = np.asarray(samples, dtype=np.float32)
    _, rms = _blocks(data, rate)
    active = rms[rms > max(.00065, float(rms.max()) * .016)]
    if not len(active):
        raise ValueError("Silent speech")
    before = float(np.sqrt(np.mean(active ** 2)))
    peak = float(np.max(np.abs(data)))
    desired = 10 ** (target_rms_dbfs / 20)
    ceiling = 10 ** (peak_dbfs / 20)
    gain = min(max(desired / before, .5), 2., ceiling / max(peak, 1e-10))
    result = data * gain
    return result, {
        "active_rms_before_dbfs": _db(before),
        "active_rms_after_dbfs": _db(before * gain),
        "gain_db": _db(gain),
        "peak_after_dbfs": _db(float(np.max(np.abs(result)))),
        "clipped_samples": int(np.sum(np.abs(result) >= 1)),
    }


def process_wav(path, pacing):
    """Convert the generated PCM WAV to the reference's 22.05 kHz mono output."""
    path = Path(path)
    with wave.open(str(path), "rb") as source:
        if source.getsampwidth() != 2:
            raise ValueError("Expected 16-bit PCM Indic-TTS WAV")
        src_rate = source.getframerate()
        channels = source.getnchannels()
        raw = source.readframes(source.getnframes())
    data = np.frombuffer(raw, dtype="<i2").astype(np.float32).reshape(-1, channels).mean(axis=1) / 32768
    if src_rate != RATE:
        from scipy.signal import resample_poly
        divisor = math.gcd(src_rate, RATE)
        data = resample_poly(data, RATE // divisor, src_rate // divisor).astype(np.float32)
    data, stats = compact_silences(data, RATE, float(pacing["maxSentencePause"]))
    data, level = level_voice(data, RATE, float(pacing["targetRmsDbfs"]), float(pacing["peakDbfs"]))
    # PCM ceiling is set before conversion; no limiter distortion or word cuts.
    with wave.open(str(path), "wb") as dest:
        dest.setnchannels(1)
        dest.setsampwidth(2)
        dest.setframerate(RATE)
        dest.writeframes(np.rint(data * 32767).astype("<i2").tobytes())
    return {**stats, **level, "sample_rate": RATE, "channels": 1,
            "max_sentence_pause_seconds": float(pacing["maxSentencePause"])}
