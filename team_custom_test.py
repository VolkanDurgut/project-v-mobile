import tkinter as tk
import unittest
from unittest.mock import Mock, patch
from pathlib import Path
from tempfile import TemporaryDirectory

import cv2
from team_custom import checked, read_plan, write_plan, timeline, editor
from team_cuts import cut


class Custom(unittest.TestCase):
    plan=('Gece',('Dön','Yürü'),(2,3),48)

    def test_auto_cover(self):
        from team_custom import cover_frame,suggest,prompt_text
        from PIL import Image
        black=Image.new('L',(30,60),0)
        clear=Image.new('L',(30,60),60)
        clear.paste(210,(8,10,24,50))
        self.assertEqual(cover_frame([4,2],[(2,black),(5,clear)]),120)
        self.assertEqual(cover_frame([1,3]),60)
        with self.assertRaises(ValueError):
            cover_frame([0])
        data=dict(seconds=6,motion=[(0,4,'Dönüş'),(4,6,'Yürüyüş')])
        plan=suggest(data)
        self.assertEqual(plan[0],'2 Kombin · Dönüş')
        self.assertEqual(suggest(data,'Avlu')[0],'Avlu')
        self.assertIn('Kurgu 4–6 sn',prompt_text(plan))

    def test_storage(self):
        with TemporaryDirectory() as folder:
            target=Path(folder)/'test.vcut.json'
            write_plan(target,self.plan)
            self.assertEqual(read_plan(target),self.plan)
            with self.assertRaises(FileExistsError):
                write_plan(target,self.plan)
            self.assertIn('2–5 sn',timeline(self.plan))
            for durations,cover in [([1],0),([1,60],0),([0,1],0),([1,True],0),([2,3],120),([2,3],-1)]:
                with self.assertRaises(ValueError):
                    checked('Test',self.plan[1],durations,cover)
            for count in range(1,6):
                checked('Test',['Poz']*count,[1]*count,count*24-1)

    def test_editor(self):
        root=tk.Tk()
        root.withdraw()
        self.addCleanup(root.destroy)
        use=Mock()
        editor(root,self.plan,use)
        win=root.winfo_children()[0]
        button=win.winfo_children()[-1].winfo_children()[-1]
        with patch('tkinter.messagebox.askokcancel',side_effect=[False,True]):
            button.invoke()
            use.assert_not_called()
            button.invoke()
        use.assert_called_once_with(self.plan)

    def test_cards(self):
        from team_custom import references
        source=Path(__file__).parent/'mobile/clips/weekly.mp4'
        previews=references(source,dict(seconds=5,frames=120,fps=24),(2,3))
        self.assertEqual([at for at,_ in previews],[1,3.5])
        root=tk.Tk()
        root.withdraw()
        self.addCleanup(root.destroy)
        editor(root,self.plan,Mock(),previews)
        win=root.winfo_children()[0]
        def cell(r,c):
            return win.grid_slaves(row=r,column=c)[0]
        self.assertTrue(cell(3,0)['image'])
        self.assertIn('2/2',cell(1,2)['text'])
        cell(3,2).delete(0,'end')
        cell(3,2).insert(0,'4')
        self.assertIn('4–7 sn',cell(4,0)['text'])
        cell(3,1).delete(0,'end')
        self.assertIn('1/2',cell(1,2)['text'])
        self.assertIn('Hareketi düzenle (1)',cell(10,0)['text'])
        cell(4,2).delete(0,'end')
        self.assertIn('Tam saniye gir (2)',cell(10,0)['text'])
        with TemporaryDirectory() as folder:
            target=Path(folder)/'other.vcut.json'
            write_plan(target,self.plan)
            with patch('tkinter.filedialog.askopenfilename',return_value=str(target)):
                win.winfo_children()[-1].winfo_children()[0].invoke()
            self.assertFalse(cell(3,0)['image'])
            info=next(w for w in win.grid_slaves(row=8,column=1) if isinstance(w,tk.Label))
            self.assertEqual(cell(8,1).get(),'48')
            self.assertIn('Kombin 2',info['text'])
            cell(8,3).invoke()
            self.assertIn('3.50 sn',info['text'])
            self.assertIn('2/2',cell(1,2)['text'])

    def test_cut(self):
        clips=Path(__file__).parent/'mobile'/'clips'
        with TemporaryDirectory() as folder:
            paths=[clips/'outfit.mp4',clips/'weekly.mp4']
            video,cover=cut(self.plan,paths,folder)
            cap=cv2.VideoCapture(str(video))
            try:
                self.assertEqual(cap.get(cv2.CAP_PROP_FRAME_COUNT),120)
                self.assertEqual(cap.get(cv2.CAP_PROP_FPS),24)
            finally:
                cap.release()
            cap=cv2.VideoCapture(str(paths[1]))
            try:
                for _ in range(round(cap.get(cv2.CAP_PROP_FPS)*.5)+1):
                    ok,img=cap.read()
                    self.assertTrue(ok)
                expected=cv2.resize(img,(540,960),interpolation=cv2.INTER_AREA)
                self.assertEqual(cover.read_bytes(),cv2.imencode('.jpg',expected)[1].tobytes())
            finally:
                cap.release()


    def test_suggestion(self):
        from team_custom import suggest, prompt_text
        from team_motion_review import reviewed
        data=dict(seconds=8,motion=[(0,.2,'Belirsiz'),(.2,3.8,'Dönüş'),(3.8,8,'Yürüyüş')])
        plan=suggest(reviewed(data,{2:'Poz değişimi'}),'Avlu')
        self.assertEqual(plan[2],(4,4))
        self.assertEqual(plan[3],48)
        self.assertIn('Dönüş',plan[1][0])
        self.assertIn('Poz değişimi',plan[1][1])
        self.assertEqual(prompt_text(plan).count('Dikey 9:16'),2)
        long=suggest(dict(seconds=120,motion=[(i,i+10,'Belirsiz') for i in range(0,120,10)]))
        with self.assertRaisesRegex(ValueError,'1, 2, 3, 4, 5'):
            prompt_text(long)
        old='Belirsiz · Öneri olarak kameraya bak ve sabit dur. Hareketi kontrol et.'
        with self.assertRaisesRegex(ValueError,'Kombin 2'):
            prompt_text(('Eski',('Dön',old),(4,4),48))
        self.assertNotIn('sabit dur',str(long))
        self.assertEqual(sum(long[2]),60)
        self.assertEqual(len(long[2]),5)
        self.assertTrue(all('Belirsiz' in text for text in long[1]))
        self.assertEqual(suggest(dict(seconds=.4,motion=[(0,.4,'Dönüş')]))[2],(1,))
