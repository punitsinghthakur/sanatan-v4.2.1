"""हॉरर चैनल की placeholder ध्वनियाँ और film-grain बनाता है (असली रिकॉर्डिंग नहीं)।

चलाना (प्रोजेक्ट फ़ोल्डर से):  python channels/horror/make_audio.py
ज़रूरत: numpy, और npm install हो चुका हो (mp3 के लिए Remotion वाला ffmpeg)।
पहले से मौजूद फ़ाइल नहीं बदलता, ताकि आपकी असली रिकॉर्डिंग न मिटे। बदलने के लिए --force
"""
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SR = 44100
rng = np.random.default_rng(13)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def noise(sec, lo, hi):
    """lo-hi Hz के बीच का शोर"""
    n = int(SR * sec)
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec *= np.exp(-((np.log(np.maximum(f, 1)) - np.log((lo * hi) ** 0.5)) / (np.log(hi / lo) / 2)) ** 2)
    x = np.fft.irfft(spec, n)
    return x / np.abs(x).max()


def sweep(freq):
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)


def fade(x, a, b):
    k = np.ones(len(x))
    na, nb = int(a * SR), int(b * SR)
    k[:na] = np.linspace(0, 1, na)
    k[-nb:] *= np.linspace(1, 0, nb)
    return x * k


def drone():
    # लंबाई में हर आवृत्ति पूरे चक्कर लगाए, ताकि loop में खटका न आए
    sec = 24
    x = t(sec)
    out = np.zeros(len(x))
    for f, a in [(41, 0.8), (41.25, 0.7), (61.5, 0.45), (87, 0.3), (123, 0.16), (130.5, 0.14), (246.25, 0.05)]:
        out += a * np.sin(2 * np.pi * f * x) * (0.7 + 0.3 * np.sin(2 * np.pi * (1 + int(f) % 4) * x / sec + f))
    out += 0.5 * noise(sec, 120, 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 2 * x / sec))
    return out


def heartbeat():
    out = np.zeros(int(SR * 3.2))
    for beat in range(4):
        for off, a in [(0, 1), (0.22, 0.7)]:
            x = t(0.22)
            s = sweep(70 - 120 * x) * np.exp(-x * 20) * a
            i = int((beat * 0.8 + off) * SR)
            out[i:i + len(s)] += s[:len(out) - i]
    return out


def door_creak():
    x = t(1.8)
    f = 260 + 130 * np.sin(2 * np.pi * 0.6 * x) + 40 * np.sin(2 * np.pi * 7 * x)
    phase = np.cumsum(f) / SR
    grain = 0.35 + 0.65 * (np.sin(2 * np.pi * np.cumsum(24 + 18 * x) / SR) > 0)
    return fade((2 * (phase % 1) - 1) * grain * 0.6 + 0.2 * noise(1.8, 800, 3000), 0.1, 0.4)


def wind_howl():
    x = t(4)
    f = 420 + 160 * np.sin(2 * np.pi * 0.35 * x) + 60 * np.sin(2 * np.pi * 0.9 * x)
    return fade(noise(4, 200, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * x)) + 0.22 * sweep(f), 0.8, 1.2)


def thunder():
    x = t(3.5)
    crack = noise(3.5, 500, 5000) * np.exp(-x * 9)
    roll = noise(3.5, 35, 160) * np.exp(-x * 1.1) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * x))
    return fade(crack * 0.7 + roll * 1.3, 0.005, 0.8)


def whisper():
    x = t(1.8)
    syll = np.clip(np.sin(2 * np.pi * 3.4 * x) + 0.4 * np.sin(2 * np.pi * 5.3 * x), 0, 1)
    return fade(noise(1.8, 1800, 6000) * syll + 0.3 * noise(1.8, 600, 1500) * syll, 0.15, 0.4)


def glitch_noise():
    x = t(0.5)
    gate = rng.random(25).repeat(len(x) // 25 + 1)[:len(x)] > 0.35
    return fade((np.sign(np.sin(2 * np.pi * 180 * x)) * 0.4 + noise(0.5, 1500, 9000)) * gate, 0.005, 0.05)


def jump_scare_hit():
    x = t(1.6)
    scream = sum(sweep(f * (1 + 0.12 * np.exp(-x * 5) + 0.015 * np.sin(2 * np.pi * 9 * x))) for f in (740, 785, 1110, 1174, 1568))
    boom = sweep(38 + 70 * np.exp(-x * 12)) * np.exp(-x * 2.6)
    return fade(0.22 * scream * np.exp(-x * 2.8) + 1.2 * boom + 0.8 * noise(1.6, 700, 7000) * np.exp(-x * 7), 0.002, 0.4)


SOUNDS = {
    'audio/bgm/horror_drone.mp3': (drone, 0.7),
    'audio/sfx/heartbeat.mp3': (heartbeat, 0.9),
    'audio/sfx/door_creak.mp3': (door_creak, 0.6),
    'audio/sfx/wind_howl.mp3': (wind_howl, 0.6),
    'audio/sfx/thunder.mp3': (thunder, 0.85),
    'audio/sfx/whisper.mp3': (whisper, 0.45),
    'audio/sfx/glitch_noise.mp3': (glitch_noise, 0.4),
    'audio/sfx/jump_scare_hit.mp3': (jump_scare_hit, 0.9),
}


def encode(job):
    wav, out = job
    npx = shutil.which('npx')
    if not npx:
        raise SystemExit('npx नहीं मिला: Node.js इंस्टॉल करें')
    r = subprocess.run([npx, 'remotion', 'ffmpeg', '-y', '-i', str(wav), '-b:a', '128k', str(out)], cwd=ROOT, capture_output=True)
    if r.returncode or not out.exists():
        raise SystemExit(f'{out.name} नहीं बनी: {r.stderr.decode(errors="replace")[-400:]}')


def grain_png(out, n=256):
    # काले/सफ़ेद बिंदु, हल्की पारदर्शिता के साथ (grey + alpha)
    white = rng.random((n, n)) > 0.5
    alpha = rng.integers(0, 30, (n, n)) * np.where(white, 0.6, 1.8)
    g = np.stack([white * 255, alpha], axis=-1).astype(np.uint8)
    raw = b''.join(b'\0' + row.tobytes() for row in g)
    chunk = lambda k, d: struct.pack('>I', len(d)) + k + d + struct.pack('>I', zlib.crc32(k + d))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 4, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    force = '--force' in sys.argv
    pub = ROOT / 'public'
    grain = pub / 'textures' / 'grain.png'
    if force or not grain.exists():
        grain_png(grain)
    with tempfile.TemporaryDirectory() as tmp:
        jobs = []
        for rel, (make, peak) in SOUNDS.items():
            out = pub / rel
            if out.exists() and not force:
                print('पहले से है:', rel)
                continue
            x = make()
            x = (x / np.abs(x).max() * peak * 32767).astype('<i2')
            wav = Path(tmp) / (out.stem + '.wav')
            with wave.open(str(wav), 'wb') as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(SR)
                w.writeframes(x.tobytes())
            jobs.append((wav, out))
        with ThreadPoolExecutor(3) as ex:
            list(ex.map(encode, jobs))
        for _, out in jobs:
            print('बनी:', out.relative_to(ROOT))


if __name__ == '__main__':
    main()
