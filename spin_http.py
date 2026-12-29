"""fal HTTP transport. Production requires a separately authorized budget."""
from types import SimpleNamespace
import hashlib
import sqlite3
from contextlib import closing
from spin_transfer import media

LIVE_MILLI_USD = 0
MODEL = 'fal-ai/kling-video/v2.6/standard/motion-control'


class FalHTTP:
    class Queued: pass
    class InProgress: pass
    class Completed: pass

    def __init__(self, key):
        if LIVE_MILLI_USD != 700 or not key:
            raise PermissionError('Canlı limit 0.')
        import requests
        self.request = requests.request
        self.auth = {'Authorization':'Key '+key}

    def _json(self, method, url, data=None):
        with self.request(method, url, headers=self.auth, json=data, timeout=45,
                          allow_redirects=False) as reply:
            if not 200 <= reply.status_code < 300:
                raise RuntimeError('fal isteği başarısız.')
            return reply.json()

    def upload(self, data, mime):
        name = {'image/jpeg':'look.jpg','video/mp4':'motion.mp4'}[mime]
        urls = self._json('POST','https://rest.alpha.fal.ai/storage/upload/initiate',
                          dict(content_type=mime,file_name=name))
        target = media(urls['file_url'])
        with self.request('PUT',media(urls['upload_url']),headers={'Content-Type':mime},
                          data=data,timeout=60,allow_redirects=False) as reply:
            if not 200 <= reply.status_code < 300:
                raise RuntimeError('Yükleme başarısız.')
        return target

    def submit(self, model, arguments):
        if model != MODEL:
            raise ValueError('Model değişti.')
        data = self._json('POST','https://queue.fal.run/'+MODEL,arguments)
        return SimpleNamespace(request_id=data['request_id'])

    def result(self, model, remote, suffix=''):
        return self._json('GET','https://queue.fal.run/fal-ai/kling-video/requests/'+remote+suffix)

    def status(self, model, remote):
        data = self.result(model,remote,'/status')
        if data.get('error'):
            raise RuntimeError('Üretim başarısız.')
        return {'IN_QUEUE':self.Queued,'IN_PROGRESS':self.InProgress,
                'COMPLETED':self.Completed}[data['status']]()

    def download(self,url,**opts):
        return self.request('GET',media(url),stream=True,**opts)


class Journal:
    def __init__(self, path, batch):
        self.path = path
        digest = hashlib.sha256(batch.model.encode())
        for _, body in batch.requests:
            for field in ('image_url','video_url'):
                digest.update(hashlib.sha256(batch.media[body[field]]).digest())
        self.job = digest.hexdigest()
        with closing(sqlite3.connect(path)) as db:
            db.execute('CREATE TABLE IF NOT EXISTS shots(job TEXT, look INTEGER, remote TEXT UNIQUE, PRIMARY KEY(job,look))')

    def load(self):
        with closing(sqlite3.connect(self.path)) as db:
            return dict(db.execute('SELECT look,remote FROM shots WHERE job=?',(self.job,)))

    def check_batch(self):
        with closing(sqlite3.connect(self.path)) as db:
            if db.execute('SELECT 1 FROM shots WHERE job<>?',(self.job,)).fetchone():
                raise PermissionError('Pilot başka bir eşleme için ayrıldı.')

    def claim(self, look):
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute('BEGIN IMMEDIATE')
            if db.execute('SELECT 1 FROM shots WHERE job<>?',(self.job,)).fetchone():
                raise PermissionError('Pilot başka bir eşleme için ayrıldı.')
            db.execute('INSERT INTO shots VALUES (?,?,NULL)',(self.job,look))

    def record(self, look, remote):
        with closing(sqlite3.connect(self.path)) as db, db:
            if db.execute('UPDATE shots SET remote=? WHERE job=? AND look=? AND remote IS NULL',
                          (remote,self.job,look)).rowcount != 1:
                raise RuntimeError('Kayıt değişti.')

def studio_transfer(batch, output, key):
    from spin_transfer import FalTransfer
    from pathlib import Path
    from time import sleep
    client = FalHTTP(key)
    folder = Path.home()/'.project-v'
    folder.mkdir(exist_ok=True)
    ledger = Journal(folder/'fal-pilot.sqlite',batch)
    flow = FalTransfer(batch,output.parent,ledger)
    for _ in range(180):
        done = flow.advance_to_edit(client,client.download,output)
        if done:
            return done
        sleep(5)
    raise TimeoutError('İş kaydedildi.')
