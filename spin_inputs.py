"""Local Outfit Spin input preparation. No uploads or media files written."""
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps, ImageChops, ImageFilter

ROLES = ('Selfie', 'Kombin 1', 'Kombin 2')


def prepare(path):
    path = Path(path)
    if path.suffix.lower() in ('.heic', '.heif'):
        raise ValueError('HEIC için önce JPEG olarak dışa aktar.')
    if not path.is_file() or path.stat().st_size > 32 * 1024**2:
        raise ValueError('En fazla 32 MB boyutunda bir dosya seç.')
    with Image.open(path, formats=['JPEG', 'PNG', 'WEBP']) as src:
        if getattr(src, 'is_animated', False) or src.width * src.height > 50_000_000:
            raise ValueError('Tek kareli, en fazla 50 MP görsel seç.')
        im = ImageOps.exif_transpose(src)
        size = im.size
        im.thumbnail((2048, 2048), Image.Resampling.LANCZOS)
        clean = Image.new('RGB', im.size, 'white')
        rgba = im.convert('RGBA')
        clean.paste(rgba, mask=rgba.getchannel('A'))
        buf = BytesIO()
        clean.save(buf, 'JPEG', quality=95, subsampling=0)
        return size, buf.getvalue()


def save_result(path, item):
    if item is None:
        raise ValueError('Önce ilk kareyi onayla.')
    target = Path(path).resolve()
    if target.suffix.lower() not in ('.jpg', '.jpeg'):
        raise ValueError('JPEG dosya adı seç.')
    if target.is_relative_to(Path(__file__).resolve().parent):
        raise ValueError('Kişisel görseller için proje dışında bir klasör seç.')
    with target.open('xb') as output:
        try:
            output.write(item[1])
            output.flush()
            import os
            os.fsync(output.fileno())
        except OSError:
            output.close()
            target.unlink(missing_ok=True)
            raise


def open_result(path):
    # Avoid a second JPEG encode for clean studio exports (the motion journal uses exact bytes).
    path = Path(path)
    if path.suffix.lower() in ('.jpg', '.jpeg') and path.stat().st_size <= 12_000_000:
        raw = path.read_bytes()
        with Image.open(BytesIO(raw), formats=['JPEG','PNG','WEBP']) as im:
            if (im.format == 'JPEG' and im.mode == 'RGB' and max(im.size) <= 2048
                    and raw.find(b'\xff\xd9') == len(raw)-2
                    and getattr(im, 'applist', []) == [('APP0', b'JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00')]
                    and not im.info.get('progressive')):
                im.load()
                return im.size, raw
    return prepare(path)


def report(items):
    missing = []
    notes = []
    seen = set()
    for role, item in zip(ROLES, items, strict=True):
        if item is None:
            missing.append(role)
            continue
        size, data = item
        if data in seen:
            missing.append(role + ' tekrar seçilmiş')
        seen.add(data)
        if min(size) < 720:
            notes.append(role + ' • kısa kenar 720 px altında')
        if max(size) > 2 * min(size):
            notes.append(role + ' • kadrajı kontrol et')
    return ('Eksik veya tekrarlı seçim • ' + ', '.join(missing) if missing else
            'Seçim tamam • Yüz netliğini ve her karede tek kombin olduğunu kontrol et.'), notes


def preview_requests(items, result=None):
    if len(items) != 3 or any(item is None for item in items):
        raise ValueError('Üç görseli de seç.')
    if len({data for _, data in items}) != 3:
        raise ValueError('Tekrarlanan görseli değiştir.')
    if result is not None:
        (w, h), data = result
        if not h or abs(w / h - 9 / 16) > .005:
            raise ValueError('İlk sonuç dikey 9:16 olmalı.')
        if any(data == item[1] for item in items):
            raise ValueError('İlk sonuç için giriş görsellerinden farklı bir kare seç.')
        items = [*items, result]
    return local_preview(items)


def first_preview(items):
    if len(items) < 2 or None in items[:2]:
        raise ValueError('Selfie ve Kombin 1 seç.')
    if items[0][1] == items[1][1]:
        raise ValueError('Selfie ve kombin farklı olmalı.')
    return local_preview(items[:2], '--first')


def detail_hint(rgb, role):
    # Compare at a common scale. Ignore the outer border and isolated noisy pixels.
    gray = rgb.convert("L")
    gray.thumbnail((512, 512), Image.Resampling.LANCZOS)
    w, h = gray.size
    if min(w, h) < 128:
        return None
    center = gray.crop((w//8, h//8, w-w//8, h-h//8))
    delta = ImageChops.difference(center, center.filter(ImageFilter.GaussianBlur(1)))
    if sum(delta.histogram()[9:]) < center.width * center.height * .005:
        subject = "Gözlerin ve yüz hatlarının" if role == ROLES[0] else "Kumaşın ve kıyafet kenarlarının"
        return f"{role} · Orta bölgede ayrıntı az. {subject} netliğini kontrol et."
    return None


def inspect_images(items):
    lines, warnings, pixels = [], [], []
    for role, (_, data) in zip(ROLES, items):
        try:
            with Image.open(BytesIO(data), formats=['JPEG']) as im:
                w, h = im.size
                if max(w, h) > 2048:
                    raise ValueError(f'{role} görselini yeniden seç.')
                rgb = im.convert('RGB')
        except (OSError, Image.DecompressionBombError):
            raise ValueError(f'{role} okunamadı. Başka dosya seç.')
        if all(lo == hi for lo, hi in rgb.getextrema()):
            raise ValueError(f'{role} tek renk. Fotoğraf seç.')
        pixels.append((rgb.size, rgb.tobytes()))
        lines.append(f'{role} · {w} × {h} px · {len(data)/1024:.0f} KB')
        if min(w,h) < 720:
            warnings.append(f'{role} için daha yüksek çözünürlük önerilir.')
        if max(w,h) > 2*min(w,h):
            warnings.append(f'{role} kadrajını kontrol et.')
        if role == ROLES[0]:
            gray = rgb.convert('L')
            histogram = gray.histogram()
            if sum(histogram[:35]) > w*h*.8 or sum(histogram[225:]) > w*h*.8:
                warnings.append('Selfie ışığını kontrol et. Yüz ayrıntıları kaybolabilir.')
        hint = detail_hint(rgb, role) if min(w, h) >= 720 else None
        if hint:
            warnings.append(hint)
    if len(pixels)==3 and pixels[2] in pixels[:2]:
        raise ValueError('Kombin 2 diğer görsellerden farklı olmalı.')
    if pixels[0] == pixels[1]:
        raise ValueError('Selfie ve kombin aynı görsel. Farklı fotoğraf seç.')
    return lines, warnings


def inspect_first(items):
    pair = tuple(items[:2])
    if len(pair) != 2 or None in pair:
        raise ValueError('Selfie ve Kombin 1 seç.')
    lines, warnings = inspect_images(pair)
    plan = first_preview(pair)
    lines.append(f"{plan['model']} · {plan['mode']} · {plan['resolution']} · {plan['ratio']}")
    lines.append('Tahmin 3 kredi (0,225 USD) · Tek kare')
    if warnings:
        lines.extend(['', 'Öneriler', *warnings])
    lines.extend(['', 'Yüz net mi? Kombin tek başına ve tamamı görünür mü?',
                  'Yüz ve kıyafet içeriğini kendin kontrol et.'])
    return '\n'.join(lines)


def local_preview(items, *flags):
    import json
    import subprocess
    # Send only JPEG bytes via a local pipe. No command-line media or temporary files.
    packets = b''.join(len(data).to_bytes(4, 'big') + data for _, data in items)
    script = 'spin-once.cjs' if flags == ('--rehearse-second',) else 'spin-preview.cjs'
    run = subprocess.run(['node', script, *flags], cwd=Path(__file__).resolve().parent,
                         input=packets, capture_output=True, timeout=15)
    if run.returncode:
        raise ValueError('Hazırlık başarısız. Görselleri ve Node.js kurulumunu kontrol et.')
    return json.loads(run.stdout)


def render_demo(items, output):
    from tempfile import TemporaryDirectory
    from spin_motion import prepare as motion, ROOT
    from spin_edit import assemble

    preview_requests(items)
    # Illustration only. No personal images are passed to the video encoder.
    with TemporaryDirectory() as tmp:
        folder = Path(tmp) / 'refs'
        plan = motion(ROOT/'mobile/clips/weekly.mp4', folder, 1.5)
        first, second = [folder / job['file'] for job in plan['jobs']]
        return assemble(first, second, output)


def confirm_cut(root, path, references=()):
    import tkinter as tk
    from PIL import ImageTk
    from spin_edit import REVIEW_PAIRS, review_frames, cut_hint, visual_events
    samples = []
    frames = review_frames(path, samples)
    events = visual_events(samples)
    win = tk.Toplevel(root)
    win.title('Outfit Spin · Görsel kontrol')
    win.configure(bg='#100d19')
    accepted = tk.BooleanVar(master=win, value=False)
    tiles = []
    height = min(440, max(210, win.winfo_screenheight()-420))
    def display(tile, img, text, size):
        img.thumbnail(size, Image.Resampling.LANCZOS)
        tile.photo = ImageTk.PhotoImage(img, master=win)
        tile.configure(image=tile.photo, text=text)

    if any(references):
        refs = tk.Frame(win,bg='#100d19')
        refs.grid(row=0,columnspan=2,pady=4)
        for role,item in zip(ROLES,references):
            if item is None:
                continue
            tile = tk.Label(refs,compound='top',bg='#241d34',fg='white')
            tile.pack(side='left',padx=4)
            with Image.open(BytesIO(item[1])) as image:
                display(tile,image,role,(126,100))
    for col in range(2):
        tile=tk.Label(win,compound='top',bg='#241d34',fg='white')
        tile.grid(row=2,column=col,padx=6,pady=6)
        tiles.append(tile)
    options=tk.Frame(win,bg='#100d19')
    options.grid(row=1,columnspan=2,pady=4)
    buttons=[]
    def show(n):
        for j,button in enumerate(buttons):
            button.configure(bg='#c6abff' if j==n else '#eeeeee')
        for col,i in enumerate(REVIEW_PAIRS[n][1:]):
            display(tiles[col],Image.fromarray(frames[i]),
                    f'Kombin {col+1} · {i/24:.2f} sn', (int(height*9/16),height))
    for n,(name,_,_) in enumerate(REVIEW_PAIRS):
        button=tk.Button(options,text=name,command=lambda n=n:show(n))
        button.pack(side='left',padx=3)
        buttons.append(button)
    show(0)
    def save():
        accepted.set(True)
        win.destroy()
    hint = cut_hint(frames[95], frames[96])
    tk.Label(win,text='4. saniye · '+hint+'\nYüz, kıyafet ve pozu gözle kontrol et. Fotoğraflar yalnızca referanstır.',
             bg='#100d19',fg='#ffce87' if 'olabilir' in hint else 'white',
             wraplength=440).grid(row=3,columnspan=2,pady=4)
    if events:
        report=tk.Listbox(win,height=min(3,len(events)),width=48,bg='#241d34',fg='#ffce87',
                          selectbackground='#c6abff',selectforeground='#100d19')
        report.grid(row=4,columnspan=2,sticky='ew',padx=6)
        for start,end,label in events:
            report.insert('end',f'{start/24:.2f}–{(end+1)/24:.2f} sn · {label} · İncele')
        def inspect_event(_):
            if not report.curselection():
                return
            start,end,_label=events[report.curselection()[0]]
            for button in buttons:
                button.configure(bg='#eeeeee')
            other=start-1 if start and start==end else end
            if other==start:
                other=1
            for col,i in enumerate(sorted([start,other])):
                img=Image.fromarray(samples[i][:,:,::-1]).resize((int(height*9/16),height))
                display(tiles[col],img,f'Önizleme · {i/24:.2f} sn',img.size)
        report.bind('<<ListboxSelect>>',inspect_event)
    else:
        tk.Label(win,text='192 kare tarandı · Belirgin donma, kararma veya sıçrama yok',
                 bg='#100d19',fg='#c6abff').grid(row=4,columnspan=2)
    tk.Button(win,text='İptal',command=win.destroy).grid(row=5,column=0,pady=8)
    tk.Button(win,text='MP4 kaydet',bg='#c6abff',command=save).grid(row=5,column=1)
    win.transient(root)
    win.grab_set()
    root.wait_window(win)
    return accepted.get()


def authorize_first(root, limit):
    from tkinter import messagebox, simpledialog
    if limit != 3:
        messagebox.showinfo('İlk kare · Üretim kapalı',
            'Canlı limit 0. API anahtarı gerekmiyor. Fotoğraf gönderilmedi.', parent=root)
        return None
    if not messagebox.askyesno('Tek seferlik ücretli işlem',
            'Selfie ve Kombin 1 FASHN’a gönderilecek. Bu görselleri kullanma iznin var mı? '
            'Bir görsel için tahmini 3 kredi (0,225 USD) harcamayı onaylıyor musun?',
            default='no', parent=root):
        return None
    return simpledialog.askstring('FASHN', 'Yalnız bu işlem için API anahtarı', show='*', parent=root)


def acknowledge_saved(pair, marker):
    import hashlib
    import json
    import os
    from tempfile import NamedTemporaryFile
    digest = hashlib.sha256()
    for _, data in pair:
        digest.update(len(data).to_bytes(4,'big'))
        digest.update(data)
    saved = json.loads(marker.read_text(encoding='utf8'))
    if not isinstance(saved,dict) or not saved.get('id') or saved.get('fingerprint') != digest.hexdigest():
        raise ValueError('İş kaydı eşleşmedi.')
    with NamedTemporaryFile(dir=marker.parent,delete=False) as tmp:
        tmp.write(b'completed')
        tmp.flush()
        os.fsync(tmp.fileno())
    try:
        os.replace(tmp.name,marker)
    finally:
        Path(tmp.name).unlink(missing_ok=True)


def run_first(pair, key):
    import subprocess
    import json
    header = json.dumps(dict(approved=3, key=key)).encode() + b'\n'
    packet = b''.join(len(data).to_bytes(4,'big') + data for _, data in pair)
    run = subprocess.run(['node','spin-once.cjs'], cwd=Path(__file__).resolve().parent,
                         input=header+packet, capture_output=True, timeout=300)
    if run.returncode:
        raise ValueError('İşlem durdu.')
    return validate_first_output(run.stdout, pair)


def validate_first_output(raw, pair):
    if not raw or len(raw)>12_000_000 or any(raw==item[1] for item in pair):
        raise ValueError('İlk kare boş, fazla büyük veya girişin aynısı.')
    try:
        with Image.open(BytesIO(raw), formats=['JPEG','PNG','WEBP']) as im:
            if (im.width*im.height > 16_000_000 or abs(im.width/im.height-9/16) > .005
                    or getattr(im,'is_animated',False)):
                raise ValueError('Tek bir dikey 9:16 kare gerekli.')
            rgb = im.convert('RGB')
            if all(lo==hi for lo,hi in rgb.getextrema()):
                raise ValueError('İlk kare tek renk.')
            for size, data in pair:
                if size==rgb.size:
                    with Image.open(BytesIO(data)) as original:
                        if original.convert('RGB').tobytes()==rgb.tobytes():
                            raise ValueError('İlk kare girişin aynısı.')
            buf = BytesIO()
            rgb.save(buf,'JPEG',quality=95)
            if buf.tell()>12_000_000:
                raise ValueError('İlk kare dosyası fazla büyük.')
            return rgb.size,buf.getvalue()
    except (OSError,Image.DecompressionBombError) as exc:
        raise ValueError('İlk kare okunamadı.') from exc


def review_frame(root, face, look, candidate, number):
    import tkinter as tk
    from PIL import ImageTk
    win = tk.Toplevel(root)
    win.title(f'Kombin {number} · Görsel kontrol')
    win.configure(bg='#100d19')
    accepted = False
    for col, (title, item) in enumerate(zip(('Selfie', f'Kombin {number}', 'Sonuç'), (face, look, candidate))):
        with Image.open(BytesIO(item[1])) as im:
            im.thumbnail((240, 340))
            photo = ImageTk.PhotoImage(im, master=win)
        tile = tk.Label(win, text=title, image=photo, compound='top', bg='#241d34', fg='white')
        tile.photo = photo
        tile.grid(row=0, column=col, padx=6, pady=8)
    checks = []
    def confirm():
        nonlocal accepted
        accepted = all(v.get() for v in checks)
        if accepted:
            win.destroy()
    save = tk.Button(win, text='Onayla', command=confirm, state='disabled', bg='#c6abff')
    def update():
        save.config(state='normal' if all(v.get() for v in checks) else 'disabled')
    for col, text in enumerate(('Yüz benziyor', 'Renk ve kıyafet uyumlu', 'Tam boy ve poz doğal')):
        flag = tk.BooleanVar(win)
        checks.append(flag)
        tk.Checkbutton(win, text=text, variable=flag, command=update, bg='#100d19',
                       fg='white', selectcolor='#241d34').grid(row=1, column=col, padx=5)
    tk.Button(win, text='Reddet', command=win.destroy).grid(row=2, column=0, pady=10)
    save.grid(row=2, column=2)
    win.transient(root)
    win.grab_set()
    root.wait_window(win)
    return accepted


def gui():
    import tkinter as tk
    from tkinter import filedialog
    from PIL import ImageTk
    root = tk.Tk()
    root.title('Project V · Outfit Spin')
    bg, panel, accent = '#100d19', '#241d34', '#c6abff'
    root.configure(bg=bg)
    items = [None] * 3
    cards = []

    def label(text, size, color='white'):
        obj = tk.Label(root, text=text, bg=bg, fg=color, font=('Segoe UI', size))
        obj.pack(pady=6)
        return obj

    label('V   /   OUTFIT SPIN     •     ÇEVRİMDIŞI STÜDYO', 11, accent)
    step = label('', 16)
    label('Yerel çalışma · İlk kare yalnızca Kaydet ile dosyaya yazılır.', 10)
    row = tk.Frame(root, bg=bg)
    row.pack(padx=14, pady=8)
    status = label('', 11, accent)
    notes = label('', 10)

    first_result = second_result = None
    pending_save = None

    def refresh(keep_first=False):
        nonlocal first_result, second_result, pending_save
        second_result = None
        if not keep_first:
            pending_save = None
            first_result = None
        ready = None not in items and len({x[1] for x in items}) == 3
        pair_ready = None not in items[:2] and items[0][1] != items[1][1]
        step.config(text='02   Giydirme adımlarını kontrol et' if ready else
                    'İlk kareyi kontrol et veya Kombin 2 seç' if pair_ready else
                    '01   Selfie ve Kombin 1 seç')
        if first_result:
            step.config(text='04   İkinci sonucu hareketle eşleştir' if ready else 'İlk sonuç onaylandı · Kombin 2 seç')
        for card, item in zip(cards, items):
            card.photo = None
            card.config(image='', text='+')
            if item:
                (w, h), data = item
                with Image.open(BytesIO(data)) as im:
                    im.thumbnail((168, 162))
                    card.photo = ImageTk.PhotoImage(im)
                card.config(image=card.photo, text=f'{w} × {h} px')
        message, warnings = report(items)
        status.config(text='Tek kombin kontrolü hazır · İkinci kombin isteğe bağlı.' if pair_ready and items[2] is None else message)
        notes.config(text='\n'.join(warnings))

    def choose(i):
        path = filedialog.askopenfilename(filetypes=[('Fotoğraf', '*.jpg *.jpeg *.png *.webp *.heic *.heif')])
        if not path:
            return
        try:
            items[i] = prepare(path)
        except (OSError, ValueError, Image.DecompressionBombError) as error:
            status.config(text=str(error) if isinstance(error, ValueError) else 'Görsel okunamadı. Başka bir dosya seç.')
            return
        refresh(keep_first=i == 2)

    for i, role in enumerate(ROLES):
        frame = tk.Frame(row, bg=panel, width=220, height=224)
        frame.pack(side='left', padx=6)
        frame.pack_propagate(False)
        tk.Button(frame, text=role + ' seç', command=lambda i=i: choose(i),
                  bg=accent, relief='flat', pady=8).pack(fill='x')
        card = tk.Label(frame, bg=panel, fg='white', compound='top')
        card.pack(expand=True)
        cards.append(card)

    def swap():
        items[1], items[2] = items[2], items[1]
        refresh()

    def clear():
        items[:] = [None] * 3
        refresh()

    def preview(with_result=False):
        nonlocal first_result, second_result, pending_save
        import subprocess
        from tkinter import messagebox
        try:
            result = first_result
            if with_result:
                first_preview(items)
                path = filedialog.askopenfilename(title='İlk kombinle tam boy sonuç · 9:16',
                    filetypes=[('Fotoğraf', '*.jpg *.jpeg *.png *.webp')])
                if not path:
                    return
                try:
                    result = open_result(path)
                except (OSError, Image.DecompressionBombError):
                    raise ValueError('Sonuç görseli okunamadı.')
                if abs(result[0][0]/result[0][1]-9/16) > .005 or any(x and x[1] == result[1] for x in items):
                    raise ValueError('Girişlerden farklı, dikey 9:16 bir sonuç seç.')
                if not review_frame(root, items[0], items[1], result, 1):
                    refresh()
                    status.config(text='İlk sonuç onaylanmadı. Hareket eşleştirmesi kapalı.')
                    return
                pending_save = second_result = None
                first_result = result
                if items[2] is None:
                    refresh(keep_first=True)
                    status.config(text='İlk sonuç bellekte. İkinci kombini ekleyebilirsin.')
                    return
            a, b = preview_requests(items, result)
            lines, warnings = inspect_images(items)
        except ValueError as error:
            status.config(text=str(error))
            return
        except (OSError, subprocess.SubprocessError):
            status.config(text='Yerel Node.js çalıştırılamadı.')
            return
        first_result = result
        step.config(text='04   İkinci sonucu hareketle eşleştir' if result else '03   İlk giydirme sonucunu seç')
        status.config(text='İlk sonuç bellekte · Yalnızca ikinci kareyi seçmen yeterli.' if result else 'İstekler kontrol edildi.')
        detail = ('İlk sonuç bekleniyor.' if b['pending'] else
                  'Seçilen ilk sonuç ve Kombin 2 ile ikinci istek hazır.')
        messagebox.showinfo('Outfit Spin · Çevrimdışı prova',
            f"1. {a['model']} · Selfie + Kombin 1\n"
            f"2. {b['model']} · İlk sonuç + Kombin 2\n\n"
            f"{a['mode']} · {a['resolution']} · {a['ratio']}\n"
            f"{detail}\n" + '\n'.join(lines + warnings) +
            '\nYüz net mi? Her görselde tek kombin ve kıyafetin tamamı görünüyor mu?\n' +
            "Fotoğraf gönderilmedi. Üretim ve harcama kapalı.")

    def render(edit=False, batch=None, fal_key=None):
        from concurrent.futures import ThreadPoolExecutor
        from tempfile import gettempdir
        from uuid import uuid4
        import os

        if edit:
            from tempfile import TemporaryDirectory
            from spin_edit import assemble
            if not fal_key:
                clips = []
                for n in (1, 2):
                    path = filedialog.askopenfilename(title=f'Kombin {n} · Dikey hareket klibi (en az 5 sn)',
                                                      filetypes=[('Video', '*.mp4 *.mov *.m4v')])
                    if not path:
                        return
                    clips.append(Path(path))
                if clips[0] == clips[1]:
                    status.config(text='İki farklı klip seç.')
                    return
                if batch:
                    try:
                        for (key, _), clip in zip(batch.requests, clips, strict=True):
                            batch.receive(key, clip)
                    except (ValueError, OSError):
                        status.config(text='Klipler eşlenemedi. İki farklı yerel dosya seç.')
                        return
            name = filedialog.asksaveasfilename(title='Geçiş onayından sonra kaydedilecek',
                    defaultextension='.mp4', filetypes=[('Video', '*.mp4')], initialfile='Outfit-Spin.mp4')
            if not name:
                return
            target = Path(name)
            if target.exists() or target.suffix.lower() != '.mp4':
                status.config(text='Yeni bir MP4 dosya adı seç.')
                return
            try:
                temp = TemporaryDirectory(dir=target.parent)
            except OSError:
                status.config(text='Klasöre yazılamıyor.')
                return
        elif any(item is None for item in items) or len({x[1] for x in items}) != 3:
            status.config(text='Bir selfie ve iki farklı kombin seç.')
            return
        controls = [c for c in root.winfo_children() if isinstance(c, tk.Button)]
        controls.extend(frame.winfo_children()[0] for frame in row.winfo_children())
        for control in controls:
            control.config(state='disabled')
        status.config(text='Görseller kontrol ediliyor ve örnek video hazırlanıyor…')
        output = Path(gettempdir()) / f'ProjectV-demo-{uuid4().hex[:12]}.mp4'
        pool = ThreadPoolExecutor(max_workers=1)
        if edit:
            status.config(text='İki klip birleştiriliyor…')
            dest = Path(temp.name)/'edit.mp4'
            if fal_key:
                from spin_http import studio_transfer
                status.config(text='Hareket işi takip ediliyor…')
                job = pool.submit(studio_transfer, batch, dest, fal_key)
            else:
                job = pool.submit(batch.finish, dest) if batch else pool.submit(assemble, *clips, dest)
        else:
            job = pool.submit(render_demo, tuple(items), output)
        pool.shutdown(wait=False)

        def finish():
            if not job.done():
                root.after(100, finish)
                return
            for control in controls:
                control.config(state='normal')
            try:
                result = job.result()
                if edit:
                    if not confirm_cut(root, result, tuple(items)):
                        status.config(text='İptal edildi. Video kaydedilmedi.')
                        return
                    result = result.rename(target)
                    step.config(text='MP4 kaydedildi · 8 sn · 192 kare')
            except ValueError as error:
                status.config(text=str(error))
                return
            except Exception:
                if edit:
                    status.config(text='Kurgu kaydedilemedi. Klipleri ve hedef klasörü kontrol et.')
                    return
                status.config(text='Demo oluşturulamadı. Node.js, OpenCV ve örnek klibi kontrol et.')
                return
            finally:
                if edit:
                    temp.cleanup()
            status.config(text='8 sn · Video kaydedildi' if edit else f'8 sn örnek video hazır · %TEMP%\\{result.name}')
            try:
                os.startfile(str(result))
            except OSError:
                status.config(text='Kaydedilen videoyu klasöründen aç.' if edit else f'Videoyu elle aç · %TEMP%\\{result.name}')
        root.after(100, finish)

    label('Demo, hazır çizimlerle oynatılır. Fotoğrafların yalnızca giriş kontrolünde kullanılır.', 10)
    actions = tk.Frame(root, bg=bg)
    actions.pack(pady=4)
    def action(title, fn, pos):
        primary = pos in (0, 1, 2, 3)
        tk.Button(root, text=title, command=fn, bg=accent if primary else panel,
                  fg=bg if primary else 'white', relief='flat', pady=6).grid(
                      in_=actions, row=pos//2, column=pos%2, sticky='ew', padx=4, pady=3)
    actions.columnconfigure((0,1), minsize=310)
    action('Giydirme adımlarını kontrol et', preview, 0)
    action('İlk sonucu aç ve incele', lambda: preview(True), 1)
    def second_step():
        nonlocal second_result
        import subprocess
        if first_result is None or None in items:
            status.config(text='Önce ilk sonucu onayla ve Kombin 2 seç.')
            return
        try:
            check = local_preview([*items, first_result], '--rehearse-second')
            if check != dict(model='tryon-max', liveLimit=0, simulated=True):
                raise ValueError
            status.config(text='İstek doğrulandı · Üretim kapalı. Hazır ikinci sonucu seç.')
            path = filedialog.askopenfilename(parent=root, title='Çevrimdışı prova · Hazır ikinci sonucu seç',
                                               filetypes=[('Fotoğraf','*.jpg *.jpeg *.png *.webp')])
            if not path:return
            candidate = open_result(path)
            if abs(candidate[0][0]/candidate[0][1]-9/16)>.005 or any(
                    candidate[1]==x[1] for x in [*items,first_result]):
                status.config(text='Girişlerden ve ilk sonuçtan farklı bir 9:16 kare seç.')
                return
            if not review_frame(root,items[0],items[2],candidate,2):
                status.config(text='İkinci kare onaylanmadı. Seçim değişmedi.')
                return
            second_result = candidate
            status.config(text='İkinci kare onaylandı · İki sonucu hareketle eşleştir.')
        except (OSError,ValueError,subprocess.SubprocessError,Image.DecompressionBombError):
            status.config(text='İkinci adım doğrulanamadı. Görselleri ve Node.js kurulumunu kontrol et.')

    def inspect_pairs():
        from spin_pair import show
        def approved(batch):
            from spin_http import LIVE_MILLI_USD
            if LIVE_MILLI_USD == 700:
                from tkinter import messagebox, simpledialog
                if messagebox.askyesno('fal.ai', 'İki görsel ve iki klip fal.ai’ye gönderilsin mi? '
                                         'Tahmini 0,70 USD. Hayır ile yerel kurgu açılır.', default='no', parent=root):
                    key = simpledialog.askstring('fal.ai','Geçici API anahtarı',show='*',parent=root)
                    if key:
                        render(True, batch, key)
                    return
            step.config(text='05   İki hareket klibini seç')
            status.config(text='2 istek hazır · Gönderim kapalı · Yerel klipleri sırayla seç.')
            render(True, batch)
        if first_result is None or None in items or len({x[1] for x in items}) != 3:
            status.config(text='Önce ilk sonucu onayla ve iki farklı kombin seç.')
            return
        if first_result[1] == items[2][1]:
            status.config(text='Kombin 2 için ilk sonuçtan farklı bir görsel seç.')
            return
        def review_second(candidate):
            if any(candidate[1] == x[1] for x in [*items, first_result]):
                status.config(text='İkinci sonuç için farklı bir kare seç.')
                return False
            ok = review_frame(root, items[0], items[2], candidate, 2)
            if not ok:
                status.config(text='İkinci sonuç onaylanmadı. Eşleştirme durdu.')
            return ok
        if second_result:
            show(root, first_result, approved, second=second_result)
        else:
            show(root, first_result, approved, review_second)

    action('İki sonucu hareketle eşleştir', inspect_pairs, 2)
    action('İki hareket klibini birleştir', lambda: render(True), 3)
    def check_first():
        from tkinter import messagebox
        import subprocess
        try:
            summary = inspect_first(items)
        except ValueError as exc:
            status.config(text=str(exc))
            return
        except (OSError, subprocess.SubprocessError):
            status.config(text='Node.js kontrolü tamamlanamadı.')
            return
        messagebox.showinfo('İlk kare · Çevrimdışı kontrol',
                            summary + '\nFotoğraf gönderilmedi. Harcama yok.', parent=root)

    def paid_first():
        from tkinter import messagebox
        import subprocess
        from concurrent.futures import ThreadPoolExecutor
        pair = tuple(items[:2])
        try:
            limit = int(subprocess.check_output(['node','spin-once.cjs','--limit'],
                        cwd=Path(__file__).resolve().parent, timeout=5))
            if limit == 3:
                summary = inspect_first(pair)
                if not messagebox.askyesno('Görsel kontrolü', summary + '\nBu seçimle devam edilsin mi?',
                                           default='no', parent=root):
                    return
            key = authorize_first(root, limit)
        except ValueError as exc:
            status.config(text=str(exc))
            return
        except (OSError, subprocess.SubprocessError):
            status.config(text='Girişleri ve Node.js kurulumunu kontrol et.')
            return
        if not key:
            return
        controls = [c for c in root.winfo_children() if isinstance(c, tk.Button)]
        controls.extend(frame.winfo_children()[0] for frame in row.winfo_children())
        for c in controls:
            c.config(state='disabled')
        pool = ThreadPoolExecutor(max_workers=1)
        job = pool.submit(run_first, pair, key)
        pool.shutdown(wait=False)
        status.config(text='İlk kare bekleniyor…')
        def finish():
            nonlocal first_result, second_result, pending_save
            if not job.done():
                root.after(150, finish)
                return
            for c in controls:
                c.config(state='normal')
            try:
                candidate = job.result()
            except ValueError as error:
                status.config(text=f'{error} Tekrar denemeden FASHN geçmişini kontrol et.')
                return
            except Exception:
                status.config(text='Sonuç alınamadı. Yeniden göndermeden FASHN geçmişini kontrol et.')
                return
            pending_save = first_result = second_result = None
            if review_frame(root, pair[0], pair[1], candidate, 1):
                first_result = candidate
                pending_save = (candidate,pair)
            refresh(keep_first=True)
            status.config(text='İlk kare onaylandı.' if first_result else 'Onay verilmedi. Eşleştirme durdu.')
        root.after(150,finish)
    action('İlk kareyi kontrol et · Tek kombin', check_first, 7)
    action('Tek kare üretim izni', paid_first, 5)
    action('Demo video oluştur', render, 4)
    def export_frame(number=1):
        nonlocal pending_save
        item = first_result if number==1 else second_result
        if item is None:
            if number==2:
                status.config(text='Önce ikinci kareyi aç ve onayla.')
                return
            status.config(text='Önce ilk kareyi aç ve onayla.')
            return
        name = filedialog.asksaveasfilename(parent=root, title=f'Onaylı kare {number}',
                    initialdir=str(Path.home()), initialfile=f'Outfit-Spin-0{number}.jpg',
                    defaultextension='.jpg', filetypes=[('JPEG', '*.jpg *.jpeg')])
        if not name:
            return
        try:
            save_result(name, item)
        except FileExistsError:
            status.config(text='Bu dosya zaten var. Yeni bir ad seç.')
        except ValueError as error:
            status.config(text=str(error))
        except OSError:
            status.config(text='Kaydedilemedi. Başka bir klasör seç.')
        else:
            if number==1 and pending_save and pending_save[0] is item:
                try:
                    acknowledge_saved(pending_save[1],Path.home()/'.project-v'/'first-041-u.lock')
                except (OSError,ValueError):
                    status.config(text='Kare kaydedildi. İş kaydı kapatılamadı. Yeni istek gönderme.')
                    return
                pending_save = None
            status.config(text=f'{number}. kare kaydedildi.')
    action('Onaylı ilk kareyi kaydet', export_frame, 9)
    action('İkinci kareyi dene · Çevrimdışı', second_step, 10)
    action('Onaylı ikinci kareyi kaydet', lambda: export_frame(2), 11)
    action('Kombin sırasını değiştir', swap, 8)
    action('Temizle', clear, 6)
    refresh()
    root.mainloop()


if __name__ == '__main__':
    gui()
