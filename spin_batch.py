"""Offline fal request preparation. Local references never leave this process."""
from pathlib import Path
from uuid import uuid4
from spin_edit import assemble


class MotionBatch:
    model = 'fal-ai/kling-video/v2.6/standard/motion-control'
    live_limit = 0

    def __init__(self, jobs):
        if len(jobs) != 2:
            raise ValueError('İki onaylı eşleme gerekli.')
        self.media = {}
        self.requests = []
        self.results = {}
        self.used = False
        for i, job in enumerate(jobs):
            if (job['look'] != i+1 or job['output'] != (96*i,96*(i+1)) or
                    job['trim'] != (12,108) or not job['image'].startswith(b'\xff\xd8')
                    or job['video'][4:8] != b'ftyp'):
                raise ValueError('Hareket eşlemesi geçersiz.')
            key = uuid4().hex
            image = f'https://frames.invalid/{key}.jpg'
            video = f'https://motion.invalid/{key}.mp4'
            self.media.update({image:job['image'], video:job['video']})
            self.requests.append((key, dict(image_url=image, video_url=video,
                                  character_orientation='video', keep_original_sound=False)))

    def receive(self, key, path):
        path = Path(path).resolve(strict=True)
        if (self.used or key not in dict(self.requests) or key in self.results
                or not path.is_file() or path in self.results.values()):
            raise ValueError('Klip yinelenmiş veya bu eşlemeye ait değil.')
        self.results[key] = path

    def finish(self, output):
        if self.used or len(self.results) != 2:
            raise ValueError('İki yeni hareket çıktısı gerekli.')
        self.used = True
        return assemble(*(self.results[key] for key, _ in self.requests), output)
