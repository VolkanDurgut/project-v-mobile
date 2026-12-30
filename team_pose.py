"""Optional local pose cues. Keep only normalized measurements in memory."""
import os
from pathlib import Path
from statistics import median

ACTIONS = {
    'Eller yukarı': 'İki elini birlikte yukarı kaldır.',
    'Eller aşağı': 'İki elini birlikte indir.',
    'Omuz dönüşü': 'Omuzlarını hafifçe yana çevir.',
    'Yaklaşma': 'Kameraya doğru küçük bir adım at.',
    'Uzaklaşma': 'Kameradan bir adım uzaklaş.',
}


def cover_bonus(poses):
    """Small positive preference on the final crop. Missing landmarks are neutral."""
    if len(poses)!=1 or len(poses[0])<13:
        return 0
    points=poses[0]
    def inside(p):
        return ((p.visibility or 0)>=.7 and (p.presence or 0)>=.7
                and .05<=p.x<=.95 and .05<=p.y<=.95)
    nose,left,right=(points[i] for i in (0,11,12))
    if not all(map(inside,(nose,left,right))) or nose.y<.10:
        return 0
    center=(left.x+right.x)/2
    if not nose.y<(left.y+right.y)/2 or abs(left.x-right.x)<.06:
        return 0
    alignment=max(0,1-max(abs(center-.5),abs(nose.x-.5))/.35)
    feet=len(points)>=33 and all(inside(points[i]) for i in (27,28,31,32))
    return alignment*(.24 if feet else .16)


def measure(poses):
    if len(poses) != 1 or len(poses[0]) < 25:
        return None
    points = poses[0]
    def visible(p):
        return (p.visibility or 0) >= .7 and (p.presence or 0) >= .7 and 0 <= p.x <= 1 and 0 <= p.y <= 1
    left, right, hip1, hip2 = (points[i] for i in (11,12,23,24))
    if not all(map(visible,(left,right,hip1,hip2))):
        return None
    height = (hip1.y + hip2.y - left.y - right.y)/2
    width = abs(left.x-right.x)
    if height < .12 or width < .06:
        return None
    hands = tuple((p.y-s.y)/height if visible(p) else None
                  for p,s in zip(points[15:17],(left,right)))
    return height, width, (left.z-right.z)/width, *hands


def classify(samples):
    # Stay inside a single shot. Require a sustained trend, not a single jump.
    if len(samples)<4 or any(s is None for s in samples):
        return None
    h,w,turn,left,right = zip(*samples)
    def trend(values, threshold):
        start,end = median(values[:2]),median(values[-2:])
        sign = 1 if end>start else -1
        if abs(end-start)<threshold:
            return 0
        return sign if sum(sign*(b-a)>threshold*.06 for a,b in zip(values,values[1:]))>=2 else 0
    if None not in left+right:
        hand = trend(left,.45)
        if hand and hand==trend(right,.45):
            return 'Eller yukarı' if hand<0 else 'Eller aşağı'
    if trend(turn,.55) and trend([x/y for x,y in zip(w,h)],.12*median(w)/median(h))<0:
        return 'Omuz dönüşü'
    size = trend(h,.18*median(h))
    if size and size==trend(w,.18*median(w)) and max(turn)-min(turn)<.35:
        return 'Yaklaşma' if size>0 else 'Uzaklaşma'
    return None


def wrist_hint(rows):
    """Four adjacent measurements within a single shot. Never authorize a prompt."""
    for i in range(len(rows)-3):
        window = rows[i:i+4]
        if any(p is None for _,p in window):
            continue
        for side in (3,4):
            values = [p[side] for _,p in window]
            if None in values:
                continue
            delta = values[-1]-values[0]
            if abs(delta)>=.5 and all((b-a)*delta>.01 for a,b in zip(values,values[1:])):
                return window[0][0], 'Bilek yukarı' if delta<0 else 'Bilek aşağı'


class LocalPose:
    def __init__(self, enabled=True):
        self.detector = None
        self.status = 'Eklem takibi kapalı · Yerel model seçilmedi'
        path = os.environ.get('PROJECT_V_POSE_MODEL')
        if not enabled:
            self.status = 'Standart analiz · Eklem takibi kapalı'
            return
        if not path:
            return
        try:
            import mediapipe as mp
            from mediapipe.tasks.python import BaseOptions, vision
            self.mp = mp
            options = vision.PoseLandmarkerOptions(
                base_options=BaseOptions(model_asset_buffer=Path(path).read_bytes()),
                running_mode=vision.RunningMode.IMAGE, num_poses=2)
            self.detector = vision.PoseLandmarker.create_from_options(options)
            self.status = 'Eklem takibi açık · Adım tahminini kamera yakınlaştırması etkileyebilir'
        except (ImportError, AttributeError, OSError, RuntimeError, ValueError, TypeError):
            self.status = 'Eklem takibi kapalı · MediaPipe paketini ve model dosyasını kontrol et'

    def sample(self, frame, metric=measure):
        import cv2
        try:
            image = self.mp.Image(image_format=self.mp.ImageFormat.SRGB,
                                  data=cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
            return metric(self.detector.detect(image).pose_landmarks)
        except (RuntimeError, ValueError, TypeError, AttributeError, cv2.error):
            self.close()
            self.status = 'Eklem takibi durdu · Standart analiz kullanıldı'

    def close(self):
        if self.detector is not None:
            self.detector.close()
            self.detector = None
