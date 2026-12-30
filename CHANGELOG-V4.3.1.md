# V4.3.1 — Neutral branding + Sundarkand part 01

Base: V4.3.0 devotional character library plus the existing story branch. Main and horror-channel are not modified.

- Removed default channel name, handle and floating watermark in the active root renderer and legacy nested copy. Explicit custom branding remains configurable. New script prompt and template use neutral wording.
- Explicit scene duration is a minimum when speech requires more frames; this prevents narration from being cut short.
- Added the first roughly two-minute narrated Sundarkand cartoon explainer with ten scenes. It uses existing character/background IDs, no new media dependencies, no background music, and default Hindi Indic-TTS.
- Historical story inputs remain unchanged to preserve their source and avoid re-generating earlier videos. A stored old story with spoken old branding requires a separate edit before re-rendering.
- Render duration and output quality require the actual GitHub Actions run to be verified.
