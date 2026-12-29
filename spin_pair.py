"""Pair two manually reviewed stills with local motion clips in memory."""
from pathlib import Path
from tempfile import TemporaryDirectory
from io import BytesIO
from PIL import Image
import cv2
from spin_inputs import prepare as clean
from spin_motion import prepare, ROOT


def pair(first, second, source=None):
    return pair_frames([clean(first), clean(second)], source)


def pair_frames(frames, source=None):
    if frames[0][1] == frames[1][1]:
        raise ValueError('İki farklı sonuç görseli seç.')
    for (w, h), _ in frames:
        if abs(w/h - 9/16) > .005:
            raise ValueError('Her iki sonuç da dikey 9:16 olmalı.')
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)/'refs'
        plan = prepare(source or ROOT/'mobile/clips/weekly.mp4', folder, 0 if source else 1.5)
        pairs = []
        cursor = 0
        for i, job in enumerate(plan['jobs'], 1):
            start, end = job['trim']
            if (i > 2 or job['look'] != i or not 0 <= start < end <= 120
                    or job['output'] != [cursor, cursor + end - start]):
                raise ValueError('Klip sırası veya kesim aralığı hatalı.')
            path = folder/job['file']
            cap = cv2.VideoCapture(str(path))
            try:
                cap.set(cv2.CAP_PROP_POS_FRAMES, start)
                ok, frame = cap.read()
                if not ok:
                    raise ValueError('Hareket önizlemesi okunamadı.')
                thumb = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            finally:
                cap.release()
            pairs.append(dict(look=i, image=frames[i-1][1], video=path.read_bytes(),
                              preview=thumb, trim=(start,end), output=tuple(job['output'])))
            cursor = job['output'][1]
        if len(pairs) != 2 or cursor != 192 or plan['fps'] != 24:
            raise ValueError('8 saniyelik kurgu hazırlanamadı.')
        return pairs


def show(root, first=None, approve=None, review=None, *, second=None):
    import tkinter as tk
    from tkinter import filedialog, messagebox
    from PIL import ImageTk
    paths = []
    for i in (() if first and second else (2,) if first else (1, 2)):
        path = filedialog.askopenfilename(parent=root, title=f'Kombin {i} · Giydirilmiş tam boy kare',
                                           filetypes=[('Fotoğraf', '*.jpg *.jpeg *.png *.webp')])
        if not path:
            return
        paths.append(path)
    if first and second is None:
        try:
            second = clean(paths[0])
            if abs(second[0][0]/second[0][1]-9/16) > .005:
                raise ValueError()
        except (ValueError, OSError, Image.DecompressionBombError):
            messagebox.showerror('Eşleme', 'Dikey 9:16 sonuç seç.', parent=root)
            return
        if review and not review(second):
            return
    source = None
    if messagebox.askyesno('Hareket', 'İzinli 9 saniyelik çekimini seçmek ister misin? Hayır ile hazır çizim kullanılır.', parent=root):
        source = filedialog.askopenfilename(parent=root, title='İlk 9 saniye kullanılır',
                                             filetypes=[('Video', '*.mp4 *.mov *.m4v')])
        if not source:
            return
    try:
        jobs = pair_frames([first, second], source) if first else pair(*paths, source)
    except ValueError as exc:
        return messagebox.showerror('Eşleme', str(exc), parent=root)
    except Exception:
        return messagebox.showerror('Eşleme', 'Dosyaları, Node.js ve video kodlayıcısını kontrol et.', parent=root)
    win = tk.Toplevel(root)
    win.title('Outfit Spin · Sıra kontrolü')
    win.configure(bg='#100d19')
    def label(text, row, col):
        tk.Label(win, text=text, bg='#100d19', fg='#c6abff', font=('Segoe UI',11,'bold')).grid(row=row,column=col,pady=6)
    for col, job in enumerate(jobs):
        a, b = job['output']
        label(f"Kombin {col+1} · {a//24}–{b//24} sn", 0, col)
        block = tk.Frame(win, bg='#241d34')
        block.grid(row=1,column=col,padx=8)
        for title, img in [('Sonuç', Image.open(BytesIO(job['image']))), ('Hareket başlangıcı', job['preview'])]:
            img.thumbnail((153,272))
            photo = ImageTk.PhotoImage(img)
            tile = tk.Label(block, image=photo, text=title, compound='top', bg='#241d34', fg='white')
            tile.photo = photo
            tile.pack(side='left',padx=3,pady=6)
    label('Çevrimdışı · Hareket aktarılmadı',2,0)
    label('8 sn · 192 kare · 0 jeton',2,1)

    if approve:
        def accept():
            win.destroy()
            from spin_batch import MotionBatch
            approve(MotionBatch(jobs))
        tk.Button(win, text='Sıra doğru · Kurguyu aç', command=accept,
                  bg='#c6abff', relief='flat', padx=16, pady=8).grid(row=3,columnspan=2,pady=8)
        win.transient(root)
        win.grab_set()
