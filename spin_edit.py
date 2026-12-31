"""Local silent Outfit Spin edit. Input is two constant-rate motion clips."""
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse
import json
import math
import subprocess
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent


REVIEW_PAIRS = (('Geçiş',95,96), ('Başlangıç',0,96), ('Orta',48,144), ('Son',95,191))


def visual_events(samples):
    """Return inclusive frame ranges for manual review at 24 fps."""
    events = []
    dark = [np.mean(frame < 18) >= .96 for frame in samples]
    def runs(flags, minimum, label):
        start = None
        for i, flag in enumerate(flags + [False]):
            if flag and start is None:
                start = i
            elif not flag and start is not None:
                if i-start >= minimum:
                    events.append((start, i-1, label))
                start = None
    runs(dark, 1, 'Kararma')
    differences = [0.] + [cv2.absdiff(a,b).mean() for a,b in zip(samples,samples[1:])]
    # Compare to the first frame too, so gradual motion does not look frozen.
    start = 0
    for i in range(1,len(samples)+1):
        if (i == len(samples) or dark[i] or dark[i-1] or differences[i] > .65
                or cv2.absdiff(samples[start],samples[i]).mean() > 1.5):
            if i-start >= 12:
                events.append((start,i-1,'Olası donma'))
            start = i
    for i in range(1,len(samples)-1):
        if dark[i] or min(differences[i],differences[i+1]) < 38:
            continue
        if cv2.absdiff(samples[i-1],samples[i+1]).mean() < 12:
            events.append((i,i,'Ani görüntü değişimi'))
    return sorted(events)


def review_frames(path, samples=None):
    indices = sorted({i for _,a,b in REVIEW_PAIRS for i in (a,b)})
    return dict(zip(indices, _read_frames(path, indices, samples)))


def cut_shifts(before, after):
    """Estimate translation from mutually matched details on the two sides and center."""
    orb = cv2.ORB_create(nfeatures=1200, edgeThreshold=15)
    def features(rgb):
        small = cv2.resize(rgb, (360, 640), interpolation=cv2.INTER_AREA)
        return orb.detectAndCompute(cv2.cvtColor(small, cv2.COLOR_RGB2GRAY), None)
    left, a = features(before)
    right, b = features(after)
    if a is None or b is None:
        return None, None
    groups = [[], [], []]
    for match in cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(a, b):
        if match.distance > 45:
            continue
        x, y = left[match.queryIdx].pt
        u, v = right[match.trainIdx].pt
        region = 0 if x < 90 else 2 if x > 270 else 1
        groups[region].append((u-x, v-y, y))

    def consensus(rows):
        if len(rows) < 8:
            return None
        samples = np.asarray(rows)
        delta = samples[:, :2]
        agree = np.linalg.norm(delta-np.median(delta, axis=0), axis=1) <= 4
        if agree.sum() < max(8, .6*len(rows)) or np.ptp(samples[agree, 2]) < 65:
            return None
        return np.median(delta[agree], axis=0)

    l, center, r = map(consensus, groups)
    edges = None
    if l is not None and r is not None and np.linalg.norm(l-r) <= 5:
        edges = (l+r)/2
    def percent(delta):
        return None if delta is None else tuple(delta / [3.6, 6.4])
    return percent(edges), percent(center)


def cut_hint(before, after):
    try:
        edges, center = cut_shifts(before, after)
    except cv2.error:
        return 'Geçiş ölçülemedi. Elle kontrol et.'
    def summary(label, shift):
        if shift is None:
            return label + ' belirsiz'
        x, y = shift
        if max(abs(x), abs(y)) < 5:
            return label + ' kayması %5 altında'
        direction = ('sağa' if x > 0 else 'sola') if abs(x) >= abs(y) else ('aşağı' if y > 0 else 'yukarı')
        return f'{label} {direction} %{max(abs(x),abs(y)):.1f} kaymış olabilir'
    return summary('Kenarlar', edges) + ' · ' + summary('Merkez', center)


def transition(path):
    return _read_frames(path, (95,96))


def _read_frames(path, indices, samples=None):
    # Inspect consecutive decoded frames, without approximate keyframe seeking.
    cap = cv2.VideoCapture(str(path))
    frames = []
    try:
        for index in range(indices[-1]+1):
            if not cap.grab():
                raise ValueError('Geçiş okunamadı.')
            if samples is not None or index in indices:
                ok, frame = cap.retrieve()
                if not ok:
                    raise ValueError('Geçiş karesi okunamadı.')
                if samples is not None:
                    samples.append(cv2.resize(frame,(90,160),interpolation=cv2.INTER_AREA))
                if index in indices:
                    frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    finally:
        cap.release()
    return frames


def assemble(a, b, output):
    output = Path(output)
    if output.suffix.lower() != '.mp4' or output.exists():
        raise ValueError('Yeni bir MP4 dosya adı seç.')
    recipe = json.loads(subprocess.check_output(
        ['node', '-e', "console.log(JSON.stringify(require('./motion-plan.cjs').spinRecipe(2)))"],
        cwd=ROOT, timeout=10))
    fps = recipe['fps']
    with TemporaryDirectory(dir=output.parent) as folder:
        temp = Path(folder) / 'spin.mp4'
        writer = None
        try:
            for path, shot in zip((a, b), recipe['shots']):
                if not Path(path).is_file() or Path(path).suffix.lower() not in ('.mp4', '.mov', '.m4v'):
                    raise ValueError('Yerel MP4, MOV veya M4V seç.')
                cap = cv2.VideoCapture(str(path))
                try:
                    rate = cap.get(cv2.CAP_PROP_FPS)
                    size = tuple(int(cap.get(k)) for k in (cv2.CAP_PROP_FRAME_WIDTH, cv2.CAP_PROP_FRAME_HEIGHT))
                    w, h = size
                    if not 23.9 <= rate <= 120 or not h or abs(w/h-9/16) > .005 or w%2 or h%2:
                        raise ValueError('Dikey 9:16 ve sabit 24–120 fps klip gerekli.')
                    if writer is None:
                        target = size
                        writer = cv2.VideoWriter(str(temp), cv2.CAP_MSMF,
                            cv2.VideoWriter_fourcc(*'H264'), fps, size)
                        if not writer.isOpened():
                            raise ValueError('Windows H.264 kodlayıcı açılamadı.')
                    elif size != target:
                        raise ValueError('İki klibin çözünürlüğü aynı olmalı.')
                    first, end = shot['trim']
                    wanted = {round(i*rate/fps) for i in range(first, end)}
                    for i in range(round(5*rate)):
                        if not cap.grab():
                            raise ValueError('Her klip en az 5 saniye olmalı.')
                        if i in wanted:
                            ok, frame = cap.retrieve()
                            if not ok:
                                raise ValueError('Kare okunamadı.')
                            writer.write(frame)
                finally:
                    cap.release()
        finally:
            if writer is not None:
                writer.release()
        check = cv2.VideoCapture(str(temp))
        try:
            count = 0
            while check.grab():
                count += 1
            if count != recipe['frames'] or not math.isclose(check.get(cv2.CAP_PROP_FPS), fps, abs_tol=.001):
                raise ValueError('Çıktı doğrulanamadı.')
        finally:
            check.release()
        # Windows rename refuses an existing destination.
        temp.rename(output)
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('clips', nargs='*', type=Path)
    parser.add_argument('--demo', action='store_true')
    parser.add_argument('--out', required=True, type=Path)
    args = parser.parse_args()
    if args.demo and not args.clips:
        args.clips = [ROOT/'mobile/clips'/name for name in ('luxury.mp4','weekly.mp4')]
    elif args.demo or len(args.clips) != 2:
        parser.error('İki klip veya --demo seç.')
    try:
        print('8 sn · 192 kare · sessiz', assemble(*args.clips, args.out))
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        parser.error(str(exc))
