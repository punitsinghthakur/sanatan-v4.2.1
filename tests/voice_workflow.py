"""Local smoke tests, no credentials, model downloads or network calls."""
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'pipeline'))
import check_access


class Workflow(unittest.TestCase):
    @patch.dict(os.environ, {'HF_TOKEN': ''})
    def test_missing_gated_access(self):
        for engine in ['parler','indicf5']:
            with self.assertRaisesRegex(SystemExit, "Missing HF_TOKEN"):
                check_access.check(engine)

    def test_open_models(self):
        for engine in ['edge','indictts','piper']:
            self.assertIsNone(check_access.check(engine))

    def test_invalid_engine(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = subprocess.run(['bash', str(ROOT/'pipeline/sample-run.sh')], cwd=tmp,
                                    env={**os.environ,'ENGINES':'unknown'}, capture_output=True)
            self.assertEqual(result.returncode, 2)

    def test_partial_failure(self):
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp)
            (work/'pipeline').mkdir()
            for name in ['sample-run.sh','check_access.py']:
                (work/'pipeline'/name).write_bytes((ROOT/'pipeline'/name).read_bytes())
            (work/'pipeline/install-voice.sh').write_text('exit 0')
            (work/'pipeline/voice_samples.py').write_text(
                "import pathlib,sys\n(pathlib.Path(sys.argv[1])/'kept.mp3').write_bytes(b'fixture')\n")
            result = subprocess.run(['bash','pipeline/sample-run.sh'],cwd=work,capture_output=True,
                                    env={**os.environ,'ENGINES':'parler,edge,indicf5','HF_TOKEN':'',
                                         'GITHUB_STEP_SUMMARY':str(work/'summary')})
            self.assertEqual(result.returncode, 1)
            self.assertTrue((work/'out/voice-samples/kept.mp3').exists())
            self.assertIn('edge complete',(work/'summary').read_text())
            self.assertIn('indicf5 access check failed',(work/'summary').read_text())

    def test_reject_silent_mp3(self):
        with tempfile.TemporaryDirectory() as tmp:
            work=Path(tmp)
            (work/'edge_tts.py').write_text("""
import subprocess
class Communicate:
    def __init__(self,*args,**kwargs): pass
    async def save(self,path):
        subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','anullsrc','-t','0.3',path],check=True)
""")
            result=subprocess.run([sys.executable,str(ROOT/'pipeline/voice_samples.py'),tmp],
                                  env={**os.environ,'ONLY':'edge','PYTHONPATH':tmp},capture_output=True)
            self.assertEqual(result.returncode,1)
            self.assertFalse(list(work.glob('*.mp3')))
            self.assertIn('silent',(work/'README.txt').read_text())


if __name__ == '__main__':
    unittest.main()
