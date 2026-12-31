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
    def test_visual_events(self):
        from spin_edit import visual_events, review_frames
        def solid(value):
            return np.full((16,9,3),value,np.uint8)
        clip=[solid(70+i%10*2 if i<96 else 180+i%10*2) for i in range(192)]
        self.assertEqual(visual_events(clip),[])
        clip[0:2]=[solid(0)]*2
        clip[22]=solid(245)
        clip[40:52]=[solid(100)]*12
        clip[180:]=[solid(0)]*12
        self.assertEqual(visual_events(clip),[(0,1,'Kararma'),(22,22,'Ani görüntü değişimi'),
                          (40,51,'Olası donma'),(180,191,'Kararma')])
        self.assertEqual(visual_events([solid(70)]*11),[])
        self.assertEqual(len(visual_events([solid(70)]*12+[solid(180)]*12)),2)
        samples=[]
        review_frames(ROOT/'mobile/clips/outfit.mp4',samples)
        self.assertEqual(len(samples),192)
        self.assertEqual(samples[-1].shape,(160,90,3))

    def test_event_selection(self):
        import tkinter as tk
        from unittest.mock import patch
        from spin_inputs import confirm_cut
        root=tk.Tk()
        root.withdraw()
        seen=[]
        def inspect():
            win=root.winfo_children()[0]
            try:
                report=next(w for w in win.winfo_children() if isinstance(w,tk.Listbox))
                report.selection_set(0)
                report.event_generate('<<ListboxSelect>>')
                seen.extend(w['text'] for w in win.winfo_children()
                            if isinstance(w,tk.Label) and w['image'])
            finally:
                win.destroy()
        try:
            root.after(50,inspect)
            with patch('spin_edit.visual_events',return_value=[(48,59,'Olası donma')]):
                confirm_cut(root,ROOT/'mobile/clips/outfit.mp4')
            self.assertEqual(seen,['Önizleme · 2.00 sn','Önizleme · 2.46 sn'])
        finally:
            root.destroy()

    def test_shift(self):
        from spin_edit import cut_shifts, cut_hint
        rng = np.random.default_rng(43)
        frame = rng.integers(0,256,(640,360,3),dtype=np.uint8)
        for x,y in [(25,0),(0,-42),(0,0)]:
            shifted=cv2.warpAffine(frame,np.float32([[1,0,x],[0,1,y]]),(360,640))
            for delta in cut_shifts(frame,shifted):
                np.testing.assert_allclose(delta,[x/3.6,y/6.4],atol=.5)
        changed=frame.copy()
        changed[:,100:260]=rng.integers(0,256,(640,160,3),dtype=np.uint8)
        edges,center=cut_shifts(frame,changed)
        np.testing.assert_allclose(edges,[0,0],atol=.5)
        self.assertIsNone(center)
        changed[:,100:260]=np.roll(frame[:,100:260],40,axis=0)
        edges,center=cut_shifts(frame,changed)
        np.testing.assert_allclose(edges,[0,0],atol=.5)
        np.testing.assert_allclose(center,[0,6.25],atol=.5)
        self.assertIn('aşağı',cut_hint(frame,changed))
        self.assertEqual(cut_shifts(frame,np.zeros_like(frame)),(None,None))

    def test_review_pairs(self):
        from spin_edit import review_frames, REVIEW_PAIRS
        from spin_inputs import confirm_cut, prepare
        import tkinter as tk
        clip=ROOT/'mobile/clips/outfit.mp4'
        frames=review_frames(clip)
        self.assertEqual(sorted(frames),[0,48,95,96,144,191])
        for i,frame in frames.items():
            self.assertLess(np.abs(frame[:,:,::-1]-read(clip,i)).mean(),1)
        with self.assertRaises(ValueError):
            review_frames(ROOT/'mobile/clips/luxury.mp4')
        root=tk.Tk()
        root.withdraw()
        seen=[]
        def inspect():
            win=root.winfo_children()[0]
            try:
                children=win.winfo_children()
                labels=[w for w in children if isinstance(w,tk.Label) and w['image']]
                for group in children:
                    for btn in group.winfo_children():
                        if isinstance(btn,tk.Button):
                            btn.invoke()
                            seen.append([w['text'] for w in labels])
            finally:
                win.destroy()
        try:
            refs=[prepare(ROOT/f'mobile/covers/look-{i}.jpg') for i in range(3)]
            root.after(50,inspect)
            self.assertFalse(confirm_cut(root,clip,refs))
            self.assertEqual(seen,[[f'Kombin 1 · {a/24:.2f} sn',f'Kombin 2 · {b/24:.2f} sn']
                                   for _,a,b in REVIEW_PAIRS])
        finally:
            root.destroy()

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
