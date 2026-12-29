"""One queue step per call. No default client, credentials or live transport."""
from pathlib import Path
from urllib.parse import urlsplit
import re


def media(url):
    u = urlsplit(url)
    if (u.scheme != 'https' or not re.fullmatch(r'(?:[a-z0-9-]+\.)*fal\.media', u.netloc)
            or not u.path.strip('/') or u.fragment):
        raise ValueError('Beklenmeyen medya adresi.')
    return url


class FalTransfer:
    def __init__(self, batch, folder, journal=None):
        self.batch = batch
        self.folder = Path(folder)
        self.journal = journal
        stored = journal.load() if journal else {}
        self.pending = {key:stored[i] for i,(key,_) in enumerate(batch.requests) if i in stored}
        self.urls = set()

    def advance_to_edit(self, sdk, open_stream, output):
        if self.advance(sdk, open_stream):
            return self.batch.finish(output)
        return None

    def advance(self, sdk, open_stream):
        from spin_http import FalHTTP, LIVE_MILLI_USD
        if getattr(sdk, 'offline_fixture', False) is not True:
            if type(sdk) is not FalHTTP or LIVE_MILLI_USD != 700 or not self.journal:
                raise PermissionError('Canlı aktarım kapalı.')
        for i,(key, body) in enumerate(self.batch.requests):
            if key in self.batch.results:
                continue
            if key not in self.pending:
                # Reject a different pilot before transmitting either personal asset.
                if self.journal:
                    self.journal.check_batch()
                args = dict(body)
                for field, mime in [('image_url','image/jpeg'), ('video_url','video/mp4')]:
                    args[field] = media(sdk.upload(self.batch.media[body[field]], mime))
                if self.journal:
                    self.journal.claim(i)
                self.pending[key] = None
                remote = sdk.submit(self.batch.model, arguments=args).request_id
                if not re.fullmatch(r'[A-Za-z0-9_-]{1,100}', remote) or remote in self.pending.values():
                    raise ValueError('Geçersiz iş kimliği.')
                if self.journal:
                    self.journal.record(i, remote)
                self.pending[key] = remote
            remote = self.pending[key]
            if not remote or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}', remote):
                raise RuntimeError('Gönderim belirsiz. Tekrar gönderilmedi.')
            state = sdk.status(self.batch.model, remote)
            if isinstance(state, (sdk.Queued, sdk.InProgress)):
                return False
            if not isinstance(state, sdk.Completed):
                raise ValueError('İş tamamlanmadı.')
            result = sdk.result(self.batch.model, remote)
            url = media(result['video']['url'])
            if url in self.urls:
                raise ValueError('Tekrarlanan klip.')
            dest = self.folder / (key+'.mp4')
            # Caller supplies a private temporary directory. Never follow redirects.
            with open_stream(url, allow_redirects=False, timeout=30) as stream:
                if stream.status_code != 200:
                    raise ValueError('Klip alınamadı.')
                with dest.open('xb') as out:
                    try:
                        header = bytearray()
                        for chunk in stream.iter_content(65536):
                            if out.tell()+len(chunk) > 64*1024**2:
                                raise ValueError('Klip çok büyük.')
                            header.extend(chunk[:max(0,8-len(header))])
                            out.write(chunk)
                        if header[4:8] != b'ftyp':
                            raise ValueError('MP4 bekleniyor.')
                    except Exception:
                        out.close()
                        dest.unlink(missing_ok=True)
                        raise
            self.batch.receive(key,dest)
            self.urls.add(url)
        return True
