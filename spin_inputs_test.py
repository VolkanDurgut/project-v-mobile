import unittest
from tempfile import TemporaryDirectory
from spin_inputs import Image, Path, BytesIO, prepare, report, gui, preview_requests


class Inputs(unittest.TestCase):
    def test_detail_hints(self):
        from PIL import ImageFilter, ImageDraw
        from spin_inputs import inspect_images, ROLES
        def jpeg(image):
            out = BytesIO()
            image.save(out, "JPEG", quality=95)
            return image.size, out.getvalue()
        sharp = Image.new("RGB", (800, 1000), "white")
        draw = ImageDraw.Draw(sharp)
        for x in range(0, 800, 80):
            draw.rectangle((x, 0, x+39, 999), fill="black")
        pair = [jpeg(sharp), jpeg(sharp.filter(ImageFilter.GaussianBlur(10)))]
        for index in (1, 0):
            lines, warnings = inspect_images(pair)
            self.assertEqual(len(lines), 2)
            self.assertEqual(len(warnings), 1)
            self.assertIn(ROLES[index], warnings[0])
            self.assertIn("ayrıntı az", warnings[0])
            pair.reverse()

    def test_acknowledge_saved(self):
        import hashlib,json
        from spin_inputs import acknowledge_saved
        pair=[((1,1),b'a'),((1,1),b'b')]
        digest=hashlib.sha256(b''.join(len(b).to_bytes(4,'big')+b for _,b in pair)).hexdigest()
        with TemporaryDirectory() as tmp:
            marker=Path(tmp)/'frame.lock'
            marker.write_text(json.dumps(dict(id='first',fingerprint=digest)))
            with self.assertRaises(ValueError):
                acknowledge_saved(pair[::-1],marker)
            self.assertEqual(json.loads(marker.read_text())['id'],'first')
            acknowledge_saved(pair,marker)
            self.assertEqual(marker.read_text(),'completed')

    def test_first_response(self):
        from spin_inputs import run_first
        from unittest.mock import patch
        from subprocess import CompletedProcess
        def picture(color, size=(90,160), fmt='JPEG'):
            image=Image.new('RGB',size,color)
            image.putpixel((0,0),(255,255,255))
            out=BytesIO()
            image.save(out,fmt)
            return size,out.getvalue()
        pair=[picture('red'),picture('blue')]
        with Image.open(BytesIO(pair[0][1])) as original:
            duplicate=BytesIO()
            original.save(duplicate,'PNG')
        with patch('subprocess.run') as run:
            for raw in [b'',b'broken',pair[0][1],duplicate.getvalue(),
                        picture('white',fmt='PNG')[1],picture('green',(160,90))[1],
                        picture('green',fmt='PNG')[1][:45]]:
                run.return_value=CompletedProcess([],0,raw)
                with self.assertRaises(ValueError):
                    run_first(pair,'fake')
            run.return_value=CompletedProcess([],0,picture('green',fmt='PNG')[1])
            size,data=run_first(pair,'fake')
            self.assertEqual(size,(90,160))
            with Image.open(BytesIO(data)) as result:
                self.assertEqual(result.format,'JPEG')
                result.load()

    def test_second_request(self):
        def sample(color, size=(90, 160)):
            buf = BytesIO()
            Image.new('RGB', size, color).save(buf, 'JPEG')
            return size, buf.getvalue()
        items = list(map(sample, ('red', 'green', 'blue')))
        self.assertTrue(preview_requests(items)[1]['pending'])
        a, b = preview_requests(items, sample('white'))
        self.assertEqual(b['model'], 'tryon-max')
        self.assertFalse(b['pending'])
        self.assertNotIn('base64', str([a, b]))
        for invalid in [*items, sample('white', (100, 100))]:
            with self.assertRaises(ValueError):
                preview_requests(items, invalid)

    def test_frame_review(self):
        import tkinter as tk
        from spin_inputs import review_frame
        buf = BytesIO()
        Image.new('RGB', (90,160), 'blue').save(buf,'JPEG')
        item = ((90,160), buf.getvalue())
        root = tk.Tk()
        root.withdraw()
        try:
            for decision in ('close','reject','accept'):
                states = []
                def click():
                    win = root.winfo_children()[0]
                    widgets = win.winfo_children()
                    save = next(w for w in widgets if isinstance(w,tk.Button) and w['text']=='Onayla')
                    states.append(str(save['state']))
                    for w in widgets:
                        if isinstance(w, tk.Checkbutton):
                            w.invoke()
                            states.append(str(save['state']))
                    if decision=='close':
                        win.destroy()
                    elif decision=='reject':
                        next(w for w in widgets if isinstance(w,tk.Button) and w['text']=='Reddet').invoke()
                    else:
                        save.invoke()
                root.after(30, click)
                self.assertEqual(review_frame(root,item,item,item,1),decision=='accept')
                self.assertEqual(states,['disabled']*3+['normal'])
        finally:
            root.destroy()

    def test_permission(self):
        from spin_inputs import authorize_first
        from unittest.mock import patch
        with patch('tkinter.messagebox.showinfo') as info, patch('tkinter.messagebox.askyesno',return_value=False) as consent, patch('tkinter.simpledialog.askstring',return_value='fake') as key:
            self.assertIsNone(authorize_first(None,0))
            info.assert_called_once()
            consent.assert_not_called()
            self.assertIsNone(authorize_first(None,3))
            key.assert_not_called()
            consent.return_value=True
            self.assertEqual(authorize_first(None,3),'fake')
            self.assertEqual(key.call_args.kwargs['show'],'*')

    def test_first_only(self):
        from spin_inputs import first_preview
        def sample(color):
            buf = BytesIO()
            Image.new('RGB', (90,160), color).save(buf, 'JPEG')
            return (90,160), buf.getvalue()
        a,b = sample('blue'),sample('green')
        plan = first_preview([a,b,None])
        self.assertEqual(plan, dict(model='product-to-model',mode='balanced',resolution='1k',
                                   ratio='9:16',images=1,liveLimit=0))
        self.assertEqual(first_preview([a,b,object()]),plan)
        for items in ([None,b],[a,None],[a,a]):
            with self.assertRaises(ValueError):
                first_preview(items)

    def test_result_files(self):
        from spin_inputs import save_result, open_result
        with TemporaryDirectory() as folder:
            src = Path(folder)/'source.jpg'
            exif = Image.Exif()
            exif[271] = 'private'
            Image.effect_noise((180,320), 42).convert('RGB').save(src,exif=exif)
            clean = open_result(src)
            self.assertNotIn(b'private', clean[1])
            dest = Path(folder)/'saved.jpg'
            with self.assertRaises(ValueError):
                save_result(dest, None)
            with self.assertRaises(ValueError):
                save_result(Path(__file__).parent/'blocked.jpg', clean)
            save_result(dest,clean)
            with self.assertRaises(FileExistsError):
                save_result(dest,clean)
            self.assertEqual(open_result(dest), clean)

    def test_first_quality(self):
        from spin_inputs import inspect_first
        def frame(im):
            buf = BytesIO()
            im.save(buf, 'JPEG')
            return (4096,4096), buf.getvalue()
        dark = Image.new('RGB',(100,300),'black')
        dark.paste('white',(0,0,5,5))
        a,b = frame(dark),frame(Image.effect_noise((200,250),40))
        summary = inspect_first([a,b,None])
        for text in ('100 × 300','ışığını','kadrajını','çözünürlük','0,225'):
            self.assertIn(text, summary)
        for pair in ([a,None], [a,((),b'bad')], [a,((),a[1]+b'extra')],
                     [a,frame(Image.new('RGB',(100,300),'red'))]):
            with self.assertRaises(ValueError):
                inspect_first(pair)

    def test_orientation(self):
        with TemporaryDirectory() as folder:
            path = Path(folder)/'a.jpg'
            exif = Image.Exif()
            exif[274], exif[271] = 6, 'private'
            Image.new('RGB', (3000, 1500)).save(path, exif=exif)
            size, data = prepare(path)
            self.assertEqual(size, (1500, 3000))
            with Image.open(BytesIO(data)) as im:
                self.assertEqual(im.size, (1024, 2048))
                self.assertFalse(im.getexif())
            with Image.open(path) as original:
                self.assertEqual(original.getexif()[271], 'private')

    def test_input(self):
        with TemporaryDirectory() as folder:
            path = Path(folder)/'a.png'
            Image.new('RGBA', (200, 600)).save(path)
            a = prepare(path)
            self.assertEqual(Image.open(BytesIO(a[1])).getpixel((0,0)), (255,255,255))
            msg, warnings = report([a, None, a])
            self.assertIn('tekrar', msg)
            self.assertEqual(len(warnings), 4)
            with self.assertRaises(ValueError):
                prepare('a.heic')

    def test_gui(self):
        import tkinter as tk
        from unittest.mock import patch
        with TemporaryDirectory() as folder:
            paths = []
            for color in ('red','green','blue'):
                path = Path(folder)/(color+'.png')
                sample = Image.new('RGB',(720,960),color)
                sample.paste('white',(0,0,80,80))
                sample.save(path)
                paths.append(str(path))
            items = list(map(prepare, paths))
            a, b = preview_requests(items)
            self.assertEqual((a['model'],a['ratio'],a['mode']), ('product-to-model','9:16','balanced'))
            self.assertEqual((b['model'],b['pending']), ('tryon-max',True))
            self.assertNotIn('base64', str([a,b]))
            with self.assertRaises(ValueError):
                preview_requests([items[0]]*3)
            with self.assertRaises(ValueError):
                preview_requests([None]*3)
            def run(root):
                root.withdraw()
                try:
                    row = next(x for x in root.winfo_children() if isinstance(x,tk.Frame))
                    for frame in row.winfo_children():
                        frame.winfo_children()[0].invoke()
                    status = root.winfo_children()[4]
                    self.assertIn('tamam',status.cget('text'))
                    with patch('tkinter.messagebox.showinfo') as dialog:
                        buttons = {x['text']: x for x in root.winfo_children() if isinstance(x, tk.Button)}
                        with patch('subprocess.check_output',return_value=b'3'), patch('spin_inputs.authorize_first') as auth, patch('spin_inputs.inspect_first',return_value='Test'), patch('tkinter.messagebox.askyesno',return_value=False) as confirm:
                            buttons['Tek kare üretim izni'].invoke()
                            confirm.assert_called_once()
                            auth.assert_not_called()
                        buttons['Giydirme adımlarını kontrol et'].invoke()
                        self.assertIn('bekleniyor', dialog.call_args.args[1])
                        result = Path(folder)/'result.png'
                        Image.new('RGB', (180, 320), 'orange').save(result)
                        with patch('tkinter.filedialog.askopenfilename', return_value=str(result)), patch('spin_inputs.review_frame',return_value=True):
                            buttons['İlk sonucu aç ve incele'].invoke()
                        self.assertIn('ikinci istek hazır', dialog.call_args.args[1])
                        self.assertIn('tryon-max',dialog.call_args.args[1])
                    saved = Path(folder)/'saved.jpg'
                    with patch('tkinter.filedialog.asksaveasfilename',return_value=str(saved)):
                        buttons['Onaylı ilk kareyi kaydet'].invoke()
                    self.assertEqual(saved.read_bytes(),prepare(result)[1])
                    with patch('tkinter.filedialog.askopenfilename',return_value=str(saved)), patch('spin_inputs.review_frame',return_value=True) as review, patch('tkinter.messagebox.showinfo'):
                        buttons['İlk sonucu aç ve incele'].invoke()
                        review.assert_called_once()
                    with patch('spin_pair.show') as show:
                        buttons['İki sonucu hareketle eşleştir'].invoke()
                        self.assertEqual(show.call_args.args[1], prepare(result))
                        with patch('tkinter.filedialog.askopenfilename', return_value='') as select:
                            show.call_args.args[2](None)
                            select.assert_called_once()
                        second = Path(folder)/'second.png'
                        Image.new('RGB',(180,320),'purple').save(second)
                        saved2 = Path(folder)/'second.jpg'
                        with patch('tkinter.filedialog.askopenfilename',return_value=str(second)), patch('spin_inputs.review_frame',side_effect=[False,True]), patch('tkinter.filedialog.asksaveasfilename',return_value=str(saved2)):
                            buttons['İkinci kareyi dene · Çevrimdışı'].invoke()
                            buttons['Onaylı ikinci kareyi kaydet'].invoke()
                            self.assertFalse(saved2.exists())
                            buttons['İkinci kareyi dene · Çevrimdışı'].invoke()
                            buttons['Onaylı ikinci kareyi kaydet'].invoke()
                            self.assertEqual(saved2.read_bytes(),prepare(second)[1])
                        show.reset_mock()
                        buttons['İki sonucu hareketle eşleştir'].invoke()
                        self.assertEqual(show.call_args.kwargs['second'],prepare(second))
                        buttons['Kombin sırasını değiştir'].invoke()
                        with patch('tkinter.filedialog.asksaveasfilename') as save:
                            buttons['Onaylı ikinci kareyi kaydet'].invoke()
                            save.assert_not_called()
                        buttons['İki sonucu hareketle eşleştir'].invoke()
                        show.assert_called_once()
                        self.assertIn('02', root.winfo_children()[1]['text'])
                    import time
                    with patch('tempfile.gettempdir',return_value=folder), patch('os.startfile') as player:
                        button = buttons['Demo video oluştur']
                        button.invoke()
                        self.assertEqual(str(button['state']), 'disabled')
                        until = time.monotonic()+20
                        while not player.called and time.monotonic()<until:
                            root.update()
                            time.sleep(.05)
                        player.assert_called_once()
                        self.assertTrue(Path(player.call_args.args[0]).is_file())
                        self.assertEqual(str(button['state']), 'normal')
                    root.winfo_children()[-2].invoke()
                    root.winfo_children()[-1].invoke()
                    self.assertIn('Eksik',status.cget('text'))
                finally:
                    root.destroy()
            with patch('tkinter.filedialog.askopenfilename',side_effect=paths), patch.object(tk.Tk,'mainloop',run):
                gui()


if __name__ == '__main__':
    unittest.main()
