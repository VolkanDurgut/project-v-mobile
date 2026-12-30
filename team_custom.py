"""Reusable local shot lists. No media, network or provider credentials."""
import json
from pathlib import Path
from itertools import accumulate


def checked(title, prompts, durations, cover):
    if not isinstance(title,str) or not 1<=len(title.strip())<=48:
        raise ValueError('Şablon adı 1–48 karakter olmalı.')
    if not isinstance(prompts,(list,tuple)) or not 1<=len(prompts)<=5 or any(
            not isinstance(p,str) or not 1<=len(p.strip())<=160 or not p.isprintable() for p in prompts):
        raise ValueError('Her kombin için 1–160 karakterlik hareket yaz.')
    if not isinstance(durations,(list,tuple)) or len(durations)!=len(prompts) or any(
            type(n) is not int or n<1 for n in durations) or sum(durations)>60:
        raise ValueError('Her sahne en az 1 tam saniye, toplam en fazla 60 saniye olmalı.')
    if type(cover) is not int or not 0<=cover<sum(durations)*24:
        raise ValueError(f'Kapak karesi 0–{sum(durations)*24-1} aralığında olmalı.')
    return title.strip(),tuple(p.strip() for p in prompts),tuple(durations),cover


def require_motion(prompts):
    missing=[str(i) for i,p in enumerate(prompts,1)
             if 'belirsiz' in p.casefold().replace(chr(775),'')]
    if missing:
        raise ValueError('Hareket seç veya açıklamayı değiştir. Kombin ' + ', '.join(missing))


def timeline(plan):
    title, prompts, times, cover=checked(*plan)
    ends=list(accumulate(times))
    lines=[f'{title} · {len(times)} kombin · {ends[-1]} sn · 24 fps',
           f'Kapak {cover}. kare · {cover/24:.2f} sn · Sessiz demo']
    for i,(end,n,prompt) in enumerate(zip(ends,times,prompts),1):
        lines.append(f'{i}.  {end-n}–{end} sn · En az {n+1} sn çekim · {prompt}')
    return '\n'.join(lines)


def read_plan(path):
    if Path(path).stat().st_size>16000:
        raise ValueError('Plan dosyası çok büyük.')
    data=json.loads(Path(path).read_text(encoding='utf8'))
    if not isinstance(data,dict) or data.get('format')!='project-v-cut-1':
        raise ValueError('Project V özel plan dosyası seç.')
    return checked(*(data.get(k) for k in ('title','prompts','seconds','cover')))


def write_plan(path,plan):
    title,prompts,times,cover=checked(*plan)
    with Path(path).open('x',encoding='utf8') as f:
        json.dump(dict(format='project-v-cut-1',title=title,prompts=prompts,seconds=times,cover=cover),
                  f,ensure_ascii=False,indent=2)


def draft_name(prompts):
    labels=('Dönüş','Yürüyüş','Omuz dönüşü','Eller yukarı','Eller aşağı','Poz değişimi')
    style=next((label for label in labels if any(p.startswith(label+' ·') for p in prompts)),None)
    return f'{len(prompts)} Kombin · {style or ("Stüdyo" if len(prompts)==1 else "Stil Geçişleri")}'


def cover_frame(times,previews=()):
    """Map a clear reference midpoint to the corresponding output scene at 24 fps."""
    if not times or any(type(t)!=int or t<1 for t in times) or sum(times)>60:
        raise ValueError('Önce sahne sürelerini düzelt.')
    import cv2
    import numpy as np
    scores=[]
    for i,(_,image) in enumerate(previews[:len(times)]):
        gray=np.asarray(image.convert('L'))
        contrast=gray.std()
        if 35<=gray.mean()<=220 and contrast>=12:
            sharpness=cv2.Laplacian(gray,cv2.CV_64F).std()
            scores.append((contrast+min(60,sharpness)*.5,-i))
    index=-max(scores)[1] if scores else max(range(len(times)),key=times.__getitem__)
    return 24*sum(times[:index])+12*times[index]


def references(path,data,times):
    """Sample the midpoint of each proposed source interval once. No file output."""
    import cv2
    from PIL import Image
    cap=cv2.VideoCapture(str(path))
    result=[]
    try:
        scale=data['seconds']/sum(times)
        for end,seconds in zip(accumulate(times),times):
            pos=min(data['frames']-1,int((end-seconds/2)*scale*data['fps']))
            if not cap.set(cv2.CAP_PROP_POS_FRAMES,pos):
                return []
            ok,frame=cap.read()
            if not ok:
                return []
            image=Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
            image.thumbnail((60,60))
            result.append((pos/data['fps'],image))
        return result
    except cv2.error:
        return []
    finally:
        cap.release()


def editor(parent, previous, use, previews=()):
    import tkinter as tk
    from tkinter import filedialog,messagebox
    win=tk.Toplevel(parent)
    win.title('Project V · Özel kurgu')
    win.transient(parent)
    win.configure(bg='#0d0a13')
    win.grab_set()
    win.bind('<Destroy>',lambda e:parent.grab_set() if e.widget==win and parent.winfo_viewable() else None)
    def label(text,r,c):
        tk.Label(win,text=text,bg='#0d0a13',fg='#eee4ff').grid(row=r,column=c,padx=6,pady=5,sticky='w')
    name=tk.StringVar(win)
    count=tk.IntVar(win,2)
    cover=tk.StringVar(win,'0')
    from PIL import ImageTk
    photos=[(at,ImageTk.PhotoImage(img,master=win)) for at,img in previews]
    cards=[]
    fields=[]
    summary=tk.Label(win,bg='#271b3b',fg='#cfb6ff',font=('Segoe UI',10,'bold'),pady=7)
    summary.grid(row=1,column=1,columnspan=3,sticky='ew',padx=(76,8))
    label('Şablon adı',0,0)
    tk.Entry(win,textvariable=name,width=46).grid(row=0,column=1)
    tk.Button(win,text='Ad öner',bg='#c6abff',command=lambda:name.set(
        draft_name([v.get() for v,_ in fields[:count.get()]]))).grid(row=0,column=3)
    label('Kombin',1,0)
    tk.OptionMenu(win,count,1,2,3,4,5).grid(row=1,column=1,sticky='w')
    label('Kaynak kare',2,0)
    label('Hareket açıklaması',2,1)
    label('Süre (sn)',2,2)
    label('Hızlı seçim',2,3)
    issues=tk.Label(win,bg='#0d0a13',fg='#ffd18c',wraplength=620)
    issues.grid(row=10,columnspan=4,pady=4)
    cover_info=tk.Label(win,bg='#0d0a13',fg='#c6abff')
    cover_info.grid(row=8,column=1,sticky='e')
    choices={'Bakış':'Başını hafifçe kaldır ve kameraya bak.',
             'Omuz':'Bir omzunu öne çevir, sonra merkeze dön.',
             'Eller':'İki elini göğüs hizasına kaldır, avuçlarını kameraya çevir.',
             'Geri adım':'Bir adım geri çekil ve dengeni koru.',
             'Final':'Ağırlığını tek ayağına ver ve son pozu koru.'}
    def replace(field,value):
        field.delete(0,'end')
        field.insert(0,value)
        field.icursor(0)
        field.xview_moveto(0)
    hint=tk.Label(win,bg='#0d0a13',fg='#bfb4cf')
    hint.grid(row=11,columnspan=4)
    menus=[]
    rows=[]
    for i in range(5):
        card=tk.Label(win,compound='left',bg='#261e38',fg='#ede4ff',padx=7,pady=3,justify='left')
        card.grid(row=3+i,column=0,pady=2,padx=6,sticky='ew')
        cards.append(card)
        values=(tk.StringVar(win),tk.StringVar(win))
        fields.append(values)
        style=dict(bg='#211b30',fg='white',insertbackground='white',relief='flat',font=('Segoe UI',10))
        prompt=tk.Entry(win,width=50,textvariable=values[0],**style)
        seconds=tk.Entry(win,width=7,textvariable=values[1],justify='center',**style)
        seconds.insert(0,'4')
        prompt.grid(row=3+i,column=1,pady=3,ipady=8,sticky="ew")
        seconds.grid(row=3+i,column=2,padx=8,ipady=8)
        button=tk.Menubutton(win,text='Hareket seç ▾',bg='#c6abff')
        menu=tk.Menu(button,tearoff=False)
        button.configure(menu=menu)
        for key,value in choices.items():
            menu.add_command(label=key,command=lambda p=prompt,v=value:replace(p,v))
        button.grid(row=3+i,column=3,padx=6)
        menus.append(button)
        rows.append((prompt,seconds))
    def refresh(*args):
        n=count.get()
        total=ready=0
        missing=[]
        invalid=[]
        try: frame=int(cover.get())
        except ValueError: frame=-1
        scene=None
        valid=True
        for i,(prompt,seconds) in enumerate(rows):
            for widget in (cards[i],prompt,seconds,menus[i]):
                if i<n:widget.grid()
                else:widget.grid_remove()
            menus[i].config(state='normal' if i<n else 'disabled')
            if i>=n:continue
            value=fields[i][0].get().strip()
            try:
                require_motion([value])
                ok=bool(value and fields[i][0].get().isprintable() and len(value)<=160)
            except ValueError:
                ok=False
            ready+=int(ok)
            if not ok:missing.append(str(i+1))
            try: duration=int(fields[i][1].get())
            except ValueError: duration=0
            if duration<1:invalid.append(str(i+1))
            if total*24<=frame<(total+duration)*24:scene=i+1
            valid=valid and duration>0
            span=f'{total}–{total+duration} sn' if valid else 'Süre?'
            total+=duration
            at,image=photos[i] if i<len(photos) else (None,'')
            source=f'  {at:.1f} sn' if at is not None else ''
            cards[i].configure(image=image,text=f'  {i+1:02d}{source}\n  Kurgu {span}',
                               fg='#97e9cb' if ok and duration>0 else '#ffd18c')
            menus[i].configure(text='Değiştir ▾' if ok else 'Hareket seç ▾',bg='#c6abff' if ok else '#ffd18c')
        problems=[]
        if not 1<=len(name.get().strip())<=48:problems.append('Ad 1–48 karakter olmalı')
        if missing:problems.append('Hareketi düzenle ('+', '.join(missing)+')')
        if invalid:problems.append('Tam saniye gir ('+', '.join(invalid)+')')
        elif total>60:problems.append('Toplam süreyi 60 sn veya altına indir')
        elif scene is None:problems.append(f'Kapak 0–{24*total-1} arasında olmalı')
        cover_info.config(text=f'Kombin {scene} · {frame/24:.2f} sn' if valid and scene else 'Kapak bekleniyor')
        state='Kontrol gerekli' if problems else 'Kurguya hazır'
        issues.config(text='  ·  '.join(problems) or 'Plan alanları tamam. Geçişleri ve kapağı görsel olarak kontrol et.',
                      fg='#ffd18c' if problems else '#97e9cb')
        length=f'{total} sn' if valid else 'Süre eksik'
        summary.config(text=f'{ready}/{n} hareket   ·   {length}   ·   {state}')
        hint.config(text='Kaynak kareleri ilk öneriye aittir. Süre değişince kurgu aralığı güncellenir.'
                    if photos else 'Kaynak önizlemesi yok. Hareket ve süreleri elle düzenleyebilirsin.')
    for var in [name,count,cover,*[v for pair in fields for v in pair]]:
        var.trace_add('write',refresh)
    refresh()
    label('Kapak karesi',8,0)
    tk.Entry(win,textvariable=cover,width=8).grid(row=8,column=1,sticky='w')
    def recommend():
        try:
            times=[int(v.get()) for _,v in fields[:count.get()]]
            cover.set(str(cover_frame(times,previews if photos else ())))
        except ValueError:
            messagebox.showerror('Kapak','Önce sahne sürelerini düzelt.',parent=win)
    tk.Button(win,text='Kapak öner',bg='#c6abff',command=recommend).grid(row=8,column=3)
    label('24 kare = 1 sn. Kapak, çıktı videosundaki kare numarasıdır.',9,1)
    def fill(plan):
        title,texts,times,frame=plan
        name.set(title)
        cover.set(frame)
        count.set(5)
        for i,(prompt,seconds) in enumerate(rows):
            prompt.delete(0,'end')
            seconds.delete(0,'end')
            prompt.insert(0,texts[i] if i<len(texts) else '')
            seconds.insert(0,times[i] if i<len(times) else 4)
        count.set(len(times))
    if previous:fill(previous)
    def action(mode):
        try:
            if mode=='load':
                path=filedialog.askopenfilename(parent=win,filetypes=[('Özel plan','*.vcut.json')])
                if path:
                    saved=read_plan(path)
                    for card in cards:card.configure(image='')
                    photos.clear()
                    fill(saved)
                return
            active=rows[:count.get()]
            try:
                times=[int(s.get()) for _,s in active]
                frame=int(cover.get())
            except ValueError:
                raise ValueError('Süre ve kapak karesi için tam sayı gir.') from None
            plan=checked(name.get(),[p.get() for p,_ in active],times,frame)
            if mode=='use':require_motion(plan[1])
            if mode=='copy':
                text=prompt_text(plan)
                if messagebox.askokcancel('Üretim metinlerini kopyala',text,parent=win):
                    parent.clipboard_clear()
                    parent.clipboard_append(text)
            elif mode=='save':
                path=filedialog.asksaveasfilename(parent=win,initialfile='plan.vcut.json',defaultextension='.vcut.json')
                if path:write_plan(path,plan)
            elif messagebox.askokcancel('Geçişleri kontrol et',timeline(plan),parent=win):
                use(plan)
                win.destroy()
        except FileExistsError:
            messagebox.showerror('Plan','Dosya zaten var. Yeni ad seç.',parent=win)
        except (OSError,ValueError,RecursionError) as error:
            messagebox.showerror('Plan',str(error),parent=win)
    bar=tk.Frame(win,bg='#0d0a13')
    bar.grid(row=12,columnspan=4,pady=12)
    for key,text in [('load','Plan aç'),('save','Yeni dosyaya kaydet'),('copy','Metinleri kopyala'),('use','Geçişleri incele ve uygula')]:
        tk.Button(bar,text=text,bg='#c6abff',command=lambda k=key:action(k)).pack(side='left',padx=4)

def direction_hint(data,start,end,scale):
    previous=None
    best=0
    hint='Belirsiz · Hareket seç'
    for a,b,label in data.get('cues',()):
        if not label or a*scale<start or b*scale>end:
            previous=None
            continue
        if previous!=(a,label):
            first=a
            count=0
        previous=(b,label)
        count+=1
        if count>=2 and b-first>best:
            best=b-first
            hint=f'Belirsiz · {first:.1f} sn merkez {label}'
    return hint


def suggest(data, title=None):
    """Map source boundaries to whole seconds, grouping adjacent short shots."""
    import math
    from team_pose import ACTIONS
    actions={**ACTIONS,
        'Dönüş':'Dönüş · Omzunu kameraya yaklaştır, çeyrek tur dön ve dur.',
        'Yürüyüş':'Yürüyüş · Kameraya doğru kısa bir adım at, bakışını sabitle.',
        'Poz değişimi':'Poz değişimi · Ağırlığını diğer ayağına ver ve omuzlarını çevir.',
        'Belirsiz':'Belirsiz'
    }
    shots=data['motion']
    length=data['seconds']
    if not shots or not 0<length<=121:
        raise ValueError('Geçerli bir hareket analizi gerekli.')
    total=max(1,min(60,math.floor(length+.5)))
    scale=total/length
    edges=sorted({0,total,*(math.floor(end*scale+.5) for _,end,_ in shots[:-1])})
    # Keep visible changes first. With weak evidence retain the rhythm heuristic.
    weights={}
    for (_,end,_),score in zip(shots[:-1],data.get('color_scores',[])):
        edge=math.floor(end*scale+.5)
        if 0<edge<total and score>=15:
            weights[edge]=max(weights.get(edge,0),score)
    if weights:
        for edge in edges[1:-1]:
            if edge not in weights and any(abs(edge-k)<=1 for k in weights):
                edges.remove(edge)
    while len(edges)>6:
        del edges[min(range(1,len(edges)-1),key=lambda i:(weights.get(edges[i],0),edges[i+1]-edges[i-1]))]
    prompts=[]
    durations=[]
    for start,end in zip(edges,edges[1:]):
        votes={}
        for a,b,label in shots:
            overlap=min(b*scale,end)-max(a*scale,start)
            if overlap>0:
                votes[label]=votes.get(label,0)+overlap
        dominant=max(votes,key=votes.get,default='Belirsiz')
        if votes.get(dominant,0)<=(end-start)*.5:
            dominant='Belirsiz'
        if dominant=='Belirsiz':
            # Retain minority pose evidence for review, never as a confirmed action.
            candidates=[(min(b,end/scale)-max(a,start/scale),max(a,start/scale),label)
                        for a,b,label in shots if label in ACTIONS and a*scale<end and b*scale>start]
            wrists=[(t,label) for i,(t,label) in data.get('wrist_hints',{}).items()
                    if i not in data.get('decisions',{}) and start<=t*scale<end]
            if wrists:
                at,label=wrists[0]
                prompts.append(f'Belirsiz · {at:.1f} sn · {label}?')
            elif candidates:
                _,at,label=max(candidates)
                prompts.append(f'Belirsiz · {at:.1f} sn · {label}?')
            else:
                prompts.append(direction_hint(data,start,end,scale))
        else:
            prompts.append(actions[dominant])
        durations.append(end-start)
    return checked((title or '').strip()[:48] or draft_name(prompts),prompts,durations,cover_frame(durations))


def prompt_text(plan):
    _,prompts,times,_=checked(*plan)
    require_motion(prompts)
    return '\n\n'.join(
        f'Kombin {i} · Hedef {seconds} sn. Kurgu {sum(times[:i-1])}–{sum(times[:i])} sn. Onaylı kombin görselini kullan. '
        f'Dikey 9:16, sabit kamera, tek yetişkin, tam boy. {action} '
        f'{("İlk karede dengeli bir pozla başla." if i==1 else "Önceki klibin bitiş pozuyla başla. Kadrajı ve ışığı koru.")} '
        f'{("Son pozu kısa süre koru." if i==len(times) else "Geçiş için son karede hareketi yavaşlat.")} '
        'Yüz ve kıyafet ayrıntıları sabit kalsın. Eller ve ayaklar kadrajda. Yazı, logo ve ses yok.'
        for i,(action,seconds) in enumerate(zip(prompts,times),1))
