import json
import tempfile
import unittest
from pathlib import Path
from PIL import Image, ImageDraw
from pipeline import ai_backgrounds as bg

class PortraitDraftTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.root=Path(self.tmp.name)
        self.r={"id":"bg_test_ocean","description":"Test background","prompt":"Empty original landscape","seed":42}
        self.requests=self.root/"req";self.requests.mkdir()
        self.req=self.requests/"bg_test_ocean.json";bg.write_json(self.req,self.r)
    def tearDown(self): self.tmp.cleanup()
    def fixture(self,r):
        im=Image.new("RGB",bg.RAW,"#0077ff")
        ImageDraw.Draw(im).rectangle((0,500,448,768),fill="#ffcc55")
        return im
    def test_dimensions_cache_integrity_and_exact_reuse(self):
        d=bg.generate_one(self.r,self.fixture,self.root/"cache")
        m=bg.verify(d,self.r)
        self.assertEqual(m["size"],[432,768])
        self.assertFalse(m["production_approved"])
        self.assertEqual(d,bg.generate_one(self.r,lambda r:self.fail("unexpected inference"),self.root/"cache"))
        (d/"background.png").write_bytes(b"broken")
        with self.assertRaises(Exception): bg.verify(d,self.r)
    def test_approval_only_exact_draft_and_no_overwrite(self):
        d=bg.generate_one(self.r,self.fixture,self.root/"cache")
        m=bg.verify(d,self.r)
        a={"id":self.r["id"],"run_id":123,"artifact":"portrait-background-drafts-123-1",
           "fingerprint":m["fingerprint"],"sha256":m["sha256"],"review":"Explicit visual check passed for test fixture"}
        artifact=self.root/"artifact";artifact.mkdir()
        import shutil
        shutil.copytree(d,artifact/self.r["id"])
        art=self.root/"art"
        with self.assertRaises(ValueError): bg.import_approved({**a,"sha256":"0"*64},artifact,self.requests,art)
        bg.import_approved(a,artifact,self.requests,art)
        self.assertEqual(bg.digest((art/(self.r["id"]+".png")).read_bytes()),a["sha256"])
        bg.import_approved(a,artifact,self.requests,art)
        (art/(self.r["id"]+".png")).write_bytes(b"changed")
        with self.assertRaises(ValueError): bg.import_approved(a,artifact,self.requests,art)
    def test_request_and_approval_validation(self):
        self.assertEqual(bg.read_request(self.req),self.r)
        bg.write_json(self.req,{**self.r,"seed":-1})
        with self.assertRaises(ValueError): bg.read_request(self.req)
        bg.write_json(self.req,{"id":self.r["id"],"run_id":1,"artifact":"../escape","fingerprint":"0"*64,"sha256":"1"*64,"review":"Invalid artifact name"})
        with self.assertRaises(ValueError): bg.read_approval(self.req)

if __name__=="__main__": unittest.main()
