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


def custom_range(data):
    """Keep the complete analysis for undo. Only the custom draft uses the selection."""
    shots=data['motion']
    keep=data.get('keep',len(shots))
    if type(keep) is not int or not 1<=keep<=len(shots):
        raise ValueError('Geçersiz son bölüm.')
    if keep==len(shots):
        return data
    end=shots[keep-1][1]
    return dict(data,motion=shots[:keep],seconds=end,frames=round(end*data['fps']),
                cuts=data['cuts'][:keep-1],
                wrist_hints={i:v for i,v in data.get('wrist_hints',{}).items() if i<keep},
                cues=[v for v in data.get('cues',[]) if v[1]<=end])


def frames(path, data, index):
    a,b,_ = data['motion'][index]
    start,end = round(a*data['fps']),round(b*data['fps'])
    cap = cv2.VideoCapture(str(path))
    try:
        for fraction in (0,.5,1):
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
    keep=data.get('keep',len(original))
    timeline=tk.Canvas(win,width=620,height=48,bg='#100d19',highlightthickness=0)
    timeline.pack(padx=10)
    if any(score>=15 for score in data.get('color_scores',[])):
        tk.Label(win,text='▼ Renk geçişi adayı · Kıyafeti karşılaştır',fg='#7dffe5',bg='#100d19').pack()
    duration=original[-1][1]
    def seek(event):
        time=duration*event.x/620
        target=next((i for i,(_,end,_) in enumerate(original) if time<end),len(original)-1)
        move(target-index)
    timeline.bind('<Button-1>',seek)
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
    trim=tk.Frame(win,bg='#100d19')
    trim.pack()
    def set_end(count):
        nonlocal keep
        keep=count
        update()
    tk.Button(trim,text='Bu bölümde bitir',command=lambda:set_end(index+1)).pack(side='left')
    tk.Button(trim,text='Tümünü geri al',command=lambda:set_end(len(original))).pack(side='left')
    length=tk.Label(trim,bg='#100d19',fg='#c6abff')
    length.pack(side='left',padx=8)
    def update():
        length.config(text=f'Özel taslak · {keep} bölüm · {original[keep-1][1]:.2f} sn')
        timeline.delete('all')
        for i,(a,b,_) in enumerate(original):
            x,y=620*a/duration,620*b/duration
            color='#302b39' if i>=keep else '#39766b' if i in decisions else '#573991'
            timeline.create_rectangle(x,3,y,44,fill=color,outline='#100d19')
            if y-x>22:
                timeline.create_text((x+y)/2,23,text=str(i+1),fill='white')
        for cut,score in zip(data['cuts'],data.get('color_scores',[])):
            if score>=15:
                x=620*cut/data['fps']/duration
                timeline.create_polygon(x-5,0,x+5,0,x,8,fill='#7dffe5')
        a,b,_=original[index]
        timeline.create_rectangle(620*a/duration,3,620*b/duration,44,outline='#ecdcff',width=2)
        cut=620*original[keep-1][1]/duration
        timeline.create_line(cut-1,0,cut-1,48,fill='#ffcd82',width=2)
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
    compare=tk.BooleanVar(win,False)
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
            names=('İlk','Orta','Son')
            if compare.get() and index+1<len(original):
                shots=[shots[0],shots[-1],next(frames(path,data,index+1))]
                names=('Başlangıç','Kesim öncesi','Sonraki bölüm')
        except (ValueError,cv2.error):
            for tile in cards:
                tile.config(image='',text='Kare okunamadı')
                tile.photo = None
            for button in controls.winfo_children():button.config(state='disabled')
            return
        for button in controls.winfo_children():button.config(state='normal')
        for name,tile,(pos,img) in zip(names,cards,shots):
            tile.photo = ImageTk.PhotoImage(img,master=win)
            tile.config(image=tile.photo,text=f"{name} · #{pos} · {pos/data['fps']:.2f} sn")
    def commit():
        win.destroy()
        apply(reviewed(dict(data,keep=keep),decisions))
    nav=tk.Frame(win,bg='#100d19')
    nav.pack(pady=12)
    tk.Checkbutton(nav,text='Geçişi karşılaştır',variable=compare,command=lambda:move(0),
                   bg='#100d19',fg='#c6abff',selectcolor='#241d34').pack(side='left')
    prev=tk.Button(nav,text='‹ Önceki',command=lambda:move(-1))
    prev.pack(side='left')
    tk.Button(nav,text='Plana uygula',bg='#c6abff',command=commit).pack(side='left',padx=12)
    nxt=tk.Button(nav,text='Sonraki ›',command=lambda:move(1))
    nxt.pack(side='left')
    move(0)
