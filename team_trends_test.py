import unittest
from tempfile import TemporaryDirectory
from pathlib import Path
import tkinter as tk
from tkinter import ttk
from unittest.mock import patch
from team_trends import canonical, connect, save, ranked, score, show

URL='https://www.instagram.com/reel/Test_1/?igsh=private'


class Trends(unittest.TestCase):
    def test_limits(self):
        self.assertEqual(score(1000000,100000),100)
        self.assertEqual(score(10000,500),60)
        for link in ['https://instagram.com.example/reel/a','https://instagram.com/user/', 'file:///x']:
            with self.assertRaises(ValueError):canonical(link)
        db=connect(':memory:')
        self.addCleanup(db.close)
        for views,likes in [(0,0),(5,6),('1.1',0),('2M',2),(4,-1)]:
            with self.assertRaises(ValueError):save(db,URL,'test',views,likes)
        self.assertEqual(ranked(db),[])

    def test_order(self):
        db=connect(':memory:')
        self.addCleanup(db.close)
        save(db,URL,'a','125.000',5000)
        save(db,'https://instagram.com/p/B/','b',1000000,100000)
        self.assertEqual([r[2] for r in ranked(db)],['b','a'])
        save(db,'https://m.instagram.com/p/Test_1/','updated',400,40)
        self.assertEqual(len(ranked(db)),2)
        self.assertEqual(ranked(db)[1][2],'updated')
        self.assertNotIn('private',str(ranked(db)))

    def test_screen(self):
        root=tk.Tk()
        root.withdraw()
        try:
            with TemporaryDirectory() as folder:
                path=Path(folder)/'test.sqlite'
                show(root,path)
                win=root.winfo_children()[0]
                table=next(w for w in win.winfo_children() if isinstance(w,ttk.Treeview))
                controls=[c for w in win.winfo_children() for c in w.winfo_children()]
                fields=[c for c in controls if isinstance(c,tk.Entry)]
                buttons={c['text']:c for c in controls if isinstance(c,(tk.Button,tk.Checkbutton))}
                for field,x in zip(fields,[URL,'Test','10000','500']):field.insert(0,x)
                buttons['Kaydet / güncelle'].invoke()
                root.update()
                self.assertEqual(table.selection(),('Test_1',))
                buttons['Üretim seçimini değiştir'].invoke()
                buttons['Yalnız seçilenler'].invoke()
                self.assertEqual(len(table.get_children()),1)
                table.selection_set('Test_1')
                with patch('tkinter.messagebox.askyesno',return_value=False):
                    buttons['Sil'].invoke()
                win.destroy()
                db=connect(path)
                self.assertEqual(len(ranked(db,True)),1)
                db.close()
        finally:
            root.destroy()
