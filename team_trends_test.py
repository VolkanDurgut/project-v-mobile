import unittest
import sqlite3
from datetime import datetime, timezone, timedelta
from team_trends import growth, by_speed
from tempfile import TemporaryDirectory
from pathlib import Path
import tkinter as tk
from tkinter import ttk
from unittest.mock import patch
from team_trends import canonical, connect, save, ranked, score, show

URL='https://www.instagram.com/reel/Test_1/?igsh=private'


class Trends(unittest.TestCase):
    def test_upgrade(self):
        with TemporaryDirectory() as folder:
            path=Path(folder)/'legacy.sqlite'
            old=sqlite3.connect(path)
            old.execute("CREATE TABLE candidates(code TEXT PRIMARY KEY,url,title,views,likes,chosen,updated)")
            old.execute("INSERT INTO candidates VALUES('Test_1',?,'a',100000,3000,1,'2026-12-24 08:00:00')",(canonical(URL),))
            old.commit()
            old.close()
            db=connect(path)
            end=datetime(2026,12,25,8,tzinfo=timezone.utc)
            save(db,URL,'a',800000,4000,now=end)
            db.close()
            db=connect(path)
            try:
                speed,*details=growth(db,ranked(db,True)[0])
                self.assertAlmostEqual(speed,700000/24)
                self.assertEqual(details,[700000,700,24])
                self.assertEqual(db.execute('SELECT count(*) FROM measures').fetchone()[0],2)
                db.execute('DELETE FROM candidates')
                self.assertFalse(db.execute('SELECT * FROM measures').fetchall())
            finally:
                db.close()

    def test_speed(self):
        db=connect(':memory:')
        self.addCleanup(db.close)
        start=datetime(2026,12,24,8,tzinfo=timezone.utc)
        for link,v,d in [(URL,100,500),(URL.replace('Test_1','Big'),1000000,100)]:
            save(db,link,'a',v,1,now=start)
            save(db,link,'a',v+d,1,now=start+timedelta(minutes=59))
            self.assertIsNone(growth(db,ranked(db)[0]))
            save(db,link,'a',v+d,1,now=start+timedelta(hours=1))
        self.assertEqual(ranked(db)[0][0],'Big')
        self.assertEqual(by_speed(db,ranked(db))[0][0],'Test_1')
        with self.assertRaises(ValueError):
            save(db,URL,'a',100,50,now=start)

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
                with patch('team_rhythm.open_rhythm') as prepare:
                    buttons['Üretim planı hazırla'].invoke()
                    prepare.assert_not_called()
                    buttons['Üretim seçimini değiştir'].invoke()
                    table.selection_set('Test_1')
                    buttons['Üretim planı hazırla'].invoke()
                    prepare.assert_called_once_with(win,idea='Test')
                buttons['Yalnız seçilenler'].invoke()
                self.assertEqual(len(table.get_children()),1)
                table.selection_set('Test_1')
                buttons['Ölçüm geçmişi'].invoke()
                log=next(w for w in win.winfo_children() if isinstance(w,tk.Toplevel))
                self.assertEqual(log.winfo_children()[0].size(),2)
                log.destroy()
                with patch('tkinter.messagebox.askyesno',return_value=False):
                    buttons['Sil'].invoke()
                win.destroy()
                db=connect(path)
                self.assertEqual(len(ranked(db,True)),1)
                db.close()
        finally:
            root.destroy()
