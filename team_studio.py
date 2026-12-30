"""Local team-only publisher for Project V demo templates."""
import json
from pathlib import Path
import uuid
import shutil
import cv2
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent / 'team-media'


def duration(path):
    p = Path(path)
    if not p.is_file() or p.suffix.lower() != '.mp4' or p.stat().st_size > 50*1024**2:
        raise ValueError('Yerel bir MP4 seç. Üst sınır 50 MB.')
    video = cv2.VideoCapture(str(p.resolve()))
    try:
        fps = video.get(cv2.CAP_PROP_FPS)
        if not video.read()[0] or not fps > 0:
            raise ValueError('Video açılamadı.')
        seconds = round(video.get(cv2.CAP_PROP_FRAME_COUNT)/fps, 2)
        if not 1 <= seconds <= 60:
            raise ValueError('Video 1–60 saniye olmalı.')
        return seconds
    finally:
        video.release()


def cover_frame(path, index):
    video = cv2.VideoCapture(str(Path(path).resolve()))
    try:
        count = int(video.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = video.get(cv2.CAP_PROP_FPS)
        if not 0 <= index < count or not fps > 0:
            raise ValueError('Kare bulunamadı.')
        if index and not video.set(cv2.CAP_PROP_POS_FRAMES, index):
            raise ValueError('Kareye gidilemedi.')
        ok, frame = video.read()
        if not ok:
            raise ValueError('Kare okunamadı.')
        rgb = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        return ImageOps.fit(rgb, (360,640)), count, fps
    finally:
        video.release()


def cover_score(image):
    import numpy as np
    sample = np.asarray(image.resize((144, 256), Image.Resampling.LANCZOS))
    gray = cv2.cvtColor(sample, cv2.COLOR_RGB2GRAY)[24:-24, 12:-12]
    light = gray.mean()
    if light < 20 or light > 238 or gray.std() < 6:
        return None
    detail = cv2.Laplacian(gray, cv2.CV_32F).var()
    exposure = 1 - abs(light - 128) / 128
    return float(detail / (detail + 160) + .35 * exposure)


def suggest_covers(path, count, stop=None):
    from contextlib import closing
    from team_pose import LocalPose
    with closing(LocalPose()) as pose:
        return rank_covers(path, count, stop, pose)


def rank_covers(path, count, stop, pose):
    from team_pose import cover_bonus
    # Sample a bounded number of frames using the same crop as the final cover.
    import numpy as np
    candidates = []
    steps = min(count, 35)
    for n in range(steps):
        if stop is not None and stop.is_set():
            return []
        index = (2*n+1)*count//(2*steps)
        try:
            image = cover_frame(path, index)[0]
        except (ValueError, OSError, cv2.error):
            continue
        score = cover_score(image)
        if score is not None:
            if pose.detector is not None:
                bgr = cv2.cvtColor(np.asarray(image), cv2.COLOR_RGB2BGR)
                score += pose.sample(bgr, cover_bonus) or 0
            thumb = image.resize((72,128), Image.Resampling.LANCZOS)
            candidates.append((index, thumb, score))
    selected = []
    while candidates and len(selected)<5:
        def rank(item):
            i, thumb, score = item
            if not selected:
                return score
            difference = min(cv2.absdiff(np.asarray(thumb), np.asarray(other)).mean()
                             for _, other in selected)
            distance = min(abs(i-j) for j, _ in selected)
            if difference < 2 or distance < count/25:
                return -1
            return score + .45*min(1, difference/35) + .25*min(1, distance*5/count)
        best = max(candidates, key=rank)
        if rank(best)<0:
            break
        candidates.remove(best)
        selected.append(best[:2])
    return selected


def save(name, low, high, tokens, video, cover, rights, tested, root=ROOT, *, plan=None):
    if not rights or not tested:
        raise ValueError('İzin ve üretim kontrolü gerekiyor.')
    name = name.strip()
    if not 1 <= len(name) <= 48 or not 0 <= low <= high <= 5 or not 1 <= tokens <= 100:
        raise ValueError('Ad 1–48 karakter, kombin 0–5, jeton 1–100 olmalı.')
    seconds = duration(video)
    if not isinstance(cover, Image.Image) and not Path(cover).is_file():
        raise ValueError('Kapak seç.')
    root.mkdir(exist_ok=True)
    key = uuid.uuid4().hex
    row = dict(id=key, title=name, min=low, max=high, tokens=tokens, seconds=seconds)
    if plan is not None:
        from team_custom import checked, require_motion
        _,prompts,times,frame=plan
        if type(times) is int:
            times=(times,)*len(prompts)
        _,prompts,times,frame=checked(name,prompts,times,frame)
        require_motion(prompts)
        if not low==high==len(times) or seconds!=sum(times):
            raise ValueError('Kombin sayısı ve süre çekim planıyla eşleşmeli.')
        row['plan']=dict(format=1,cover=frame,prompts=prompts,seconds=times)
    if isinstance(cover, Image.Image):
        poster = cover
    else:
        with Image.open(cover) as img:
            poster = ImageOps.fit(ImageOps.exif_transpose(img).convert('RGB'), (360,640))
    poster.save(root/(key+'.jpg'),quality=90)
    shutil.copyfile(video, root/(key+'.mp4'))
    temp = root/(key+'.tmp')
    temp.write_text(json.dumps(row,ensure_ascii=False), encoding='utf8')
    temp.replace(root/(key+'.draft'))
    return key


def toggle(root, file):
    if file.parent != root or file.suffix not in ('.json','.draft') or uuid.UUID(hex=file.stem).hex != file.stem:
        raise ValueError('Geçersiz kayıt.')
    file.rename(file.with_suffix('.draft' if file.suffix=='.json' else '.json'))


def gui():
    import tkinter as tk
    from tkinter import filedialog, messagebox
    root=tk.Tk()
    root.title('Project V · Yerel şablon stüdyosu')
    root.configure(bg='#171326')
    def label(text):
        tk.Label(root,text=text,bg='#171326',fg='white',font=('Segoe UI',11)).pack(pady=3)
    def button(text,fn):
        tk.Button(root,text=text,command=fn,bg='#c6abff',padx=10,pady=4).pack(pady=4)
    label('V   /   EKİP     •     Yerel test kataloğu')
    preview_dir = None
    active_plan = None
    def watch():
        import os
        try:
            duration(files[0])
            os.startfile(str(files[0]))
        except (OSError, ValueError):
            messagebox.showerror('Önizleme','Önce bir video seç.')
    def apply_cut(plan, outputs, temp):
        nonlocal preview_dir,active_plan
        active_plan=plan
        preview_dir = temp
        files[:] = outputs
        title.delete(0,'end')
        title.insert(0,plan[0])
        for box in fields[:2]:
            box.delete(0,'end')
            box.insert(0,len(plan[1]))
        for check in checks:check.set(False)
        info.set(f'{plan[0]} · {duration(outputs[0])} sn · Geçici kurgu ve kapak hazır')
        watch()
    def plans():
        from team_cuts import open_plans
        open_plans(root,apply_cut)
    def rhythm():
        from team_rhythm import open_rhythm
        open_rhythm(root, apply=apply_cut)
    def trends():
        from team_trends import show
        show(root, apply=apply_cut)
    button('Instagram · Trend adayları',trends)
    button('Video ritminden hareket metni hazırla',rhythm)
    button('Çekim planları · Otomatik kurgu',plans)
    label('Şablon adı')
    title=tk.Entry(root,width=45)
    title.pack()
    fields=[]
    line=tk.Frame(root)
    line.pack(padx=30,pady=8)
    for text,value in [('En az kombin',2),('En çok kombin',4),('Demo jetonu',40)]:
        tk.Label(line,text=text).pack(side='left')
        box=tk.Entry(line,width=5)
        box.insert(0,value)
        box.pack(side='left')
        fields.append(box)
    files=['','']
    info=tk.StringVar(value='MP4 ve kapak seç. Süre videodan alınır.')
    def pick_frame():
        from PIL import ImageTk
        try:
            duration(files[0])
            first, count, fps = cover_frame(files[0], 0)
        except (ValueError, OSError, cv2.error):
            messagebox.showerror('Kapak', 'Önce okunabilir bir MP4 seç.')
            return
        dialog=tk.Toplevel(root,bg='#171326')
        dialog.title('Kapak seç · 9:16')
        dialog.transient(root)
        dialog.grab_set()
        picture=tk.Label(dialog,bg='#171326')
        picture.pack(pady=8)
        status=tk.StringVar()
        tk.Label(dialog,textvariable=status,bg='#171326',fg='white').pack()
        def render(value):
            index=int(float(value))
            try:
                frame=first if not index else cover_frame(files[0],index)[0]
            except (ValueError, OSError, cv2.error):
                status.set('Kare okunamadı. Başka kare seç.')
                accept.configure(state='disabled')
                return
            picture.image=ImageTk.PhotoImage(frame.resize((198,352),Image.Resampling.LANCZOS))
            picture.configure(image=picture.image)
            status.set(f'{index/fps:.2f} sn · Kare {index+1}/{count} · Orta kadraj')
            accept.configure(state='normal',command=lambda:apply(frame,index))
        def apply(frame,index):
            nonlocal active_plan
            files[1]=frame
            if active_plan is not None:
                active_plan=(*active_plan[:3],index)
            info.set(f'{Path(files[0]).name} · Kapak {index/fps:.2f} sn · 9:16')
            for check in checks:check.set(False)
            dialog.destroy()
        slider=tk.Scale(dialog,from_=0,to=count-1,orient='horizontal',length=320,
                        showvalue=False,command=render)
        slider.pack(padx=12,pady=8)
        bar=tk.Frame(dialog,bg='#171326')
        bar.pack(pady=8)
        tk.Button(bar,text='‹ Önceki',command=lambda:slider.set(slider.get()-1)).pack(side='left')
        accept=tk.Button(bar,text='Kapak yap',bg='#c6abff')
        accept.pack(side='left',padx=6)
        tk.Button(bar,text='Sonraki ›',command=lambda:slider.set(slider.get()+1)).pack(side='left')
        render(0)
        import queue
        import threading
        results=queue.Queue()
        source=files[0]
        stop=threading.Event()
        dialog.bind('<Destroy>',lambda e:stop.set() if e.widget==dialog else None)
        note=tk.Label(dialog,text='Kapak önerileri hazırlanıyor…',bg='#171326',fg='#c6abff')
        note.pack()
        strip=tk.Frame(dialog,bg='#171326')
        strip.pack(padx=8,pady=6)
        def scan():
            try:
                results.put(suggest_covers(source,count,stop))
            except Exception:
                results.put(None)
        def display():
            try:
                picks=results.get_nowait()
            except queue.Empty:
                dialog.after(100,display)
                return
            if not picks:
                note.configure(text='Öneri bulunamadı. Elle kare seçebilirsin.' if picks==[] else
                               'Analiz tamamlanamadı. Elle kare seçebilirsin.')
                return
            note.configure(text=f'{len(picks)} öneri · Önizlemek için dokun')
            for index,thumb in picks:
                photo=ImageTk.PhotoImage(thumb)
                option=tk.Button(strip,image=photo,compound='top',text=f'{index/fps:.2f} sn',
                                 bg='#302447',fg='white',command=lambda i=index:slider.set(i))
                option.image=photo
                option.pack(side='left',padx=3)
        threading.Thread(target=scan,daemon=True).start()
        dialog.after(100,display)

    def choose(i):
        nonlocal active_plan
        path=filedialog.askopenfilename(filetypes=[('Medya','*.jpg *.jpeg *.png *.webp' if i else '*.mp4')])
        if not path:return
        try:
            if not i:
                duration(path)
                if isinstance(files[1],Image.Image):files[1]=""
                active_plan=None
            files[i]=path
            info.set(' · '.join(Path(p).name for p in files if p)+(' · '+str(duration(files[0]))+' sn' if files[0] else ''))
            for v in checks:v.set(False)
        except Exception as e:messagebox.showerror('Seçim',str(e))
    button('1  Video seç',lambda:choose(0))
    covers=tk.Frame(root,bg='#171326')
    covers.pack()
    tk.Button(covers,text='2  Videodan kapak seç',command=pick_frame,bg='#c6abff').pack(side='left')
    tk.Button(covers,text='Dosyadan seç',command=lambda:choose(1)).pack(side='left')
    button('Videoyu izle',watch)
    tk.Label(root,textvariable=info,wraplength=410).pack()
    checks=[]
    for text in ['Video, kişi ve kapak için kullanım iznim var','Kombin aralığını ve geçişi test ettim']:
        v=tk.BooleanVar()
        checks.append(v)
        tk.Checkbutton(root,text=text,variable=v).pack(anchor='w',padx=20,pady=3)
    records=[]
    listing=tk.Listbox(root,width=63,height=7)
    def refresh():
        records.clear()
        listing.delete(0,'end')
        for file in sorted(ROOT.glob('*')):
            if file.suffix not in ('.draft','.json'):continue
            try:
                item=json.loads(file.read_text(encoding='utf8'))
                listing.insert('end',('Yerel yayında' if file.suffix=='.json' else 'Taslak')+' · '+item['title']+' · '+str(item['tokens'])+' jeton')
                records.append(file)
            except (ValueError,KeyError,OSError):continue
    def create():
        try:
            save(title.get(),*[int(v.get()) for v in fields],*files,*[v.get() for v in checks],plan=active_plan)
            refresh()
            title.delete(0,'end')
            for v in checks:v.set(False)
        except Exception as e:messagebox.showerror('Kaydedilemedi',str(e))
    def change():
        if listing.curselection():
            file=records[listing.curselection()[0]]
            if file.suffix=='.draft' and not messagebox.askyesno('Yerel yayın','Bağlı demo cihazlarında video ve kapak gösterilsin mi?'):return
            try:toggle(ROOT,file)
            except Exception as e:messagebox.showerror('İşlem',str(e))
            refresh()
    button('3  Taslak oluştur',create)
    listing.pack(padx=18,pady=8)
    button('Seçili taslağı yerel yayına al / kaldır',change)
    label('Değişiklikten sonra telefonda Sunucudan yenile seç.')
    refresh()
    root.mainloop()
    if preview_dir:preview_dir.cleanup()


if __name__=='__main__':
    gui()
