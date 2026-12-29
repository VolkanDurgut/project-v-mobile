"""Local Outfit Spin input preparation. No uploads or media files written."""
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps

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
    import json
    import subprocess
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
    # Send only JPEG bytes via a local pipe. No command-line media or temporary files.
    packets = b''.join(len(data).to_bytes(4, 'big') + data for _, data in items)
    run = subprocess.run(['node', 'spin-preview.cjs'], cwd=Path(__file__).resolve().parent,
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

    label('V   /   OUTFIT SPIN     •     01   GÖRSELLER', 11, accent)
    label('Bir selfie ve iki kombin seç', 20)
    label('Yalnızca yerel önizleme • Görseller yüklenmez veya kaydedilmez.', 10)
    row = tk.Frame(root, bg=bg)
    row.pack(padx=14, pady=8)
    status = label('', 11, accent)
    notes = label('', 10)

    def refresh():
        for card, item in zip(cards, items):
            card.photo = None
            card.config(image='', text='+')
            if item:
                (w, h), data = item
                with Image.open(BytesIO(data)) as im:
                    im.thumbnail((200, 232))
                    card.photo = ImageTk.PhotoImage(im)
                card.config(image=card.photo, text=f'{w} × {h} px')
        message, warnings = report(items)
        status.config(text=message)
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
        refresh()

    for i, role in enumerate(ROLES):
        frame = tk.Frame(row, bg=panel, width=220, height=310)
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
        import subprocess
        from tkinter import messagebox
        try:
            result = None
            if with_result:
                if None in items:
                    raise ValueError('Önce selfie ve iki kombin seç.')
                path = filedialog.askopenfilename(title='İlk kombinle tam boy sonuç · 9:16',
                    filetypes=[('Fotoğraf', '*.jpg *.jpeg *.png *.webp')])
                if not path:
                    return
                try:
                    result = prepare(path)
                except (OSError, Image.DecompressionBombError):
                    raise ValueError('Sonuç görseli okunamadı.')
            a, b = preview_requests(items, result)
        except ValueError as error:
            status.config(text=str(error))
            return
        except (OSError, subprocess.SubprocessError):
            status.config(text='Yerel Node.js çalıştırılamadı.')
            return
        detail = ('İlk sonuç bekleniyor.' if b['pending'] else
                  'Seçilen ilk sonuç ve Kombin 2 ile ikinci istek hazır.')
        messagebox.showinfo('Outfit Spin · Çevrimdışı prova',
            f"1. {a['model']} · Selfie + Kombin 1\n"
            f"2. {b['model']} · İlk sonuç + Kombin 2\n\n"
            f"{a['mode']} · {a['resolution']} · {a['ratio']}\n"
            f"{detail}\n"
            "Fotoğraf gönderilmedi. Üretim ve harcama kapalı.")

    def render():
        from concurrent.futures import ThreadPoolExecutor
        from tempfile import gettempdir
        from uuid import uuid4
        import os

        if any(item is None for item in items) or len({x[1] for x in items}) != 3:
            status.config(text='Bir selfie ve iki farklı kombin seç.')
            return
        controls = [c for c in root.winfo_children() if isinstance(c, tk.Button)]
        controls.extend(frame.winfo_children()[0] for frame in row.winfo_children())
        for control in controls:
            control.config(state='disabled')
        status.config(text='Görseller kontrol ediliyor ve örnek video hazırlanıyor…')
        output = Path(gettempdir()) / f'ProjectV-demo-{uuid4().hex[:12]}.mp4'
        pool = ThreadPoolExecutor(max_workers=1)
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
            except ValueError as error:
                status.config(text=str(error))
                return
            except Exception:
                status.config(text='Demo oluşturulamadı. Node.js, OpenCV ve örnek klibi kontrol et.')
                return
            status.config(text=f'8 sn örnek video hazır · %TEMP%\\{result.name}')
            try:
                os.startfile(str(result))
            except OSError:
                status.config(text=f'Videoyu elle aç · %TEMP%\\{result.name}')
        root.after(100, finish)

    label('Demo, hazır çizimlerle oynatılır. Fotoğrafların yalnızca giriş kontrolünde kullanılır.', 10)
    tk.Button(root, text='Demo video oluştur', command=render, bg=accent,
              font=('Segoe UI', 11, 'bold'), relief='flat', padx=24, pady=8).pack(pady=4)
    tk.Button(root, text='Giydirme adımlarını kontrol et', command=preview,
              bg=accent, relief='flat', padx=16, pady=6).pack(pady=4)
    tk.Button(root, text='İlk sonuç görseliyle ikinci adımı dene', command=lambda: preview(True),
              bg=panel, fg='white', relief='flat', padx=16, pady=6).pack(pady=4)
    def inspect_pairs():
        from spin_pair import show
        show(root)

    tk.Button(root, text='İki sonucu hareketle eşleştir', command=inspect_pairs,
              bg=accent, relief='flat', padx=16, pady=6).pack(pady=4)
    for title, action in [('Kombin sırasını değiştir', swap), ('Temizle', clear)]:
        tk.Button(root, text=title, command=action, bg=panel, fg='white',
                  relief='flat', padx=16, pady=6).pack(pady=4)
    refresh()
    root.mainloop()


if __name__ == '__main__':
    gui()
