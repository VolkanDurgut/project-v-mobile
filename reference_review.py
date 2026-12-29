"""Project V | Local reference inspection. No media uploads or output files."""
from pathlib import Path
import json
import math
import subprocess
import sys

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent


def costs():
    js = """const {storyboard}=require('./motion-plan.cjs')
    console.log(JSON.stringify(['standard','pro'].map(x=>storyboard(x))))"""
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT, timeout=10))


def gradual(colors, fps, hard):
    # Group sustained palette shifts, ignoring windows around known hard cuts.
    size = max(2, round(fps/2))
    colors = np.asarray(colors)
    if len(colors) < 2*size:
        return []
    shift = np.max(np.abs(colors[2*size-1:] - colors[:1-2*size]), axis=1)
    candidates = np.flatnonzero(shift >= 45) + size
    result = []
    for group in np.split(candidates, np.flatnonzero(np.diff(candidates)>1)+1):
        if len(group) < max(2, round(fps*.18)):
            continue
        center = round((int(group[0])+int(group[-1]))/2)
        if not any(abs(center-x) <= size for x in hard):
            result.append(center)
    return result


def analyze(path, sample=None):
    path = Path(path)
    if not path.is_file() or path.suffix.lower() not in {'.mov', '.mp4', '.m4v'}:
        raise ValueError('Yerel bir MP4, MOV veya M4V dosyası seç.')
    cap = cv2.VideoCapture(str(path.resolve()))
    try:
        fps = cap.get(cv2.CAP_PROP_FPS)
        if not cap.isOpened() or not math.isfinite(fps) or not 1 <= fps <= 240:
            raise ValueError('Video okunamadı. H.264 MP4 ile tekrar dene.')
        expected = cap.get(cv2.CAP_PROP_FRAME_COUNT)
        prev = None
        frames = 0
        changes = []
        colors = []
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if frames == 0:
                h, w = frame.shape[:2]
            if frames >= round(fps * 120):
                raise ValueError('Analiz için en fazla 120 saniyelik bir kesit seç.')
            if sample is not None:
                sample(frame, frames, fps)
            small = cv2.resize(frame, (48, 80), interpolation=cv2.INTER_AREA)
            colors.append(small.mean(axis=(0,1)))
            if prev is not None:
                diff = cv2.absdiff(prev, small)
                score = float(diff.mean())
                if score >= 18 and np.mean(diff.max(axis=2) >= 32) >= .35:
                    if not changes or frames - changes[-1][0] > .25 * fps:
                        changes.append((frames, score))
                    elif score > changes[-1][1]:
                        changes[-1] = (frames, score)
            prev = small
            frames += 1
        if not frames or expected > frames + 1:
            raise ValueError('Tüm kareler okunamadı. Başka bir kodlama dene.')
        hard = [i for i, _ in changes]
        return dict(width=w, height=h, fps=fps, frames=frames, seconds=frames/fps,
                    cuts=sorted(hard + gradual(colors, fps, hard)))
    finally:
        cap.release()


def review(data, start=0):
    if not math.isfinite(start) or start < 0:
        raise ValueError('Başlangıç negatif olamaz.')
    notes = []
    if start + 9 > data['seconds'] + .00001:
        notes.append('9 saniyelik kaynak aralığı sığmıyor.')
    if abs(data['width']/data['height'] - 9/16) > .005:
        notes.append('9:16 kadrajı kontrol et.')
    if min(data['width'], data['height']) < 340:
        notes.append('Kısa kenar 340 pikselin altında.')
    if abs(data['fps']-24) > .001:
        notes.append('Kurgu öncesi 24 sabit fps dönüşümünü doğrula.')
    if any(start < i/data['fps'] < start+9 for i in data['cuts']):
        notes.append('Aralıkta ani değişim var. Kesintisiz çekimi kontrol et.')
    return notes


def transitions(data, start, looks):
    """Output seconds, source seconds and first frame after each edit."""
    if looks not in (2, 3, 4) or not math.isfinite(start) or start < 0:
        raise ValueError('Geçersiz plan')
    if start + 9 > data['seconds'] + .00001:
        return []
    rows = []
    for i in range(1, looks):
        output = 8 * i / looks
        source = start + .5 + output
        frame = math.floor(source * data['fps'] + .5)
        if 0 < frame < data['frames']:
            rows.append((output, source, frame))
    return rows


def draft(looks, scene, model):
    js = """
    const [n,scene,model]=process.argv.slice(1)
    const plan=require('./trend-brief.cjs').brief('donus',Number(n),scene)
    const offer=require('./offers.cjs').offer(0,plan.looks,model)
    const {cost}=require('./pricing.cjs').quote(plan.looks,8,model)
    const pilot=plan.looks===2?require('./benchmark.cjs').forecast(model.toLowerCase(),3):null
    console.log(JSON.stringify({plan,offer,cost,pilot}))
    """
    raw = subprocess.check_output(['node','-e',js,str(looks),scene,model],
                                  cwd=ROOT, timeout=10)
    return json.loads(raw)


def can_review(item, notes, sample):
    return (not sample and not notes and item['offer']['reason'] is None
            and (item['pilot'] is None or item['pilot']['withinCap'])
            and item['plan']['liveLimit'] == 0 and not item['plan']['publish'])


def gui():
    import tkinter as tk
    from tkinter import filedialog
    from concurrent.futures import ThreadPoolExecutor
    from PIL import Image, ImageTk
    root = tk.Tk()
    root.title('Project V • Referans inceleme')
    root.configure(bg='#100d19')
    root.geometry('820x710')
    root.minsize(680, 640)
    pool = ThreadPoolExecutor(max_workers=1)
    state = {}

    def label(text, size=11, color='#ddd5ec'):
        obj = tk.Label(root, text=text, font=('Segoe UI', size), bg='#100d19',
                       fg=color, justify='left', anchor='w', wraplength=650)
        obj.pack(fill='x', padx=24, pady=4)
        return obj

    def button(parent, text, fn):
        b = tk.Button(parent, text=text, command=fn, bg='#c6abff', fg='#181227',
                      font=('Segoe UI', 10, 'bold'), relief='flat', padx=14, pady=6)
        b.pack(side='left', padx=4)
        return b

    label('V    /    EKİP     •     YEREL ANALİZ', 10, '#c6abff')
    label('Referans çekimini kontrol et', 21, 'white')
    label('Yalnız izinli çekimleri seç. Görüntüler yüklenmez veya kaydedilmez.')
    tools = tk.Frame(root, bg='#100d19')
    tools.pack(fill='x', padx=20, pady=8)
    info = label('MP4, MOV veya M4V   ·   En fazla 120 sn')
    cuts = label('Ani değişim adayları')
    pane = tk.Frame(root, bg='#100d19')
    pane.pack(fill='x', padx=24)
    listing = tk.Listbox(pane, height=7, width=27, bg='#211a30', fg='white',
                         selectbackground='#703db2', font=('Segoe UI', 11), exportselection=False)
    listing.pack(side='left', fill='y')
    bar = tk.Scrollbar(pane, command=listing.yview)
    bar.pack(side='left', fill='y')
    listing.config(yscrollcommand=bar.set)
    images = []
    for _ in range(2):
        box = tk.Label(pane, bg='#100d19', fg='white', compound='top')
        box.pack(side='left', padx=12)
        images.append(box)

    def preview(event=None):
        if not listing.curselection():
            return
        n = state['positions'][listing.curselection()[0]]
        cap = cv2.VideoCapture(str(state['path']))
        try:
            cap.set(cv2.CAP_PROP_POS_FRAMES, n-1)
            for box, pos in zip(images, [n-1, n]):
                ok, frame = cap.read()
                if not ok:
                    box.config(image='', text='Kare okunamadı')
                    continue
                im = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                im.thumbnail((155, 142))
                box.photo = ImageTk.PhotoImage(im)
                box.config(image=box.photo, text=f'Kare {pos}')
        finally:
            cap.release()

    listing.bind('<<ListboxSelect>>', preview)
    row = tk.Frame(root, bg='#100d19')
    row.pack(fill='x', padx=24, pady=8)
    tk.Label(row, text='Başlangıç (sn)', fg='white', bg='#100d19').pack(side='left')
    start = tk.StringVar(value='0')
    tk.Entry(row, width=8, textvariable=start).pack(side='left', padx=8)
    tk.Label(row, text='Kombin', fg='white', bg='#100d19').pack(side='left')
    looks = tk.IntVar(value=2)
    result = label('9 saniyelik referans → 8 sn kurgu', 11, '#c6abff')

    def plan():
        if not state:
            return
        listing.delete(0, 'end')
        state['positions'] = []
        for box in images:
            box.config(image='', text='')
            box.photo = None
        d = state['data']
        try:
            t = float(start.get().replace(',', '.'))
            notes = review(d, t)
            rows = transitions(d, t, looks.get())
        except ValueError:
            result.config(text='Geçerli bir başlangıç saniyesi gir.')
            cuts.config(text='')
            return
        for i, (out, src, n) in enumerate(rows, 1):
            state['positions'].append(n)
            listing.insert('end', f'{i}→{i+1}   {out:.2f} → {src:.2f} sn')
        for n in d['cuts']:
            state['positions'].append(n)
            listing.insert('end', f'Ani değişim   {n/d["fps"]:.3f} sn')
        cuts.config(text=f'{len(rows)} geçiş (kurgu → kaynak)   ·   {len(d["cuts"])} ani değişim (tüm çekim)')
        text = f'Kaynak {t:g}–{t+9:g} sn   ·   Kurgu 8 sn   ·   Geçişlerde pozu elle karşılaştır.'
        result.config(text=text+'\n'+' '.join(notes))
        if state['positions']:
            listing.selection_set(0)
            preview()

    tk.OptionMenu(row, looks, 2, 3, 4, command=lambda _: plan()).pack(side='left')
    button(row, 'Aralığı kontrol et', plan)
    options = tk.Frame(root, bg='#100d19')
    options.pack(fill='x', padx=24)
    scene = tk.StringVar(value='avlu')
    model = tk.StringVar(value='Standard')
    for var, values in [(scene, ('avlu', 'atolye')), (model, ('Standard', 'Pro'))]:
        tk.OptionMenu(options, var, *values).pack(side='left')
    status = label('Taslak onayı yalnızca bu oturumda geçerli.', 10)

    def reset(*_):
        status.config(text='Taslak onaylanmadı · Canlı harcama kapalı')

    for var in (scene, model, start, looks):
        var.trace_add('write', reset)

    def show_draft():
        if not state:
            status.config(text='Önce çekim seç veya örnekle dene.')
            return
        plan()
        try:
            t = float(start.get().replace(',', '.'))
            notes = review(state['data'], t)
        except ValueError:
            return
        try:
            item = draft(looks.get(), scene.get(), model.get())
        except (OSError, subprocess.SubprocessError, ValueError):
            status.config(text='Plan alınamadı. Node.js kurulumunu kontrol et.')
            return
        offer, recipe = item['offer'], item['plan']
        lines = [f"Outfit Spin   /   {looks.get()} kombin   /   {scene.get()}   /   {model.get()}",
                 f"Demo hesabı {item['cost']/1000:.3f} USD   ·   Hedef {offer['amount']} jeton",
                 "50 TL/USD · %30 kesinti · %20 maliyet payı · Vergi hariç",
                 "Çevrimdışı tahmin · Üretim ve yayın kapalı", ""]
        if item['pilot']:
            pilot = item['pilot']
            lines.append(f"Quality pilotu · 3/3 kabul · %20 pay dahil {pilot['reserve']/1000:.3f} USD · {pilot['target']} jeton")
            if not pilot['withinCap']:
                lines.append('DUR · Quality pilotu 1,50 USD sınırını aşıyor.')
        else:
            lines.append('Quality pilot hesabı yalnızca iki kombin için mevcut.')
        if offer['reason']:
            lines.append('DUR · 1,50 USD maliyet sınırı aşıldı.')
        if state['sample']:
            lines.append('Örnek klip · Onay kapalı.')
        lines.extend(notes)
        for clip in recipe['clips']:
            a, b = clip['reference']
            lines.extend(['', f"Çekim {t+a/24:.3f}–{t+b/24:.3f} sn   /   Kurgu {clip['output'][0]/24:.3f}–{clip['output'][1]/24:.3f} sn",
                          clip['prompt']])
        win = tk.Toplevel(root)
        win.title('Project V · Ekip taslağı')
        win.configure(bg='#100d19')
        win.transient(root)
        win.grab_set()
        body = tk.Text(win, width=68, height=18, wrap='word', bg='#211a30',
                       fg='white', font=('Segoe UI', 11), padx=16, pady=12)
        body.insert('end', '\n'.join(lines))
        body.config(state='disabled')
        body.pack(fill='both', expand=True)
        checked = tk.BooleanVar(win)
        def approve():
            if checked.get() and can_review(item, notes, state['sample']):
                status.config(text=f"Taslak onaylandı · {offer['amount']} deneme jetonu · Yalnız bu oturum")
                win.destroy()
        if can_review(item, notes, state['sample']):
            tk.Checkbutton(win, variable=checked, text='Kullanım iznini, kadrajı ve geçiş pozlarını doğruladım.',
                           bg='#100d19', fg='white', selectcolor='#703db2').pack()
            button(win, 'Taslağı onayla', approve)
        button(win, 'Kapat', win.destroy)

    button(options, 'Taslağı ve fiyatı incele', show_draft)
    label('Kare numaraları sıfırdan başlar. Süre ve zamanlar ortalama fps üzerinden tahmin edilir. Flaş ve hızlı hareket yanlış alarm verebilir. Ücretli işlem kapalı.', 10)

    def choose(sample=False):
        path = ROOT/'mobile/clips/weekly.mp4' if sample else filedialog.askopenfilename(
            filetypes=[('Video', '*.mp4 *.mov *.m4v')])
        if not path:
            return
        state.clear()
        start.set('0')
        listing.delete(0, 'end')
        for box in images:
            box.config(image='', text='')
            box.photo = None
        for b in buttons:
            b.config(state='disabled')
        info.config(text='Kareler inceleniyor…')
        cuts.config(text='')
        result.config(text='')
        task = pool.submit(analyze, path)

        def done():
            if not task.done():
                root.after(100, done)
                return
            for b in buttons:
                b.config(state='normal')
            try:
                d = task.result()
            except ValueError as exc:
                info.config(text=str(exc))
                return
            except Exception:
                info.config(text='Video çözülemedi.')
                return
            state.update(path=path, data=d, sample=sample)
            info.config(text='{width} × {height} px   ·   {fps:.3f} fps   ·   {frames} kare   ·   {seconds:.2f} sn'.format(**d))
            plan()
        done()
    buttons = [button(tools, 'Çekim seç', choose), button(tools, 'Örnekle dene', lambda: choose(True))]
    root.mainloop()
    pool.shutdown(wait=False)


if __name__ == '__main__':
    if len(sys.argv)==1:
        gui()
    else:
        data=analyze(sys.argv[1])
        print(json.dumps(dict(data, notes=review(data), pricing=costs()), ensure_ascii=True))
