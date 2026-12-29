"""Check the exact local demo payload before it enters the delivery store."""
import sys
import tempfile
from pathlib import Path
import cv2


def validate(data):
    if data[4:8] != b'ftyp' or len(data) > 32 * 1024**2:
        return False
    offset = 0
    boxes = set()
    while offset < len(data):
        size = int.from_bytes(data[offset:offset+4], 'big')
        if size < 8 or offset + size > len(data):
            return False
        boxes.add(data[offset+4:offset+8])
        offset += size
    if not {b'mdat', b'moov'} <= boxes:
        return False
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / 'demo.mp4'
        path.write_bytes(data)
        cap = cv2.VideoCapture(str(path), cv2.CAP_FFMPEG)
        try:
            w, h = (int(cap.get(prop)) for prop in (cv2.CAP_PROP_FRAME_WIDTH, cv2.CAP_PROP_FRAME_HEIGHT))
            if not (360 <= w <= 2160 and 640 <= h <= 3840 and 16*w == 9*h):
                return False
            if not (23.999 <= cap.get(cv2.CAP_PROP_FPS) <= 24.001 and cap.get(cv2.CAP_PROP_FRAME_COUNT) == 192):
                return False
            for _ in range(192):
                ok, frame = cap.read()
                if not ok or frame.shape[:2] != (h,w):
                    return False
            return not cap.read()[0]
        finally:
            cap.release()


if __name__ == '__main__':
    sys.exit(0 if validate(sys.stdin.buffer.read(32*1024**2+1)) else 1)
