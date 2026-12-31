"""Only download the exact reviewed public snapshots and necessary files. No hosted inference."""
import json
from pathlib import Path

MODELS = json.loads(Path(__file__).with_name("hf-models.json").read_text(encoding="utf-8"))


def fetch(name):
    from huggingface_hub import snapshot_download
    model = MODELS[name]
    directory = Path(snapshot_download(repo_id=model["repo"], revision=model["revision"],
                                       allow_patterns=model["files"], token=False))
    for file in model["files"]:
        if not (directory / file).is_file():
            raise RuntimeError(f"Missing pinned model file: {file}")
    return directory
