"""Local single-person motion hints, not pose estimation."""
import cv2
import numpy as np


def features(flow, box):
    x,y,w,h = map(int,box)
    outside = np.ones(flow.shape[:2],bool)
    outside[y:y+h,x:x+w] = False
    bg = flow[outside][::8]
    if len(bg)<100:
        return None
    pan = np.median(bg,axis=0)
    if np.linalg.norm(pan)>3 or np.percentile(np.linalg.norm(bg-pan,axis=1),80)>2:
        return None
    body = flow[y:y+h,x:x+w]-pan
    def part(top,bottom,left,right):
        return body[int(h*top):int(h*bottom),int(w*left):int(w*right)]/h
    torso = part(.24,.57,.31,.69)
    legs = part(.65,.92,.2,.8)
    upper = part(.15,.62,.1,.9)
    left = part(.23,.54,.21,.43)
    right = part(.23,.54,.57,.79)
    speed = lambda a: float(np.percentile(np.linalg.norm(a,axis=2),85))
    return (float(np.median(torso[:,:,0])), speed(legs), speed(upper),
            float(np.median(right[:,:,0])-np.median(left[:,:,0])))


def classify(rows):
    if len(rows)<5 or sum(r is not None for r in rows)<max(5,len(rows)*.65):
        return 'Belirsiz'
    dx,legs,upper,spread = np.array([r for r in rows if r is not None]).T
    if np.mean(legs>.012)>=.45 and (abs(dx.sum())>.09 or np.median(legs)>1.5*np.median(upper)):
        return 'Yürüyüş'
    if (spread.min()<-.009 and spread.max()>.009 and np.mean(legs)<.018
            and np.max(np.abs(np.cumsum(dx)))<.09):
        return 'Dönüş'
    if np.mean(upper>.012)>=.25 and np.median(legs)<.008 and abs(dx.sum())<.07:
        return 'Poz değişimi'
    return 'Belirsiz'


class Tracker:
    def __init__(self):
        self.hog = cv2.HOGDescriptor()
        self.hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
        self.prev = self.box = None
        self.rows = []

    def sample(self, frame, number, fps):
        if number % max(1,round(fps/6)):
            return
        h,w = frame.shape[:2]
        scale = min(256/h,320/w)
        if h*scale < 128 or w*scale < 64:
            return
        gray = cv2.resize(cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY),
                          (round(w*scale),round(h*scale)),interpolation=cv2.INTER_AREA)
        if self.prev is not None and self.prev.shape != gray.shape:
            self.prev = self.box = None
        old = self.box
        if len(self.rows)%2==0:
            boxes,_ = self.hog.detectMultiScale(gray,winStride=(8,8),padding=(0,0),scale=1.08)
            self.box = boxes[0] if len(boxes)==1 else None
        value = None
        if self.prev is not None and old is not None and self.box is not None:
            flow = cv2.calcOpticalFlowFarneback(self.prev,gray,None,.5,3,15,3,5,1.2,0)
            value = features(flow,old)
        self.rows.append((number,value))
        self.prev = gray

    def summarize(self,data):
        fps = data['fps']
        bounds = [0,*data['cuts'],data['frames']]
        result = []
        for a,b in zip(bounds,bounds[1:]):
            rows = [v for n,v in self.rows if a+.35*fps<=n<b-.18*fps]
            result.append((a/fps,b/fps,classify(rows)))
        return result


def inspect(path):
    from reference_review import analyze
    tracker = Tracker()
    data = analyze(path, sample=tracker.sample)
    data['motion'] = tracker.summarize(data)
    return data
