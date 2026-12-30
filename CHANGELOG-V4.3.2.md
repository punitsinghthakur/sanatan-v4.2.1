# V4.3.2 — natural Hindi narration and voice pacing

Base: `story/gauraiya-ki-chitthi`, V4.3.1 (unchanged).
Reference: user's `indian-2d-cartoon-story-generator`, `feature/v0.6.12-multi-actor-interaction` (5c9223a), channel.config.json, cartoon/story/pacing.py, cartoon/voice/voice.py, cartoon/scene/render.py.

- Native Indic-TTS male/female speaker selection, NFC Hindi normalization, CPU inference settings and validation from the reference.
- Generated Indic-TTS tracks: 22.05 kHz mono PCM, RMS-based 10 ms pause compaction; retain up to 0.23 s internal quiet pauses and 0.045 s edge padding. Bounded gain to improve consistency; peak ceiling -1 dBFS. Do not process user-supplied recordings.
- `settings.pacing` merges channel defaults with story overrides: auto timing, 0.24 s dialogue gap, 0.19 s scene lead/tail. Auto timing uses actual speech duration, not arbitrary storyboard hold; use `timing: "fixed"` for authored holds.
- Cache invalidated when audio processing changes. Recompute word timings and lip envelopes from the final audio. Retain explicit voice choice and branding-off defaults.
- Revise Part 01 with a fuller explanation to approach two minutes without long artificial silence. Actual duration depends on natural speech; it is not fixed by padding. Old Part 01 release is retained.
- Voice QA report includes raw/trimmed duration, removed pauses, level and peak, output duration. Real narration/visual QA remains subject to listening and render verification.
