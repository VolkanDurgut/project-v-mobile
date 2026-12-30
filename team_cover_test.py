import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
from team_studio import cover_frame, save, cover_score, suggest_covers


class CoverTest(unittest.TestCase):
    def test_pose_bonus(self):
        from types import SimpleNamespace
        from team_pose import cover_bonus
        def point(x,y):
            return SimpleNamespace(x=x,y=y,visibility=.95,presence=.95)
        points=[point(.5,.9) for _ in range(33)]
        points[0],points[11],points[12]=point(.5,.2),point(.38,.35),point(.62,.35)
        full=cover_bonus([points])
        portrait=cover_bonus([points[:13]])
        self.assertGreater(full,portrait)
        self.assertGreater(portrait,0)
        self.assertEqual(cover_bonus([]),0)
        self.assertEqual(cover_bonus([points,points]),0)
        points[0].x=.75
        self.assertLess(cover_bonus([points]),portrait)
        points[0].visibility=.2
        self.assertEqual(cover_bonus([points]),0)
        points[0]=point(.5,.04)
        self.assertEqual(cover_bonus([points]),0)

    def test_ranking(self):
        from unittest.mock import patch
        from PIL import ImageFilter
        import threading
        path=Path(__file__).parent/'mobile'/'clips'/'outfit.mp4'
        sharp=cover_frame(path,0)[0]
        blurry=sharp.filter(ImageFilter.GaussianBlur(8))
        self.assertGreater(cover_score(sharp),cover_score(blurry))
        for color in ('black','white','gray'):
            self.assertIsNone(cover_score(Image.new('RGB',(360,640),color)))
        with patch('team_studio.cover_frame',return_value=(sharp,90,24)) as read:
            self.assertEqual(len(suggest_covers(path,90)),1)
            self.assertEqual(read.call_count,35)
            stop=threading.Event()
            stop.set()
            self.assertEqual(suggest_covers(path,90,stop),[])
            self.assertEqual(read.call_count,35)
        with patch('team_studio.cover_frame',side_effect=ValueError):
            self.assertEqual(suggest_covers(path,5),[])

    def test_local_cover(self):
        for clip, count in [('outfit',192),('luxury',144),('weekly',360)]:
            path=Path(__file__).parent/'mobile'/'clips'/(clip+'.mp4')
            picks=suggest_covers(path,count)
            self.assertEqual(len(set(i for i,_ in picks)),5)
            self.assertTrue(all(0<=i<count and t.size==(72,128) for i,t in picks))
            for index in (0,count//2,count-1):
                frame,total,fps=cover_frame(path,index)
                self.assertEqual((frame.size,total,fps),((360,640),count,24))
            with self.assertRaises(ValueError):
                cover_frame(path,count)
            with TemporaryDirectory() as root:
                args=('Demo',1,2,40,path,frame)
                with self.assertRaises(ValueError):
                    save(*args,False,True,Path(root))
                save(*args,True,True,Path(root))
                with Image.open(next(Path(root).glob('*.jpg'))) as cover:
                    self.assertEqual(cover.size,(360,640))
                self.assertEqual(len(list(Path(root).glob('*.draft'))),1)
                self.assertFalse(list(Path(root).glob('*.json')))
