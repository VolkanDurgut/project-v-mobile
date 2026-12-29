import unittest
from types import SimpleNamespace
from tempfile import TemporaryDirectory
from contextlib import nullcontext
from pathlib import Path
from spin_transfer import FalTransfer, media
from spin_batch import MotionBatch
from spin_edit import ROOT


class Fake:
    offline_fixture = True
    class Queued: pass
    class InProgress: pass
    class Completed: pass
    def __init__(self):
        self.calls = []
        self.files = []
    def upload(self, data, mime):
        self.files.append((data,mime))
        return 'https://v3.fal.media/input/'+str(len(self.files))
    def submit(self, model, arguments):
        self.calls.append(arguments)
        return SimpleNamespace(request_id=str(len(self.calls)))
    def status(self, model, key):
        return self.Queued() if len(self.calls)==1 and not hasattr(self,'ready') else self.Completed()
    def result(self, model, key):
        return {'video':{'url':'https://v3.fal.media/'+key}}


class Transfer(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.sdk = Fake()
        self.batch = MotionBatch([dict(look=i+1, output=(96*i,96*i+96),trim=(12,108),
            image=b'\xff\xd8'+bytes([i]),video=b'0000ftyp'+bytes([i])) for i in range(2)])
        self.flow = FalTransfer(self.batch,self.folder)

    def stream(self,url,allow_redirects,timeout):
        self.assertFalse(allow_redirects)
        name = 'luxury.mp4' if url.endswith('/1') else 'weekly.mp4'
        data = (ROOT/'mobile/clips'/name).read_bytes()
        return nullcontext(SimpleNamespace(status_code=200,iter_content=lambda n:[data[:5],data[5:]]))

    def test_edit(self):
        self.assertFalse(self.flow.advance(self.sdk,self.stream))
        self.sdk.ready = True
        self.assertTrue(self.flow.advance(self.sdk,self.stream))
        self.assertTrue(self.flow.advance(self.sdk,self.stream))
        self.assertEqual(len(self.sdk.calls),2)
        self.assertEqual(len(self.sdk.files),4)
        self.assertTrue(self.flow.advance_to_edit(self.sdk,self.stream,self.folder/'final.mp4').exists())

    def test_retry_download_only(self):
        self.sdk.ready = True
        def broken(*args, **kwargs):
            return nullcontext(SimpleNamespace(status_code=200,iter_content=lambda n:[b'not video']))
        with self.assertRaises(ValueError):
            self.flow.advance(self.sdk,broken)
        self.assertFalse(list(self.folder.iterdir()))
        self.assertTrue(self.flow.advance(self.sdk,self.stream))
        self.assertEqual(len(self.sdk.calls),2)

    def test_stop(self):
        with self.assertRaises(PermissionError):
            self.flow.advance(object(),self.stream)
        for url in ['https://fal.media.example/x','https://user@fal.media/x','http://fal.media/x']:
            with self.assertRaises(ValueError):
                media(url)
        def lost(*args,**kwargs):
            raise TimeoutError()
        self.sdk.submit = lost
        with self.assertRaises(TimeoutError):
            self.flow.advance(self.sdk,self.stream)
        with self.assertRaises(RuntimeError):
            self.flow.advance(self.sdk,self.stream)

if __name__=='__main__':
    unittest.main()
