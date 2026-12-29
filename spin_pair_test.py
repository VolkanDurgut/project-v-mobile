import unittest
from tempfile import TemporaryDirectory
from pathlib import Path
from PIL import Image
from spin_pair import pair, clean
from unittest.mock import patch
import tkinter as tk


class Pairs(unittest.TestCase):
    def test_order(self):
        with TemporaryDirectory() as tmp:
            a,b = [Path(tmp)/name for name in ('a.png','b.png')]
            Image.new('RGB',(180,320),'red').save(a)
            with self.assertRaises(ValueError):
                pair(a,a)
            Image.new('RGB',(180,180),'blue').save(b)
            with self.assertRaises(ValueError):
                pair(a,b)
            Image.new('RGB',(180,320),'blue').save(b)
            jobs = pair(b,a)
            self.assertEqual([j['image'] for j in jobs], [clean(b)[1],clean(a)[1]])
            self.assertEqual([j['output'] for j in jobs], [(0,96),(96,192)])
            self.assertNotEqual(jobs[0]['video'], jobs[1]['video'])
            for j in jobs:
                self.assertEqual(j['trim'], (12,108))
                self.assertEqual(j['video'][4:8], b'ftyp')
            from spin_pair import show
            root = tk.Tk()
            root.withdraw()
            try:
                with patch('tkinter.filedialog.askopenfilename',side_effect=[b,a]), patch('tkinter.messagebox.askyesno',return_value=False), patch('spin_pair.pair',return_value=jobs):
                    show(root)
                    self.assertEqual(len(root.winfo_children()),1)
                    root.winfo_children()[0].destroy()
                from unittest.mock import Mock
                approved = Mock()
                with patch('tkinter.filedialog.askopenfilename',return_value=str(a)) as select, patch('tkinter.messagebox.askyesno',return_value=False), patch('spin_pair.pair_frames',return_value=jobs) as build:
                    show(root, clean(b), approved, lambda candidate: False)
                    build.assert_not_called()
                    approved.assert_not_called()
                    select.reset_mock()
                    show(root, clean(b), approved)
                    select.assert_called_once()
                    build.assert_called_once_with([clean(b), clean(a)], None)
                    approved.assert_not_called()
                    win = root.winfo_children()[0]
                    next(x for x in win.winfo_children() if isinstance(x, tk.Button)).invoke()
                    approved.assert_called_once_with()
            finally:
                root.destroy()
            self.assertEqual(set(Path(tmp).iterdir()), {a,b})


if __name__ == '__main__':
    unittest.main()
