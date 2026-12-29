import unittest
import tkinter as tk
from pathlib import Path
from team_motion_review import reviewed,frames,review_motion
from team_rhythm import rhythm,brief

VIDEO=Path(__file__).parent/'mobile/clips/weekly.mp4'
DATA=dict(seconds=15,fps=24,cuts=[72,144,216,288],motion=[(i,i+3,'Belirsiz') for i in range(0,15,3)])


class Review(unittest.TestCase):
    def test_change(self):
        changes={0:'Yürüyüş',1:'Yürüyüş',2:'Yürüyüş'}
        result=reviewed(DATA,changes)
        changes.clear()
        self.assertEqual(rhythm(result)[0],2)
        self.assertEqual(rhythm(reviewed(result,{}))[0],1)
        self.assertIn('3/5 bölüm',brief(result,2))
        self.assertNotIn('decisions',DATA)
        with self.assertRaises(ValueError):
            reviewed(DATA,{5:'Dönüş'})

    def test_frames(self):
        for i in range(5):
            positions=[p for p,_ in frames(VIDEO,DATA,i)]
            self.assertEqual(len(set(positions)),3)
            self.assertTrue(all(i*72<=p<(i+1)*72 for p in positions))

    def test_gui(self):
        root=tk.Tk()
        root.withdraw()
        results=[]
        try:
            review_motion(root,VIDEO,DATA,results.append)
            win=root.winfo_children()[0]
            buttons={b['text']:b for row in win.winfo_children() for b in row.winfo_children() if isinstance(b,tk.Button)}
            for name in ('Dönüş','Sonraki ›','Yürüyüş','Geri al','Plana uygula'):
                buttons[name].invoke()
            self.assertEqual(results[0]['decisions'],{0:'Dönüş'})
            review_motion(root,VIDEO,results[0],results.append)
            root.winfo_children()[0].destroy()
            self.assertEqual(len(results),1)
        finally:
            root.destroy()
