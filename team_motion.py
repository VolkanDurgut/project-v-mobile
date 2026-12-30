"""Local single-person motion hints, not pose estimation."""
import team_pose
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


def direction(flow):
    """Screen-space cue only. Reject global motion and weak or mixed signals."""
    h,w=flow.shape[:2]
    edge=max(1,w//8)
    sides=np.concatenate((flow[:,:edge],flow[:,-edge:]),axis=1)
    if np.percentile(np.linalg.norm(sides,axis=2),75)>1.8:
        return None
    center=flow[h//5:4*h//5,w//4:3*w//4]-np.median(sides,axis=(0,1))
    dx,dy=center.reshape(-1,2).T
    scores=[np.mean(v>1.8) for v in (-dy,dy,-dx,dx)]
    best=int(np.argmax(scores))
    if scores[best]>=.22 and scores[best]>1.4*sorted(scores)[-2]:
        return ('yukarı','aşağı','sola','sağa')[best]


def edge_zoom(flow):
    # Opposite motion along both axes is consistent with a global scale change.
    h,w=flow.shape[:2]
    edges=(-flow[:,:w//6,0], flow[:,-w//6:,0], -flow[:h//6,:,1], flow[-h//6:,:,1])
    return any(sum(np.median(edge)*sign>.65 for edge in edges)>=3 for sign in (-1,1))


def dark_ending(levels,fps):
    if len(levels)<8:
        return False
    last=levels[-1][0]
    tail=[v for n,v in levels if last-n<.7*fps]
    before=[v for n,v in levels if fps<=last-n<=10*fps]
    return bool(len(tail)>=3 and len(before)>=3 and max(tail)<55 and max(tail)<.55*np.median(before))


def palette(frame):
    # Coarse color bins in the central torso area and both background margins.
    small=cv2.resize(frame,(64,96),interpolation=cv2.INTER_AREA)
    h,s,v=cv2.split(cv2.cvtColor(small[30:65],cv2.COLOR_BGR2HSV))
    bins=np.where(v<40,12,np.where(s<45,13+v//86,((h.astype(int)+7)%180)//15))
    def hist(region):
        return np.bincount(region.ravel(),minlength=16)/region.size
    return hist(bins[:,17:47]),hist(bins[:,[0,1,2,3,-4,-3,-2,-1]])


def transitions(samples,cuts,fps):
    # Require persistent changes on both sides. Discount changes in the background.
    scores=[]
    for cut in cuts:
        left=[p for n,p in samples if cut-.55*fps<=n<cut]
        right=[p for n,p in samples if cut<=n<cut+.55*fps]
        if min(len(left),len(right))<2:
            scores.append(0)
            continue
        def distance(a,b):
            return np.abs(np.subtract(a,b)).sum(axis=1)/2
        center,border=distance(np.mean(left,axis=0),np.mean(right,axis=0))
        noise=max(distance(group[0],group[-1])[0] for group in (left,right))
        scores.append(int(round(100*max(0,center-.65*border-.4*noise))))
    return scores


def ending_cut(levels,cuts,fps):
    if not dark_ending(levels,fps):
        return None
    last=levels[-1][0]
    for i,cut in enumerate(cuts):
        if cut<2*fps or not .7*fps<=last-cut<=6*fps:
            continue
        before=[v for n,v in levels if cut-fps<=n<cut]
        after=[v for n,v in levels if n>=cut]
        if len(before)>=3 and max(after)<55 and max(after)<.55*np.median(before):
            return i+1
    return None


class Tracker:
    def __init__(self):
        self.hog = cv2.HOGDescriptor()
        self.hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
        self.prev = self.box = None
        self.rows = []
        self.cues = []
        self.levels = []
        self.colors = []
        self.zoom = []
        self.pose = None
        self.measurements = []

    def sample(self, frame, number, fps):
        if number % max(1,round(fps/6)):
            return
        h,w = frame.shape[:2]
        scale = min(256/h,320/w)
        if h*scale < 128 or w*scale < 64:
            return
        if self.pose and self.pose.detector is not None:
            self.measurements.append((number,self.pose.sample(frame)))
        gray = cv2.resize(cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY),
                          (round(w*scale),round(h*scale)),interpolation=cv2.INTER_AREA)
        if self.prev is not None and self.prev.shape != gray.shape:
            self.prev = self.box = None
        self.colors.append((number,palette(frame)))
        self.levels.append((number,float(gray.mean())))
        old = self.box
        if len(self.rows)%2==0:
            boxes,_ = self.hog.detectMultiScale(gray,winStride=(8,8),padding=(0,0),scale=1.08)
            self.box = boxes[0] if len(boxes)==1 else None
        value = None
        if self.prev is not None:
            flow = cv2.calcOpticalFlowFarneback(self.prev,gray,None,.5,3,15,3,5,1.2,0)
            if edge_zoom(flow):
                self.zoom.append((self.rows[-1][0],number))
            self.cues.append((self.rows[-1][0],number,direction(flow)))
            if old is not None and self.box is not None:
                value = features(flow,old)
        self.rows.append((number,value))
        self.prev = gray

    def summarize(self,data):
        fps = data['fps']
        bounds = [0,*data['cuts'],data['frames']]
        result = []
        data['wrist_hints']={}
        data['zoom_shots']=[]
        for a,b in zip(bounds,bounds[1:]):
            rows = [v for n,v in self.rows if a+.35*fps<=n<b-.18*fps]
            label = classify(rows)
            if self.pose and self.pose.detector is not None:
                samples = [(n,v) for n,v in self.measurements if a<=n<b]
                pose = team_pose.classify([v for _,v in samples])
                if sum(a<=i<j<b for i,j in self.zoom)>=2:
                    data['zoom_shots'].append(len(result))
                    if pose in ('Yaklaşma','Uzaklaşma') or label=='Yürüyüş':
                        label='Belirsiz'
                        if pose in ('Yaklaşma','Uzaklaşma'):
                            pose=None
                label = pose or label
                hint = team_pose.wrist_hint(samples)
                if hint and label not in ('Eller yukarı','Eller aşağı'):
                    data['wrist_hints'][len(result)]=(hint[0]/fps,hint[1])
            result.append((a/fps,b/fps,label))
        return result


def inspect(path, *, pose_enabled=True):
    from reference_review import analyze
    tracker = Tracker()
    tracker.pose = team_pose.LocalPose(pose_enabled)
    try:
        data = analyze(path, sample=tracker.sample)
        data['motion'] = tracker.summarize(data)
        data['color_scores']=transitions(tracker.colors,data['cuts'],data['fps'])
        keep=ending_cut(tracker.levels,data['cuts'],data['fps'])
        if keep:
            data['keep']=keep
        data['dark_end'] = dark_ending(tracker.levels,data['fps'])
        data['pose_status'] = tracker.pose.status
        if tracker.pose.detector is not None:
            usable = sum(value is not None for _,value in tracker.measurements)
            hits = sum(label in team_pose.ACTIONS for _,_,label in data['motion'])
            data['pose_status'] = (f'Eklem takibi açık · {usable}/{len(tracker.measurements)} kullanılabilir kare'
                                   f' · {hits}/{len(data["motion"])} bölümde eklem önerisi'
                                   ' · Kamera yakınlaştırmasını kontrol et')
    finally:
        tracker.pose.close()
    data['cues']=[(a/data['fps'],b/data['fps'],label) for a,b,label in tracker.cues
                  if not any(a<c<=b for c in data['cuts'])]
    return data
