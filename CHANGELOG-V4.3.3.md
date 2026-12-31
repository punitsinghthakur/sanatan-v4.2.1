# V4.3.3 — Local Hugging Face models (experimental)
- Base: V4.3.2 native Hindi pacing, existing Sundarkand videos and channel configuration unchanged.
- Added opt-in `--voice mithi` / Actions `mithi` selection. Same pacing, loudness, native word timing cache, strict speaker selection and voice QA. Indic-TTS remains default.
- Public Hugging Face downloads only, CPU inference; pinned revisions and small file allowlists. No hosted Inference API / paid endpoint / required HF token. The initial download and CPU dependencies need network and disk; runtime model size is not total installed size.
- Mithi Tiny: 9.9 MB model weights, Satvik and Charvi voices, Hindi. Experimental; provider notes flat emotion / some pronunciation errors. Listen to comparison before using for series.
- TinyASR: optional separate speech-to-text audit, Hindi pack 30.4 MiB plus Silero VAD. Provides transcript, word timestamps, approximate WER. Does not generate voices or change subtitles. Linux native build (Rust, C, FFmpeg); pinned runtime. Review ASR errors manually, especially Sanskrit names.
- CI workflow compares two male/female recordings from both engines; publishes WAVs, pacing and ASR QA artifacts. No fallback disguises failed benchmark.
- Usage: `bash pipeline/install-voice.sh python3 mithi`, `node pipeline/make-video.mjs examples/hf-voice-check.json --voice mithi --voice-only --out out/mithi.mp4`; optional `bash pipeline/install-tinyasr.sh`, then `python3 pipeline/tinyasr_qa.py out/tinyasr-audit public/generated/hf-voice-check/mithi out/mithi.asr-qa.json`.
- Sources: https://huggingface.co/Oomni/mithi-tiny and https://huggingface.co/TelegramMessenger/TinyASR.
