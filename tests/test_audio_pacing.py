import json
import math
import tempfile
import unittest
import wave
from pathlib import Path
import numpy as np
from pipeline.audio_pacing import RATE, compact_silences, level_voice, process_wav


class AudioPacingTests(unittest.TestCase):
    def speech(self, seconds=.5, amplitude=.25):
        return (amplitude * np.sin(2 * np.pi * 220 * np.arange(round(RATE * seconds)) / RATE)).astype(np.float32)

    def test_internal_and_edge_silence_compaction(self):
        syllable = self.speech()
        raw = np.concatenate([np.zeros(RATE), syllable, np.zeros(RATE * 2), syllable, np.zeros(RATE)])
        trimmed, stats = compact_silences(raw)
        self.assertGreater(stats["removed_seconds"], 3.5)
        self.assertLessEqual(stats["max_retained_pause_seconds"], .2301)
        self.assertGreater(stats["max_detected_pause_before_seconds"], 1.9)
        self.assertGreaterEqual(np.count_nonzero(np.abs(trimmed) > .1), 2 * np.count_nonzero(np.abs(syllable) > .1))
        self.assertLess(stats["trimmed_seconds"], 1.4)

    def test_short_natural_pause_and_tail_preserved(self):
        data = np.concatenate([self.speech(), np.zeros(round(.12 * RATE)), self.speech()])
        out, stats = compact_silences(data)
        self.assertAlmostEqual(len(out) / RATE, len(data) / RATE, places=2)
        self.assertEqual(stats["internal_pause_removed_seconds"], 0)

    def test_level_preserves_peak_without_clipping(self):
        out, stats = level_voice(self.speech(amplitude=.95), RATE)
        self.assertLessEqual(np.max(np.abs(out)), 10 ** (-1 / 20) + 1e-6)
        self.assertEqual(stats["clipped_samples"], 0)
        self.assertTrue(np.isfinite(out).all())

    def test_silent_rejected(self):
        with self.assertRaises(ValueError):
            compact_silences(np.zeros(RATE))

    def test_pcm_processing_roundtrip(self):
        with tempfile.TemporaryDirectory() as td:
            f = Path(td) / "speech.wav"
            raw = np.concatenate([np.zeros(RATE), self.speech(), np.zeros(RATE), self.speech()])
            with wave.open(str(f), "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
                w.writeframes(np.rint(raw * 32767).astype("<i2").tobytes())
            stats = process_wav(f, {"maxSentencePause":.23,"targetRmsDbfs":-20,"peakDbfs":-1})
            with wave.open(str(f)) as w:
                self.assertEqual(w.getframerate(), RATE)
                self.assertEqual(w.getnchannels(), 1)
                self.assertAlmostEqual(w.getnframes() / RATE, stats["trimmed_seconds"], places=3)
            self.assertEqual(stats["clipped_samples"], 0)
            self.assertGreater(stats["removed_seconds"], 1)


if __name__ == "__main__":
    unittest.main()
