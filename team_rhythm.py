"""Local edit rhythm to original image-to-video directions. No uploads."""
from pathlib import Path
from statistics import median
from team_cuts import PLANS
from team_motion import inspect
from team_motion_review import custom_range

STYLES = [
    ('Kiremit kemerli avlu, sabit kamera, sabah ışığı.',
     ('Önden başla. Sağa doğru yavaşça çeyrek tur dön. Dördüncü saniyede sağ omzun kameraya yakınken dur.',
      'Sağ omuz kameraya yakın başla. Öne dön, kemeri düzelt ve son saniyede bakışını kameraya çevir.')),
    ('Kobalt mavi stüdyo, mat zemin, önden sabit kamera.',
     ('Soldan merkeze iki kısa adım at. Üçüncü saniyede ayaklarını birleştir.',
      'Merkezde dur, sağ elinle yakana dokun ve elini indir.',
      'Merkezde başla, başını sağa çevir ve sağa doğru iki adım at.')),
    ('Taş duvarlı sade bir koridor, sağdan gelen tek ışık, sabit geniş kadraj.',
     ('Işık çizgisini geçerek kameraya doğru üç sakin adım at. Altıncı saniyede durup hafifçe yana dön.',))
]


def rhythm(data):
    fps = data['fps']
    times = [0, *(f/fps for f in data['cuts']), data['seconds']]
    lengths = [b-a for a,b in zip(times,times[1:])]
    typical = median(lengths)
    choice = 2 if not data['cuts'] or typical >= 5 else 1 if typical <= 3.25 else 0
    durations = {}
    for a,b,label in data.get('motion',[]):
        if label!='Belirsiz':
            durations[label] = durations.get(label,0)+b-a
    if durations and max(durations.values()) > data['seconds']*.5:
        choice = {'Dönüş':0,'Poz değişimi':1,'Yürüyüş':2}.get(max(durations,key=durations.get),choice)
    return choice, typical


def production_package(data, index, idea, sample):
    title, shots, seconds, cover = PLANS[index]
    scene, actions = STYLES[index]
    count = len(shots)
    if len(actions)!=count or not 1<=count<=5:
        raise ValueError('Kombin sayısı ve hareketler uyuşmuyor.')
    name = (idea or '').strip() or title
    total = seconds*count
    clips = []
    for i,action in enumerate(actions):
        clips.append(dict(look=i+1, generateSeconds=5 if seconds<=4 else 10,
            trimSeconds=[.5,.5+seconds], outputFrames=[i*seconds*24,(i+1)*seconds*24],
            prompt=f'Kombin {i+1} için onaylı tam boy görseli kullan. Dikey 9:16. {scene} '
                   f'Tek yetişkin, tam boy. {action} Yüz, kumaş ve renkler sabit kalsın. '
                   'Eller ve ayakkabılar kadrajda olsun. Yazı, logo ve ses yok.'))
    pending = ['Jeton fiyatı (1–100)', 'Son MP4 (en fazla 50 MB)', 'Kapak', 'Kullanım izni', 'Üretim testi']
    if sample:pending.insert(0,'Örnek klip yerine izinli çekim')
    if len(name)>48:pending.insert(0,'Adı 48 karaktere kısalt')
    if not 1<=total<=60:pending.insert(0,'Süreyi 1–60 saniye aralığına getir')
    if len(data.get('decisions',{}))<len(data.get('motion',[])):
        pending.insert(0,'Bölüm kontrollerini tamamla')
    return dict(version=1,plan=title,sample=sample,publish=False,liveLimit=0,
                inputs=dict(selfies=1,looks=count),clips=clips,fps=24,coverFrame=cover,
                catalog=dict(title=name,min=count,max=count,seconds=total,tokens=None),
                pending=pending,decisions=data.get('decisions',{}))


def brief(data, index):
    suggested, typical = rhythm(data)
    title, prompts, seconds, _ = PLANS[index]
    clips = production_package(data,index,None,False)['clips']
    marks = ', '.join(f'{i/data["fps"]:.2f}' for i in data['cuts'][:10]) or 'yok'
    lines = [f"Kaynak {data['seconds']:.2f} sn · Tahmini kesim sayısı {len(data['cuts'])}",
             f'Kesim adayları (sn, ilk 10) · {marks}',
             f'Ortanca plan {typical:.2f} sn · Öneri {PLANS[suggested][0]}',
             'Flaş ve kamera hareketi yanıltabilir. Yumuşak geçişler kaçabilir.',
             '',f'Hazır plan · {title} · {len(prompts)} kombin · {len(prompts)*seconds} sn çıktı',
             'Her klipte aynı kişinin onaylı tam boy kombin görselini kullan.',
             'Kaynak videoyu yükleme. Aşağıdaki hareketler ekip önerisidir.']
    if data.get('motion'):
        from team_custom import suggest
        selected=custom_range(data)
        plan=suggest(selected)
        markers=[f'{cut/data["fps"]:.2f}' for cut,score in zip(selected['cuts'],data.get('color_scores',[])) if score>=15]
        if markers:
            lines.insert(1,'Renk geçişleri (sn) · '+', '.join(markers[:10])+' · Kombini doğrula')
        lines.insert(1,f"Özel taslak · {selected['seconds']:.2f} sn seçildi → {len(plan[1])} kombin · {sum(plan[2])} sn")
    if data.get('keep',0) and data['keep']<len(data['motion']):
        lines.insert(3,f"Özel taslak · İlk {data['keep']} bölüm · {custom_range(data)['seconds']:.2f} sn")
    if data.get('motion'):
        lines[3:3] = ['Hareket tahmini · İlk 10 bölüm · Elle doğrula'] + [
            f'{a:.1f}–{b:.1f} sn  {label}' for a,b,label in data['motion'][:10]]
    if data.get('decisions'):
        edits = data['decisions']
        lines[3:3] = [f'Ekip kontrolü · {len(edits)}/{len(data["motion"])} bölüm'] + [
            f'{i+1}. bölüm · {data["original"][i][2]} → {edits[i]}' for i in sorted(edits)]
    for i,clip in enumerate(clips):
        lines.extend(['',f"Kombin {i+1} · {clip['generateSeconds']} sn üret · kurguda {i*seconds}–{(i+1)*seconds} sn",
                      clip['prompt']])
    lines.extend(['',f'Kurgu · Her klibin 0,5–{seconds},5 sn aralığı kullanılır.',
                  'Kesimde omuz ve ayak konumunu kontrol et. Yalnızca metin hazırlandı.'])
    return '\n'.join(lines)


def fingerprint(path):
    import hashlib
    h = hashlib.sha256()
    with open(path,'rb') as stream:
        for chunk in iter(lambda:stream.read(1024*1024),b''):
            h.update(chunk)
    return h.hexdigest()


def open_rhythm(root, *, idea=None, apply=None):
    import tkinter as tk
    from tkinter import filedialog, messagebox
    from concurrent.futures import ThreadPoolExecutor
    win = tk.Toplevel(root)
    win.title('Project V · Kurgu ritmi')
    win.transient(root)
    win.grab_set()
    win.configure(bg='#100d19')
    data = None
    import json
    from tempfile import NamedTemporaryFile
    from team_motion_review import LABELS, reviewed
    sample_path = Path(__file__).parent/'mobile/clips/weekly.mp4'
    source = ''
    digest = None
    source_path = None
    note = tk.StringVar(win,'Fikir · '+idea if idea else 'Taslaklar videoyu içermez.')
    tk.Label(win,textvariable=note,wraplength=540,bg='#100d19',fg='#c6abff').pack()
    if idea:
        win.bind('<Destroy>',lambda e:root.grab_set() if e.widget==win and root.winfo_viewable() else None)
    selection = tk.IntVar(win,0)
    def plan_text():
        header=f'Fikir · {idea}\nKaynak · {source}\n\n' if idea else ''
        return header+brief(data,selection.get())
    def display():
        if data is None:return
        box.config(state='normal')
        box.delete('1.0','end')
        pack_btn.config(state='normal')
        if apply:
            cut_btn.config(state='normal')
            auto_btn.config(state='normal')
            restore_btn.config(state='normal' if data.get('keep',len(data['motion']))<len(data['motion']) else 'disabled')
        box.insert('1.0',plan_text())
        box.config(state='disabled')
    def choose(sample=False):
        import os
        use_pose = True
        if os.environ.get('PROJECT_V_POSE_MODEL'):
            use_pose = messagebox.askyesnocancel('Analiz yöntemi',
                'MediaPipe yerel çalışır ancak kullanım verileri için ağ bağlantısı deneyebilir.\n'
                'Evet · Eklem takibiyle analiz et\nHayır · MediaPipe olmadan standart analiz yap',
                parent=win)
            if use_pose is None:return
        path = sample_path if sample else filedialog.askopenfilename(
            parent=win,title='İzinli video · En fazla 120 sn', filetypes=[('Video','*.mp4 *.mov *.m4v')])
        if not path:return
        nonlocal data, source, digest
        source = 'Örnek klip · prova' if sample else 'Yerel çekim'
        data = None
        save_btn.config(state='disabled')
        pack_btn.config(state='disabled')
        if apply:
            cut_btn.config(state='disabled')
            auto_btn.config(state='disabled')
        review.config(state='disabled')
        for w in buttons:w.config(state='disabled')
        box.config(state='normal')
        box.delete('1.0','end')
        box.insert('1.0','Görüntüler yerel olarak inceleniyor…')
        box.config(state='disabled')
        # Release old Tk cycles on the UI thread before starting video analysis.
        import gc
        gc.collect()
        pool = ThreadPoolExecutor(max_workers=1)
        def analyze():
            return (inspect(path) if use_pose else inspect(path,pose_enabled=False)),fingerprint(path)
        job = pool.submit(analyze)
        pool.shutdown(wait=False)
        def done():
            nonlocal data,digest,source_path
            if not job.done():
                win.after(120,done)
                return
            for w in buttons:w.config(state='normal')
            try:
                data,digest = job.result()
                source_path=path
                save_btn.config(state='normal')
                note.set(('Fikir · '+idea if idea else source)+' · '+data.get('pose_status',''))
                if data.get('keep'):
                    note.set(note.get()+f" · Olası kapanış {custom_range(data)['seconds']:.2f} sn sonrasında özel taslaktan çıkarıldı. Tüm videoyu kullan ile geri al.")
                elif data.get('dark_end'):
                    note.set(note.get()+' · Karanlık son bölüm, kapanış kartı olabilir. Süreyi kontrol et.')
                if data.get('zoom_shots'):
                    note.set(note.get()+' · Olası kamera yakınlaşması veya uzaklaşması. Bölümler '+', '.join(str(i+1) for i in data['zoom_shots'][:8]))
                review.config(state='normal',command=lambda:edit(path))
                selection.set(rhythm(data)[0])
                display()
            except Exception:
                box.config(state='normal')
                box.delete('1.0','end')
                box.config(state='disabled')
                messagebox.showerror('Analiz','Video okunamadı. En fazla 120 sn H.264 MP4 dene.',parent=win)
        done()
    top = tk.Frame(win)
    top.pack(pady=8)
    buttons=[]
    for title,fn in [('İzinli video seç',choose),('Örnekle dene',lambda:choose(True))]:
        b=tk.Button(top,text=title,command=fn,bg='#c6abff',padx=14,pady=6)
        b.pack(side='left')
        buttons.append(b)
    def edit(path):
        nonlocal source_path
        source_path=path
        from team_motion_review import review_motion
        def apply(result):
            nonlocal data
            data = result
            selection.set(rhythm(data)[0])
            display()
        review_motion(win,path,data,apply)
    review=tk.Button(top,text='Hareketleri incele',state='disabled',pady=6)
    review.pack(side='left')
    types=[('Project V','*.vplan')]
    def save_plan():
        if data is None:return
        path=filedialog.asksaveasfilename(parent=win,filetypes=types,defaultextension='.vplan')
        if not path:return
        if Path(path).suffix.lower()!='.vplan':
            messagebox.showerror('Taslak','Dosya uzantısı .vplan olmalı.',parent=win)
            return
        item=dict(version=1,idea=idea,sample=source.startswith('Örnek'),digest=digest,
                  plan=PLANS[selection.get()][0],fps=data['fps'],frames=data['frames'],
                  cuts=data['cuts'],labels=[r[2] for r in data.get('original',data['motion'])],
                  color_scores=data.get('color_scores',[]),
                  keep=data.get('keep',len(data['motion'])),decisions=data.get('decisions',{}))
        write_file(path,item,'Taslak kaydedildi')
    def export_package():
        if data is None:return
        item=production_package(data,selection.get(),idea,source.startswith('Örnek'))
        info=item['catalog']
        summary=f"{info['title']} · 1 selfie · {info['min']} kombin · {info['seconds']} sn"
        if not messagebox.askokcancel('Üretim paketi',summary+'\n\nKatalog için eksikler\n• '+
                '\n• '.join(item['pending'])+'\n\nYalnızca yerel paket kaydedilecek.',parent=win):return
        path=filedialog.asksaveasfilename(parent=win,filetypes=[('Project V JSON','*.vpack.json')],
                                          initialfile='plan.vpack.json',defaultextension='.vpack.json')
        if not path:return
        if not path.lower().endswith('.vpack.json'):
            messagebox.showerror('Paket','Dosya adı .vpack.json ile bitmeli.',parent=win)
            return
        write_file(path,item,'Paket kaydedildi')
    def write_file(path,item,label):
        temp=None
        try:
            with NamedTemporaryFile(dir=Path(path).parent,delete=False,mode='w',encoding='utf8') as f:
                temp=Path(f.name)
                json.dump(item,f,indent=2,ensure_ascii=False,allow_nan=False)
            temp.replace(path)
            note.set(label+' · '+Path(path).name)
        except (OSError,ValueError,TypeError):
            if temp:temp.unlink(missing_ok=True)
            messagebox.showerror('Kayıt','Dosya kaydedilemedi.',parent=win)
    def resume(sample,expected):
        path=sample_path if sample else filedialog.askopenfilename(parent=win,title='Aynı izinli çekimi seç',filetypes=[('Video','*.mp4 *.mov *.m4v')])
        if not path:return
        try:
            matches=fingerprint(path)==expected
        except OSError:
            matches=False
        if not matches:
            messagebox.showwarning('Taslak','Video eşleşmedi. Taslağı oluşturduğun çekimi seç.',parent=win)
            return
        edit(path)
    def load_plan():
        nonlocal idea,data,source,digest,source_path
        path=filedialog.askopenfilename(parent=win,filetypes=types)
        if not path:return
        try:
            if Path(path).stat().st_size>2000000:raise ValueError
            d=json.loads(Path(path).read_text(encoding='utf8'))
            if d['version']!=1 or type(d['sample']) is not bool:raise ValueError
            if d['idea'] is not None and not isinstance(d['idea'],str):raise ValueError
            index=[p[0] for p in PLANS].index(d['plan'])
            fps,frames,cuts=d['fps'],d['frames'],d['cuts']
            bounds=[0,*cuts,frames]
            if not 0<fps<=1000 or not 0<frames/fps<=121:raise ValueError
            if any(type(n)!=int for n in bounds) or bounds!=sorted(set(bounds)):raise ValueError
            if len(d['labels'])!=len(bounds)-1 or any(x not in LABELS for x in d['labels']):raise ValueError
            motion=[(a/fps,b/fps,x) for a,b,x in zip(bounds,bounds[1:],d['labels'])]
            restored=reviewed(dict(fps=fps,frames=frames,seconds=frames/fps,cuts=cuts,motion=motion),
                              {int(k):v for k,v in d['decisions'].items()})
            scores=d.get('color_scores',[])
            if not isinstance(scores,list) or len(scores) not in (0,len(cuts)) or any(type(s) is not int or not 0<=s<=100 for s in scores):
                raise ValueError
            restored['color_scores']=scores
            restored['keep']=d.get('keep',len(motion))
            custom_range(restored)
            expected=d['digest']
            if not isinstance(expected,str) or len(expected)!=64:raise ValueError
            brief(restored,index)
        except (OSError,ValueError,TypeError,KeyError,AttributeError,OverflowError,RecursionError):
            messagebox.showerror('Taslak','Geçersiz veya okunamayan taslak.',parent=win)
            return
        if data and not messagebox.askyesno('Taslak','Açık planın yerini bu taslak alsın mı?',parent=win):return
        source_path=None
        idea,data,digest=d['idea'],restored,expected
        source='Örnek klip · prova' if d['sample'] else 'Yerel çekim'
        selection.set(index)
        note.set('Taslak · '+(idea or Path(path).name)+' · Kayıtlı hareketler. Yeni analiz için İzinli video seç.')
        review.config(state='normal',command=lambda:resume(d['sample'],expected))
        save_btn.config(state='normal')
        display()
    load_btn=tk.Button(top,text='Taslak aç',command=load_plan,pady=6)
    load_btn.pack(side='left')
    buttons.append(load_btn)
    save_btn=tk.Button(top,text='Taslağı kaydet',command=save_plan,state='disabled',pady=6)
    save_btn.pack(side='left')
    pack_btn=tk.Button(top,text='Üretim paketi',command=export_package,state='disabled',pady=6,bg='#c6abff')
    pack_btn.pack(side='left')
    row=tk.Frame(win)
    row.pack()
    for i,plan in enumerate(PLANS):
        tk.Radiobutton(row,text=plan[0],variable=selection,value=i,command=display).pack(side='left')
    box=tk.Text(win,width=68,height=21,wrap='word',bg='#21192f',fg='white',padx=12,pady=12,font=('Segoe UI',10))
    box.pack(padx=12,pady=10,expand=True,fill='both')
    box.insert('1.0','Bir video seç. Kurgu temposuna göre önerilen planı yukarıdan değiştirebilirsin.')
    box.config(state='disabled')
    def copy():
        if data is not None:
            win.clipboard_clear()
            win.clipboard_append(plan_text())
    def handoff(auto=False):
        if data is None:return
        from team_cuts import open_plans
        def done(plan, files, tmp):
            win.destroy()
            apply(plan, files, tmp)
        try:
            if auto:
                from team_custom import suggest
                from team_custom import editor
                selected=custom_range(data)
                if selected['seconds']<1 and selected is not data:
                    answer=messagebox.askyesnocancel('Çok kısa seçim',
                        f"Yalnızca {selected['seconds']:.2f} sn seçildi. Tüm videoyu kullanmak ister misin?\n"
                        "Evet · Tüm video      Hayır · Seçimi 1 saniyeye yuvarla",parent=win)
                    if answer is None:return
                    if answer:
                        restore()
                        selected=data
                plan=suggest(selected,idea)
                summary=(f"{len(selected['motion'])} bölüm → {len(plan[1])} kombin önerisi · {sum(plan[2])} sn\n"
                         "Geçişler tam saniyeye yuvarlanır. Kısa bölümler birleşebilir. "
                         "60 sn üzerindeki süreler orantılı kısalır. Hareketleri ve kombin sayısını kontrol et. "
                         "Kurgu tamamlanınca analiz kapanır.")
                if messagebox.askokcancel('Videodan özel taslak',summary,parent=win):
                    def approved(result):
                        win.after_idle(lambda:open_plans(win,done,suggested=result))
                    from team_custom import references,cover_frame
                    previews=[]
                    if source_path:
                        try:
                            if fingerprint(source_path)==digest:
                                previews=references(source_path,selected,plan[2])
                        except OSError:
                            pass
                    if previews:
                        plan=(*plan[:3],cover_frame(plan[2],previews))
                    editor(win,plan,approved,previews)
            else:
                item=production_package(data,selection.get(),idea,source.startswith('Örnek'))
                open_plans(win,done,initial=item)
        except ValueError as exc:
            messagebox.showerror('Kurgu',str(exc),parent=win)
    def restore():
        if data is not None:
            data['keep']=len(data['motion'])
            note.set('Tüm video seçildi · '+data.get('pose_status',''))
            display()
    bar=win
    if apply:
        bar=tk.Frame(win,bg='#100d19')
        bar.pack()
        cut_btn=tk.Button(bar,text='Hazır planı kullan',command=handoff,state='disabled',bg='#c6abff')
        cut_btn.pack(side='right',padx=6)
        auto_btn=tk.Button(bar,text='Videodan özel taslak',command=lambda:handoff(True),state='disabled',bg='#c6abff')
        auto_btn.pack(side='right',padx=6)
        restore_btn=tk.Button(bar,text='Tüm videoyu kullan',command=restore,state='disabled')
        restore_btn.pack(side='right')
        buttons.append(restore_btn)
    tk.Button(bar,text='Hazır planı kopyala',command=copy,bg='#c6abff').pack(side='left' if apply else 'top',pady=6)
