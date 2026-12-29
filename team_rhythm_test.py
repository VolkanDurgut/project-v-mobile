import unittest
import tkinter as tk
from time import monotonic,sleep
from team_rhythm import rhythm,brief,open_rhythm,PLANS


class Rhythm(unittest.TestCase):
    def test_plans(self):
        for i,(length,cuts) in enumerate([(8,[96]),(9,[72,144]),(6,[])]):
            data=dict(fps=24,seconds=length,cuts=cuts)
            self.assertEqual(rhythm(data)[0],i)
            for n,plan in enumerate(PLANS):
                text=brief(data,n)
                self.assertEqual(text.count('Dikey 9:16'),len(plan[1]))
                self.assertIn(f'0,5–{plan[2]},5',text)

    def test_sample(self):
        root=tk.Tk()
        root.withdraw()
        try:
            open_rhythm(root)
            win=root.winfo_children()[0]
            top,row,box,_=win.winfo_children()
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
        finally:
            root.destroy()


if __name__=='__main__':
    unittest.main()
