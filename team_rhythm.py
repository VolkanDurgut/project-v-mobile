"""Local edit rhythm to original image-to-video directions. No uploads."""
from pathlib import Path
from statistics import median
from team_cuts import PLANS
from team_motion import inspect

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
        choice = {'Dönüş':0,'Poz değişimi':1,'Yürüyüş':2}[max(durations,key=durations.get)]
    return choice, typical


def brief(data, index):
    suggested, typical = rhythm(data)
    title, prompts, seconds, _ = PLANS[index]
    scene, actions = STYLES[index]
    duration = 5 if seconds <= 4 else 10
    marks = ', '.join(f'{i/data["fps"]:.2f}' for i in data['cuts'][:10]) or 'yok'
    lines = [f"Kaynak {data['seconds']:.2f} sn · Tahmini kesim sayısı {len(data['cuts'])}",
             f'Kesim adayları (sn, ilk 10) · {marks}',
             f'Ortanca plan {typical:.2f} sn · Öneri {PLANS[suggested][0]}',
             'Flaş ve kamera hareketi yanıltabilir. Yumuşak geçişler kaçabilir.',
             '',f'{title} · {len(prompts)} kombin · {len(prompts)*seconds} sn çıktı',
             'Her klipte aynı kişinin onaylı tam boy kombin görselini kullan.',
             'Kaynak videoyu yükleme. Aşağıdaki hareketler ekip önerisidir.']
    if data.get('motion'):
        lines[3:3] = ['Hareket tahmini · İlk 10 bölüm · Elle doğrula'] + [
            f'{a:.1f}–{b:.1f} sn  {label}' for a,b,label in data['motion'][:10]]
    if data.get('decisions'):
        edits = data['decisions']
        lines[3:3] = [f'Ekip kontrolü · {len(edits)}/{len(data["motion"])} bölüm'] + [
            f'{i+1}. bölüm · {data["original"][i][2]} → {edits[i]}' for i in sorted(edits)]
    for i, action in enumerate(actions):
        lines.extend(['',f'Kombin {i+1} · {duration} sn üret · kurguda {i*seconds}–{(i+1)*seconds} sn',
            f'Dikey 9:16. {scene} Tek yetişkin, tam boy. {action} '
            'Yüz, kumaş ve renkler sabit kalsın. Eller ve ayakkabılar kadrajda olsun. Yazı, logo ve ses yok.'])
    lines.extend(['',f'Kurgu · Her klibin 0,5–{seconds},5 sn aralığı kullanılır.',
                  'Kesimde omuz ve ayak konumunu kontrol et. Yalnızca metin hazırlandı.'])
    return '\n'.join(lines)


def open_rhythm(root, *, idea=None):
    import tkinter as tk
    from tkinter import filedialog, messagebox
    from concurrent.futures import ThreadPoolExecutor
    win = tk.Toplevel(root)
    win.title('Project V · Kurgu ritmi')
    win.transient(root)
    win.grab_set()
    win.configure(bg='#100d19')
    data = None
    source = ''
    if idea:
        tk.Label(win,text='Fikir · '+idea+'\nYalnızca fikir adı aktarıldı. Kendi izinli çekimini seç.',
                 wraplength=540,bg='#100d19',fg='#c6abff').pack(pady=5)
        win.bind('<Destroy>',lambda e:root.grab_set() if e.widget==win and root.winfo_viewable() else None)
    selection = tk.IntVar(win,0)
    def plan_text():
        header=f'Fikir · {idea}\nKaynak · {source}\n\n' if idea else ''
        return header+brief(data,selection.get())
    def display():
        if data is None:return
        box.config(state='normal')
        box.delete('1.0','end')
        box.insert('1.0',plan_text())
        box.config(state='disabled')
    def choose(sample=False):
        path = Path(__file__).parent/'mobile/clips/weekly.mp4' if sample else filedialog.askopenfilename(
            parent=win,title='İzinli video · En fazla 120 sn', filetypes=[('Video','*.mp4 *.mov *.m4v')])
        if not path:return
        nonlocal data, source
        source = 'Örnek klip · prova' if sample else 'Yerel çekim'
        data = None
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
        job = pool.submit(inspect,path)
        pool.shutdown(wait=False)
        def done():
            nonlocal data
            if not job.done():
                win.after(120,done)
                return
            for w in buttons:w.config(state='normal')
            try:
                data = job.result()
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
        from team_motion_review import review_motion
        def apply(result):
            nonlocal data
            data = result
            selection.set(rhythm(data)[0])
            display()
        review_motion(win,path,data,apply)
    review=tk.Button(top,text='Hareketleri incele',state='disabled',pady=6)
    review.pack(side='left')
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
    tk.Button(win,text='Planı kopyala',command=copy,bg='#c6abff').pack(pady=6)
