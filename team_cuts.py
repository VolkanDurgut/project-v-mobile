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
    _, prompts, seconds, cover = plan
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
                    if index*seconds*24+frame == cover:
                        image.write_bytes(cv2.imencode('.jpg',img)[1].tobytes())
                while pos+1 < round((seconds+1)*rate):
                    if not cap.grab():
                        raise ValueError(f'{index+1}. çekim kısa. En az {seconds+1} sn gerekli.')
                    pos += 1
            finally:
                cap.release()
    finally:
        writer.release()
    if duration(out) != seconds*len(files) or not image.is_file():
        raise ValueError('Kurgu doğrulanamadı.')
    return out,image


def open_plans(root, apply):
    import tkinter as tk
    from tkinter import filedialog, messagebox
    from concurrent.futures import ThreadPoolExecutor
    win = tk.Toplevel(root)
    win.title('Project V · Çekim planları')
    win.transient(root)
    win.grab_set()
    win.configure(bg='#100d19')
    selection = tk.IntVar(win,0)
    text = tk.StringVar(win)
    def describe():
        name, prompts, seconds, _ = PLANS[selection.get()]
        text.set(f'{len(prompts)} kombin · {len(prompts)*seconds} sn · Sessiz demo\n\n'
                 f'Her çekim {seconds+1} sn veya uzun olsun. Dikey 9:16, sabit kamera. '
                 'Başta ve sonda yarım saniye pay bırak. Baş ve ayaklar kadrajda kalsın.\n\n'
                 + '\n\n'.join(f'{i+1}. {prompt}' for i,prompt in enumerate(prompts)))
    def begin():
        plan = PLANS[selection.get()]
        paths = []
        for i,prompt in enumerate(plan[1]):
            path = filedialog.askopenfilename(parent=win,title=f'{i+1}. {prompt}',filetypes=[('Video','*.mp4 *.mov *.m4v')])
            if not path:return
            paths.append(path)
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
    for i,plan in enumerate(PLANS):
        tk.Radiobutton(win,text=plan[0],variable=selection,value=i,command=describe,indicatoron=False,
                       bg='#322740',fg='white',selectcolor='#66488e',pady=9).pack(fill='x',padx=18,pady=3)
    tk.Label(win,textvariable=text,wraplength=400,justify='left',fg='white',bg='#100d19').pack(padx=20,pady=16)
    tk.Button(win,text='İzinli çekimleri sırayla seç',command=begin,bg='#c6abff',pady=8).pack(pady=12)
    describe()
