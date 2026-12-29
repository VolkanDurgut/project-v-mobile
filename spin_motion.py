"""Offline Kling 2.6 Standard rehearsal. No network or credentials."""
import argparse
import json
import math
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import cv2

ROOT = Path(__file__).resolve().parent


def prepare(source, destination, start=0):
    source, destination = Path(source), Path(destination)
    if not source.is_file() or source.suffix.lower() not in ('.mp4', '.mov', '.m4v'):
        raise ValueError('Yerel bir video seç.')
    if destination.exists() or not math.isfinite(start) or not 0 <= start <= 111:
        raise ValueError('Yeni bir klasör adı ve geçerli başlangıç saniyesi seç.')
    recipe = json.loads(subprocess.check_output(
        ['node', '-e', "console.log(JSON.stringify(require('./motion-plan.cjs').spinRecipe(2)))"],
        cwd=ROOT, timeout=10))
    fps = recipe['fps']
    jobs = []
    with TemporaryDirectory(dir=destination.parent) as tmp:
        folder = Path(tmp)/'motion'
        folder.mkdir()
        cap = cv2.VideoCapture(str(source))
        writers = []
        try:
            rate = cap.get(cv2.CAP_PROP_FPS)
            width, height = [int(cap.get(k)) for k in (cv2.CAP_PROP_FRAME_WIDTH, cv2.CAP_PROP_FRAME_HEIGHT)]
            if not 23.9 <= rate <= 120 or min(width,height)<340 or abs(width/height-9/16)>.005 or width%2 or height%2:
                raise ValueError('Dikey 9:16, en az 340 px kısa kenar ve sabit 24–120 fps gerekli.')
            for shot in recipe['shots']:
                look = shot['look']
                name = f'motion-{look}.mp4'
                writer = cv2.VideoWriter(str(folder/name), cv2.CAP_MSMF,
                                         cv2.VideoWriter_fourcc(*'H264'), fps, (width,height))
                writers.append(writer)
                if not writer.isOpened():
                    raise ValueError('H.264 kodlayıcı açılamadı.')
                jobs.append(dict(look=look, file=name, reference=shot['reference'],
                                 trim=shot['trim'], output=shot['output'],
                                 input=dict(image_url=f'{{LOOK_{look}_URL}}', video_url=f'{{MOTION_{look}_URL}}',
                                            character_orientation='video', keep_original_sound=False)))
            pos = -1
            for i in range(recipe['masterFrames']):
                target = round((start+i/fps)*rate)
                while pos < target:
                    if not cap.grab():
                        raise ValueError('Başlangıçtan itibaren 9 saniye görüntü gerekli.')
                    pos += 1
                ok, frame = cap.retrieve()
                if not ok:
                    raise ValueError('Kare okunamadı.')
                for job, writer in zip(jobs,writers):
                    a,b = job['reference']
                    if a <= i < b:
                        writer.write(frame)
        finally:
            cap.release()
            for writer in writers:
                writer.release()
        for job in jobs:
            clip = cv2.VideoCapture(str(folder/job['file']))
            try:
                count = 0
                while clip.grab():
                    count += 1
                if count != 120 or abs(clip.get(cv2.CAP_PROP_FPS)-fps)>.001:
                    raise ValueError('Çıktı doğrulanamadı.')
            finally:
                clip.release()
        manifest = dict(model='fal-ai/kling-video/v2.6/standard/motion-control',
                        offline=True, liveLimit=0, start=start, fps=fps, jobs=jobs)
        (folder/'plan.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
        folder.rename(destination)
    return manifest


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    group = cli.add_mutually_exclusive_group(required=True)
    group.add_argument('--demo',action='store_true')
    group.add_argument('--source',type=Path)
    cli.add_argument('--start',type=float,default=0)
    cli.add_argument('--out',type=Path,required=True)
    args = cli.parse_args()
    try:
        prepare(ROOT/'mobile/clips/weekly.mp4' if args.demo else args.source,args.out,args.start)
        print('2 x 5 sn, 24 fps, sessiz. Yerel prova. API kapalı.')
    except (ValueError, OSError, subprocess.SubprocessError) as error:
        cli.error(str(error))
