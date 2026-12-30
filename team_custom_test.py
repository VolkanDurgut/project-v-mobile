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
