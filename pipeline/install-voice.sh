#!/usr/bin/env bash
# Run from project root with the target venv's Python.
set -euo pipefail
py=$1
engine=$2
case "$engine" in
  edge) "$py" -m pip install edge-tts; exit 0 ;;
  piper) "$py" -m pip install -r pipeline/requirements-piper.txt; exit 0 ;;
  parler|indicf5|indictts|mithi) ;;
  *) echo 'Unknown engine' >&2; exit 2 ;;
esac
"$py" -m pip install --index-url https://download.pytorch.org/whl/cpu torch==2.6.0 torchaudio==2.6.0
"$py" -m pip install -r "pipeline/requirements-$engine.txt"
if [[ "$engine" == mithi ]]; then
  "$py" -m spacy download en_core_web_sm
fi
"$py" -m pip check
"$py" - "$engine" <<'PY'
import sys, torch, torchaudio
print('CPU speech libraries', torch.__version__, torchaudio.__version__)
if torch.__version__ != torchaudio.__version__ or not callable(getattr(torch.jit, 'script', None)):
    raise RuntimeError('Incompatible Torch / TorchAudio')
if sys.argv[1] == 'parler':
    from parler_tts import ParlerTTSForConditionalGeneration
elif sys.argv[1] == 'indictts':
    from TTS.utils.synthesizer import Synthesizer
elif sys.argv[1] == 'mithi':
    import transformers, safetensors, misaki, espeakng_loader, soundfile
elif sys.argv[1] == 'indicf5':
    from f5_tts.model import DiT
    from f5_tts.infer.utils_infer import infer_process
PY
