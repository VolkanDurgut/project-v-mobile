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

    def test_restart(self):
        from spin_http import Journal, FalHTTP
        from copy import deepcopy
        with self.assertRaises(PermissionError):
            FalHTTP('fixture')
        def resume(batch):
            return FalTransfer(batch,self.folder,Journal(self.folder/'state.db',batch))
        flow = resume(self.batch)
        self.assertFalse(flow.advance(self.sdk,self.stream))
        restored = deepcopy(self.batch)
        restored.requests = [('new'+k,body) for k,body in restored.requests]
        self.sdk.ready = True
        self.assertTrue(resume(restored).advance(self.sdk,self.stream))
        self.assertEqual(len(self.sdk.calls),2)
        self.assertEqual(len(self.sdk.files),4)

    def test_changed_batch_no_upload(self):
        from spin_http import Journal
        db = self.folder/'state.db'
        Journal(db,self.batch).claim(0)
        self.batch.media[self.batch.requests[0][1]['image_url']] = b'changed'
        flow = FalTransfer(self.batch,self.folder,Journal(db,self.batch))
        with self.assertRaises(PermissionError):
            flow.advance(self.sdk,self.stream)
        self.assertEqual(self.sdk.files,[])

    def test_unknown_restart(self):
        from spin_http import Journal
        db = self.folder/'state.db'
        Journal(db,self.batch).claim(0)
        with self.assertRaises(RuntimeError):
            FalTransfer(self.batch,self.folder,Journal(db,self.batch)).advance(self.sdk,self.stream)
        self.assertEqual(self.sdk.files,[])

    def test_http_pipeline(self):
        from unittest.mock import patch, Mock
        from spin_http import studio_transfer
        posts = []
        def http(method,url,**opts):
            self.assertFalse(opts['allow_redirects'])
            if method in ('POST','GET') and 'fal.media/' not in url:
                self.assertEqual(opts['headers']['Authorization'],'Key test')
            else:
                self.assertNotIn('Authorization',opts.get('headers',{}))
            if url.endswith('initiate'):
                data = dict(upload_url='https://uploads.fal.media/put',file_url='https://v3.fal.media/item')
            elif method=='PUT':
                data = {}
            elif method=='POST':
                posts.append(url)
                data = dict(request_id=str(len(posts)))
            elif url.endswith('/status'):
                data = dict(status='COMPLETED')
            elif 'queue.fal.run' in url:
                data = dict(video=dict(url='https://v3.fal.media/'+url[-1]))
            else:
                return self.stream(url,False,30)
            return nullcontext(Mock(status_code=200,json=lambda:data))
        with patch('spin_http.LIVE_MILLI_USD',700), patch('requests.request',http), patch.object(Path,'home',return_value=self.folder):
            result = studio_transfer(self.batch,self.folder/'joined.mp4','test')
            self.assertTrue(result.exists())
            self.assertEqual(len(posts),2)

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
