import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
from team_studio import cover_frame, save


class CoverTest(unittest.TestCase):
    def test_local_cover(self):
        for clip, count in [('outfit',192),('luxury',144),('weekly',360)]:
            path=Path(__file__).parent/'mobile'/'clips'/(clip+'.mp4')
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
