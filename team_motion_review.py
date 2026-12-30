"""Session-only review of motion labels. Frames are never exported."""
import cv2
from PIL import Image

from team_pose import ACTIONS
LABELS = (*ACTIONS,'Yürüyüş','Dönüş','Poz değişimi','Belirsiz')


def reviewed(data, decisions):
    original = data.get('original',data['motion'])
    if any(i not in range(len(original)) or label not in LABELS for i,label in decisions.items()):
        raise ValueError('Geçersiz bölüm veya hareket.')
    motion = [(a,b,decisions.get(i,label)) for i,(a,b,label) in enumerate(original)]
    return dict(data,original=original,motion=motion,decisions=dict(decisions))


def frames(path, data, index):
    a,b,_ = data['motion'][index]
    start,end = round(a*data['fps']),round(b*data['fps'])
    cap = cv2.VideoCapture(str(path))
    try:
        for fraction in (.15,.5,.85):
            pos = min(end-1,start+int((end-start)*fraction))
            if not cap.set(cv2.CAP_PROP_POS_FRAMES,pos):
                raise ValueError('Kareye gidilemedi.')
            ok,frame = cap.read()
            if not ok:
                raise ValueError('Kare okunamadı.')
            img = Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
            img.thumbnail((175,270))
            yield pos,img
    finally:
        cap.release()


def review_motion(parent,path,data,apply):
    import tkinter as tk
    from PIL import ImageTk
    win = tk.Toplevel(parent)
    win.title('Project V · Hareket kontrolü')
    win.configure(bg='#100d19')
    win.transient(parent)
    win.grab_set()
    original = data.get('original',data['motion'])
    decisions = dict(data.get('decisions',{}))
    index = 0
    heading = tk.Label(win,bg='#100d19',fg='#c6abff',font=('Segoe UI',12,'bold'))
    heading.pack(pady=10)
    strip = tk.Frame(win,bg='#100d19')
    strip.pack()
    cards = []
    for _ in range(3):
        tile = tk.Label(strip,bg='#241d34',fg='white',compound='top')
        tile.pack(side='left',padx=4)
        cards.append(tile)
    status = tk.Label(win,bg='#100d19',fg='white')
    status.pack(pady=10)
    controls = tk.Frame(win,bg='#100d19')
    controls.pack()
    def update():
        changed = sum(original[i][2]!=v for i,v in decisions.items())
        status.config(text=f"Seçim · {decisions.get(index,'İncelenmedi')}     |     {len(decisions)} incelendi · {changed} düzeltildi")
    def decide(label):
        if label is None:
            decisions.pop(index,None)
        else:
            decisions[index]=label
        update()
    for name in LABELS:
        tk.Button(controls,text=name,command=lambda n=name:decide(n),pady=6).pack(side='left',padx=2)
    tk.Button(controls,text='Geri al',command=lambda:decide(None),pady=6).pack(side='left')
    def move(delta):
        nonlocal index
        index = max(0,min(len(original)-1,index+delta))
        a,b,label = original[index]
        heading.config(text=f'{index+1}/{len(original)} · {a:.2f}–{b:.2f} sn · Tahmin: {label}')
        prev.config(state='normal' if index else 'disabled')
        nxt.config(state='normal' if index+1<len(original) else 'disabled')
        update()
        try:
            shots = list(frames(path,data,index))
        except (ValueError,cv2.error):
            for tile in cards:
                tile.config(image='',text='Kare okunamadı')
                tile.photo = None
            for button in controls.winfo_children():button.config(state='disabled')
            return
        for button in controls.winfo_children():button.config(state='normal')
        for tile,(pos,img) in zip(cards,shots):
            tile.photo = ImageTk.PhotoImage(img,master=win)
            tile.config(image=tile.photo,text=f"{pos/data['fps']:.2f} sn")
    def commit():
        win.destroy()
        apply(reviewed(data,decisions))
    nav=tk.Frame(win,bg='#100d19')
    nav.pack(pady=12)
    prev=tk.Button(nav,text='‹ Önceki',command=lambda:move(-1))
    prev.pack(side='left')
    tk.Button(nav,text='Plana uygula',bg='#c6abff',command=commit).pack(side='left',padx=12)
    nxt=tk.Button(nav,text='Sonraki ›',command=lambda:move(1))
    nxt.pack(side='left')
    move(0)
