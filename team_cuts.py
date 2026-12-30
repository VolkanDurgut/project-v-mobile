"""Team-only silent lookbook edits from ordered, user-supplied footage."""
from pathlib import Path
from tempfile import TemporaryDirectory
import cv2
from team_studio import duration

# title, shooting prompts, seconds per cut, cover frame
PLANS = [
    ('Avlu Dönüşü', ('Açık renk kombinle sağa dön. Son yarım saniyede omzun kameraya dönük olsun.',
                      'Koyu kombinle aynı omuz açısından başla. Dönüşü tamamla ve kameraya bak.'), 4, 42),
    ('Üç Durak', ('Sokak stiliyle soldan merkeze yürü.', 'Ofis kombiniyle aynı noktada çantanı omzuna al.',
                 'Gece kombiniyle aynı noktadan sağa çık.'), 3, 108),
    ('Işık Yürüyüşü', ('Yandan ışık alan koridorda kameraya doğru üç adım at. Dur ve hafifçe yana dön.',), 6, 96)
]


def cut(plan, sources, folder):
    from team_custom import checked, require_motion
    title, prompts, times, cover = plan
    if type(times) is int:
        times = (times,)*len(prompts)
    _, prompts, times, cover = checked(title,prompts,times,cover)
    require_motion(prompts)
    files = [Path(x).resolve() for x in sources]
    if len(files) != len(prompts) or len(set(files)) != len(files):
        raise ValueError('Her çekim için ayrı bir klip seç.')
    out = Path(folder)/'preview.mp4'
    image = Path(folder)/'cover.jpg'
    if out.exists() or image.exists():
        raise ValueError('Yeni çalışma klasörü gerekli.')
    writer = cv2.VideoWriter(str(out), cv2.CAP_MSMF, cv2.VideoWriter_fourcc(*'H264'), 24, (540,960))
    try:
        if not writer.isOpened():
            raise ValueError('H.264 kodlayıcı açılamadı.')
        for index, path in enumerate(files):
            seconds = times[index]
            if not path.is_file() or path.suffix.lower() not in ('.mov','.mp4','.m4v'):
                raise ValueError('Yerel MOV, MP4 veya M4V seç.')
            cap = cv2.VideoCapture(str(path))
            try:
                rate = cap.get(cv2.CAP_PROP_FPS)
                if not 23.9 <= rate <= 120:
                    raise ValueError('Sabit 24–120 fps çekim seç.')
                pos = -1
                for frame in range(seconds*24):
                    target = round((.5+frame/24)*rate)
                    while pos < target:
                        if not cap.grab():
                            raise ValueError(f'{index+1}. çekim kısa. En az {seconds+1} sn gerekli.')
                        pos += 1
                    ok, img = cap.retrieve()
                    if not ok or abs(img.shape[1]/img.shape[0]-9/16)>.005:
                        raise ValueError('Dikey 9:16 çekim gerekli.')
                    img = cv2.resize(img,(540,960),interpolation=cv2.INTER_AREA)
                    writer.write(img)
                    if sum(times[:index])*24+frame == cover:
                        image.write_bytes(cv2.imencode('.jpg',img)[1].tobytes())
                while pos+1 < round((seconds+1)*rate):
                    if not cap.grab():
                        raise ValueError(f'{index+1}. çekim kısa. En az {seconds+1} sn gerekli.')
                    pos += 1
            finally:
                cap.release()
    finally:
        writer.release()
    if duration(out) != sum(times) or not image.is_file():
        raise ValueError('Kurgu doğrulanamadı.')
    return out,image


def package_plan(path):
    import json
    path = Path(path)
    if not path.name.lower().endswith('.vpack.json') or path.stat().st_size > 2_000_000:
        raise ValueError('Geçerli bir .vpack.json dosyası seç.')
    try:
        item = json.loads(path.read_text(encoding='utf8'))
    except (ValueError, RecursionError):
        raise ValueError('Paket okunamadı.') from None
    return validate_package(item)


def validate_package(item):
    from team_rhythm import production_package
    try:
        index = [p[0] for p in PLANS].index(item['plan'])
        title = item['catalog']['title']
        if not isinstance(title,str) or not 1<=len(title.strip())<=48:
            raise ValueError
        if type(item['sample']) is not bool or item['publish'] is not False:
            raise ValueError
        expected = production_package({},index,title,item['sample'])
        for key in ('version','liveLimit','inputs','clips','fps','coverFrame','catalog'):
            if item[key]!=expected[key]:
                raise ValueError
    except (ValueError,KeyError,TypeError,RecursionError):
        raise ValueError('Paket uyumsuz. Taslakta adı ve planı kontrol edip paketi yeniden oluştur.') from None
    return index,title,item['sample']


def open_plans(root, apply, *, initial=None, suggested=None):
    import tkinter as tk
    from tkinter import filedialog, messagebox
    from concurrent.futures import ThreadPoolExecutor
    package = validate_package(initial) if initial is not None else None
    win = tk.Toplevel(root)
    if package or suggested:
        win.bind('<Destroy>',lambda e:root.grab_set() if e.widget==win and root.winfo_viewable() else None)
    win.title('Project V · Çekim planları')
    win.transient(root)
    win.grab_set()
    win.configure(bg='#100d19')
    selection = tk.IntVar(win,0)
    text = tk.StringVar(win)
    if package: selection.set(package[0])
    custom = None
    def load():
        nonlocal package, custom
        path=filedialog.askopenfilename(parent=win,title='Üretim paketi',filetypes=[('Project V','*.vpack.json')])
        if not path:return
        try:
            package=package_plan(path)
        except (OSError,ValueError) as exc:
            messagebox.showerror('Paket',str(exc),parent=win)
            return
        custom=None
        selection.set(package[0])
        describe()
    from team_custom import timeline, require_motion
    def use(plan):
        nonlocal package, custom
        package=None
        custom=plan
        selection.set(-1)
        summary='\n'.join(line if len(line)<=48 else line[:47]+'…' for line in timeline(plan).splitlines())
        text.set(summary+'\nDikey 9:16 çek. Her iki uçta yarım saniye pay bırak.')
    def customize():
        from team_custom import editor
        editor(win,custom,use)
    def manual():
        nonlocal package, custom
        custom=None
        package=None
        describe()
    def describe():
        name, prompts, seconds, _ = PLANS[selection.get()]
        header=''
        if package:
            kind='Örnek plan' if package[2] else 'Üretim paketi'
            header=f'{kind} · {package[1]}\n'
        if initial is not None:
            header+='Kurgu bitince plan kapanır ve stüdyo formu yenilenir. Taslağı saklamak için önce geri dönüp kaydet.\n'
        text.set(header+f'{len(prompts)} kombin · {len(prompts)*seconds} sn · Sessiz demo\n\n'
                 f'Her çekim {seconds+1} sn veya uzun olsun. Dikey 9:16, sabit kamera. '
                 'Başta ve sonda yarım saniye pay bırak. Baş ve ayaklar kadrajda kalsın.\n\n'
                 + '\n\n'.join(f'{i+1}. {prompt}' for i,prompt in enumerate(prompts)))
    def begin():
        plan = custom or PLANS[selection.get()]
        if package:
            plan=(package[1],*plan[1:])
        try:
            require_motion(plan[1])
        except ValueError as error:
            messagebox.showerror('Plan',str(error),parent=win)
            return
        paths = []
        for i,prompt in enumerate(plan[1]):
            path = filedialog.askopenfilename(parent=win,title=f'{i+1}. {prompt}' if not custom else f'{i+1}. En az {plan[2][i]+1} sn · {prompt}',filetypes=[('Video','*.mp4 *.mov *.m4v')])
            if not path:return
            paths.append(path)
        import gc
        gc.collect()
        tmp = TemporaryDirectory()
        pool = ThreadPoolExecutor(max_workers=1)
        job = pool.submit(cut,plan,paths,tmp.name)
        pool.shutdown(wait=False)
        win.protocol('WM_DELETE_WINDOW',lambda:None)
        for widget in win.winfo_children():
            if isinstance(widget,(tk.Button,tk.Radiobutton)):widget.config(state='disabled')
        text.set('Klipler birleştiriliyor…')
        def finish():
            if not job.done():
                win.after(100,finish)
                return
            try:
                files = job.result()
            except Exception as exc:
                tmp.cleanup()
                messagebox.showerror('Kurgu',str(exc),parent=win)
                win.destroy()
                return
            win.destroy()
            apply(plan,files,tmp)
        finish()
    if suggested:
        tk.Button(win,text="Taslağı düzenle veya kaydet",command=customize,bg="#c6abff").pack(pady=6)
    elif initial is None:
        tk.Button(win,text='Üretim paketi aç',command=load,bg='#c6abff',pady=6).pack(pady=6)
        tk.Button(win,text='Özel plan oluştur veya aç',command=customize,bg='#c6abff',pady=6).pack(pady=4)
        for i,plan in enumerate(PLANS):
            tk.Radiobutton(win,text=plan[0],variable=selection,value=i,command=manual,indicatoron=False,
                           bg='#322740',fg='white',selectcolor='#66488e',pady=9).pack(fill='x',padx=18,pady=3)
    tk.Label(win,textvariable=text,wraplength=400,justify='left',fg='white',bg='#100d19').pack(padx=20,pady=16)
    tk.Button(win,text='İzinli çekimleri sırayla seç',command=begin,bg='#c6abff',pady=8).pack(pady=12)
    if suggested:
        use(suggested)
        customize()
    else:
        describe()
