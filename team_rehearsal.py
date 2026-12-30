"""Five temporary, numbered test patterns for the local catalog integration test."""
from tempfile import TemporaryDirectory
from pathlib import Path
import cv2
import numpy as np
from team_cuts import cut
from team_studio import save, toggle

TIMES = (4, 3, 2, 2, 4)
COVER = 168  # first frame of the third look
COLORS = ((180, 80, 40), (60, 180, 80), (80, 60, 200), (200, 160, 70), (145, 60, 155))


def source(folder, look, seconds):
    path = folder / f'look-{look}.mp4'
    writer = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*'mp4v'), 24, (180, 320))
    try:
        if not writer.isOpened():
            raise RuntimeError('Test encoder unavailable')
        frame = np.empty((320, 180, 3), np.uint8)
        for number in range(24*(seconds+1)):
            frame[:] = COLORS[look]
            # 3 bits for source index, 7 for the frame including trim margins.
            code = look*128 + number
            for bit in range(10):
                x = 10+16*bit
                frame[144:176,x:x+16] = 235 if code & (1<<bit) else 16
            writer.write(frame)
    finally:
        writer.release()
    return path


def publish(root):
    with TemporaryDirectory() as folder:
        clips = [source(Path(folder),i,t) for i,t in enumerate(TIMES)]
        plan = ('Five', [f'pose{i}' for i in range(5)], TIMES, COVER)
        video, image = cut(plan, clips, folder)
        key = save('Five',5,5,40,video,image,True,True,root,plan=plan)
        toggle(root,root/(key+'.draft'))
        return key


def decode(image):
    h,w = image.shape[:2]
    return sum(1<<bit for bit in range(10)
               if image[h//2, (18+16*bit)*w//180].mean()>128)


def verify(video, image):
    cap = cv2.VideoCapture(str(video))
    expected = [i*128+12+n for i,t in enumerate(TIMES) for n in range(t*24)]
    try:
        if abs(cap.get(cv2.CAP_PROP_FPS)-24)>.01:
            raise ValueError('Unexpected rate')
        for index,code in enumerate(expected):
            ok,frame = cap.read()
            if not ok or frame.shape[:2]!=(960,540) or decode(frame)!=code:
                raise ValueError(f'Incorrect source or timing at frame {index}')
        if cap.read()[0]:
            raise ValueError('Extra output frame')
    finally:
        cap.release()
    cover = cv2.imread(str(image))
    if cover is None or cover.shape[:2]!=(640,360) or decode(cover)!=expected[COVER]:
        raise ValueError('Wrong cover')
    return len(expected)
