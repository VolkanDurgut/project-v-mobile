import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
import cv2
import numpy as np
from spin_edit import assemble, ROOT


def read(path, pos):
    cap = cv2.VideoCapture(str(path))
    try:
        cap.set(cv2.CAP_PROP_POS_FRAMES, pos)
        ok, image = cap.read()
        assert ok
        return image.astype(float)
    finally:
        cap.release()


class SpinEdit(unittest.TestCase):
    def test_cut(self):
        clips = ROOT/'mobile/clips'
        a, b = clips/'luxury.mp4', clips/'weekly.mp4'
        with TemporaryDirectory() as d:
            out = assemble(a, b, Path(d)/'out.mp4')
            for pos, clip, src in [(0,a,12),(95,a,107),(96,b,12),(191,b,107)]:
                self.assertLess(np.abs(read(out,pos)-read(clip,src)).mean(), 10)
            with self.assertRaises(ValueError):
                assemble(a,b,out)

    def test_review_ui(self):
        import tkinter as tk
        import time
        from unittest.mock import patch
        from spin_inputs import gui
        from spin_edit import transition
        clips = ROOT/'mobile/clips'
        paths = [str(clips/'luxury.mp4'), str(clips/'weekly.mp4')]
        with TemporaryDirectory() as d:
            out = Path(d)/'final.mp4'
            def run(root):
                try:
                    button = next(x for x in root.winfo_children()
                                  if isinstance(x, tk.Button) and x['text']=='İki hareket klibini birleştir')
                    for save in (False, True):
                        def respond():
                            for window in root.winfo_children():
                                if isinstance(window, tk.Toplevel):
                                    if save:
                                        next(x for x in window.winfo_children() if isinstance(x, tk.Button)
                                             and x['text']=='MP4 kaydet').invoke()
                                    else:
                                        window.destroy()
                                    return
                            if time.monotonic() < deadline:
                                root.after(50, respond)
                        deadline = time.monotonic()+25
                        root.after(50, respond)
                        button.invoke()
                        while str(button['state'])=='disabled' and time.monotonic()<deadline:
                            root.update()
                            time.sleep(.04)
                        self.assertEqual(list(Path(d).iterdir()), [out] if save else [])
                    for i, frame in enumerate(transition(out)):
                        self.assertLess(np.abs(frame[:,:,::-1]-read(out,95+i)).mean(),1)
                finally:
                    root.destroy()
            with patch.object(tk.Tk,'mainloop',run), patch('os.startfile') as player, patch(
                    'tkinter.filedialog.askopenfilename',side_effect=paths*2), patch(
                    'tkinter.filedialog.asksaveasfilename',return_value=str(out)):
                gui()
                player.assert_called_once_with(str(out))

    def test_short(self):
        with TemporaryDirectory() as d:
            clip, out = Path(d)/'short.mp4', Path(d)/'out.mp4'
            w = cv2.VideoWriter(str(clip),cv2.VideoWriter_fourcc(*'mp4v'),30,(360,640))
            self.assertTrue(w.isOpened())
            for _ in range(60):
                w.write(np.zeros((640,360,3),dtype=np.uint8))
            w.release()
            with self.assertRaisesRegex(ValueError,'5 saniye'):
                assemble(ROOT/'mobile/clips/luxury.mp4',clip,out)
            self.assertFalse(out.exists())


if __name__ == '__main__':
    unittest.main()
