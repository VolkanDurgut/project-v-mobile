import unittest
import tkinter as tk
from time import monotonic,sleep
from team_rhythm import rhythm,brief,open_rhythm,PLANS


class Rhythm(unittest.TestCase):
    def test_packages(self):
        from team_rhythm import production_package
        for index,(looks,total) in enumerate([(2,8),(3,9),(1,6)]):
            item=production_package(dict(motion=[(0,1,'Dönüş')]),index,'x'*49,False)
            self.assertEqual(item['inputs'],dict(selfies=1,looks=looks))
            self.assertEqual(item['catalog']['seconds'],total)
            self.assertIn('Adı 48 karaktere kısalt',item['pending'])
            self.assertIsNone(item['catalog']['tokens'])
            self.assertFalse(item['publish'])
            self.assertEqual(item['liveLimit'],0)
            frames=[]
            for clip in item['clips']:
                frames.extend(range(*clip['outputFrames']))
                self.assertLessEqual(clip['trimSeconds'][1],clip['generateSeconds'])
                self.assertIn('9:16',clip['prompt'])
            self.assertEqual(frames,list(range(total*24)))
            self.assertIn(item['coverFrame'],frames)

    def test_plans(self):
        for i,(length,cuts) in enumerate([(8,[96]),(9,[72,144]),(6,[])]):
            data=dict(fps=24,seconds=length,cuts=cuts)
            self.assertEqual(rhythm(data)[0],i)
            for n,plan in enumerate(PLANS):
                text=brief(data,n)
                self.assertEqual(text.count('Dikey 9:16'),len(plan[1]))
                self.assertIn(f'0,5–{plan[2]},5',text)

    def test_idea(self):
        self.check_sample('Avlu')

    def test_sample(self):
        self.check_sample(None)

    def check_sample(self,idea):
        root=tk.Tk()
        root.withdraw()
        try:
            open_rhythm(root,idea=idea)
            win=root.winfo_children()[0]
            top,row,box,copy=win.winfo_children()[-4:]
            button=top.winfo_children()[1]
            button.invoke()
            until=monotonic()+15
            while button['state']=='disabled' and monotonic()<until:
                root.update()
                sleep(.05)
            self.assertIn('Öneri Üç Durak',box.get('1.0','end'))
            self.assertIn('3.00, 6.00, 9.00, 12.00',box.get('1.0','end'))
            row.winfo_children()[0].invoke()
            self.assertIn('Avlu Dönüşü · 2 kombin',box.get('1.0','end'))
            if idea:
                from unittest.mock import patch
                text=box.get('1.0','end-1c')
                self.assertTrue(text.startswith('Fikir · Avlu\nKaynak · Örnek klip · prova'))
                with patch.object(win,'clipboard_clear'), patch.object(win,'clipboard_append') as append:
                    copy.invoke()
                    append.assert_called_once_with(text)
                from tempfile import TemporaryDirectory
                from pathlib import Path
                from team_motion_review import reviewed
                def decide(parent,path,data,apply):
                    apply(reviewed(dict(data,keep=3),{0:'Dönüş'}))
                with patch('team_motion_review.review_motion',side_effect=decide):
                    top.winfo_children()[2].invoke()
                row.winfo_children()[0].invoke()
                text=box.get('1.0','end-1c')
                self.assertIn('Ekip kontrolü',text)
                self.assertIn('İlk 3 bölüm',text)
                with TemporaryDirectory() as folder:
                    path=Path(folder)/'test.vplan'
                    with patch('tkinter.filedialog.asksaveasfilename',return_value=str(path)):
                        top.winfo_children()[4].invoke()
                    self.assertNotIn('weekly.mp4',path.read_text(encoding='utf8'))
                    win.destroy()
                    open_rhythm(root)
                    win=root.winfo_children()[0]
                    top,row,box,copy=win.winfo_children()[-4:]
                    with patch('tkinter.filedialog.askopenfilename',return_value=str(path)):
                        top.winfo_children()[3].invoke()
                        self.assertEqual(text,box.get('1.0','end-1c'))
                        with patch('team_rhythm.fingerprint',return_value='wrong'), patch('tkinter.messagebox.showwarning') as warn:
                            top.winfo_children()[2].invoke()
                            warn.assert_called_once()
                        import json
                        target=path.with_name('test.vpack.json')
                        with patch('tkinter.messagebox.askokcancel',return_value=True), patch('tkinter.filedialog.asksaveasfilename',return_value=str(target)):
                            top.winfo_children()[5].invoke()
                        package=json.loads(target.read_text(encoding='utf8'))
                        self.assertEqual(package['catalog']['title'],'Avlu')
                        self.assertEqual(package['decisions'],{'0':'Dönüş'})
                        self.assertTrue(package['sample'])
                        self.assertNotIn('digest',package)
                        self.assertIn(package['clips'][0]['prompt'],text)
                        path.write_text('{}')
                        with patch('tkinter.messagebox.showerror') as error:
                            top.winfo_children()[3].invoke()
                            error.assert_called_once()
                        self.assertEqual(text,box.get('1.0','end-1c'))
        finally:
            root.destroy()


if __name__=='__main__':
    unittest.main()

class DirectCut(unittest.TestCase):
    def test_handoff(self):
        from unittest.mock import Mock, patch
        from pathlib import Path
        root=tk.Tk()
        root.withdraw()
        self.addCleanup(root.destroy)
        apply=Mock()
        open_rhythm(root,idea='Avlu',apply=apply)
        win=root.winfo_children()[0]
        top,row,box,bar=win.winfo_children()[-4:]
        transfer=bar.winfo_children()[0]
        self.assertEqual(str(transfer['state']),'disabled')
        top.winfo_children()[1].invoke()
        def wait(condition):
            until=monotonic()+30
            while not condition() and monotonic()<until:
                root.update()
                sleep(.05)
            self.assertTrue(condition())
        wait(lambda:str(transfer['state'])=='normal')
        row.winfo_children()[0].invoke()
        auto=bar.winfo_children()[1]
        def short(parent,path,data,apply):
            apply(dict(data,keep=1,motion=[(0,.2,'Belirsiz'),(.2,15,'Dönüş')],cuts=[5]))
        with patch('team_motion_review.review_motion',side_effect=short):
            top.winfo_children()[2].invoke()
        self.assertIn('0.20 sn seçildi',box.get('1.0','end'))
        with patch('tkinter.messagebox.askyesnocancel',return_value=None):
            auto.invoke()
        self.assertEqual(str(bar.winfo_children()[2]['state']),'normal')
        with patch('tkinter.messagebox.askyesnocancel',return_value=True), patch('tkinter.messagebox.askokcancel',return_value=False):
            auto.invoke()
        self.assertIn('15.00 sn seçildi',box.get('1.0','end'))
        self.assertEqual(str(bar.winfo_children()[2]['state']),'disabled')
        with patch('tkinter.messagebox.askokcancel',return_value=True):
            auto.invoke()
            edit=win.winfo_children()[-1]
            self.assertEqual(edit.title(),'Project V · Özel kurgu')
            for widget in edit.winfo_children():
                if type(widget) is tk.Menubutton and widget['state']=='normal':
                    widget.nametowidget(str(widget['menu'])).invoke(0)
            buttons=edit.winfo_children()[-1].winfo_children()
            with patch.object(win,'clipboard_clear'),patch.object(win,'clipboard_append') as copied:
                buttons[-2].invoke()
                self.assertIn('Kombin 1',copied.call_args.args[0])
            buttons[-1].invoke()
            root.update()
            draft=win.winfo_children()[-1]
            self.assertEqual(draft.title(),'Project V · Çekim planları')
            draft.destroy()
            apply.assert_not_called()
        transfer.invoke()
        cuts=win.winfo_children()[-1]
        self.assertIsInstance(cuts,tk.Toplevel)
        choose=cuts.winfo_children()[-1]
        clips=Path(__file__).parent/'mobile'/'clips'
        with patch('tkinter.filedialog.askopenfilename',side_effect=['',str(clips/'outfit.mp4'),str(clips/'weekly.mp4')]):
            choose.invoke()
            apply.assert_not_called()
            self.assertTrue(win.winfo_exists())
            choose.invoke()
            wait(lambda:apply.called)
        apply.assert_called_once()
        plan,files,temp=apply.call_args.args
        self.addCleanup(temp.cleanup)
        self.assertEqual(plan,('Avlu',*PLANS[0][1:]))
        self.assertTrue(all(Path(f).is_file() for f in files))
        self.assertFalse(win.winfo_exists())
