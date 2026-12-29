import unittest
from spin_motion import prepare, ROOT, TemporaryDirectory, Path
from spin_edit_test import read
from spin_edit import assemble
import numpy as np


class Motion(unittest.TestCase):
    def test_rehearsal(self):
        with TemporaryDirectory() as tmp:
            dest = Path(tmp)/'motion'
            src = ROOT/'mobile/clips/weekly.mp4'
            plan = prepare(src,dest,1.5)
            self.assertTrue(plan['offline'])
            self.assertEqual(plan['liveLimit'],0)
            a,b = [dest/j['file'] for j in plan['jobs']]
            for j in plan['jobs']:
                self.assertFalse(j['input']['keep_original_sound'])
                self.assertEqual(j['input']['character_orientation'],'video')
            edited = assemble(a,b,Path(tmp)/'test.mp4')
            for i in (0,95,96,191):
                # Align the edit boundary with the weekly clip's scene cut at 144.
                original = read(src,i+48)
                middle = read(a if i<96 else b,i%96+12)
                final = read(edited,i)
                self.assertLess(np.abs(original-middle).mean(),10)
                self.assertLess(np.abs(middle-final).mean(),10)
                if i in (95,96):
                    wrong = read(src,144 if i==95 else 143)
                    self.assertLess(np.abs(final-original).mean(),np.abs(final-wrong).mean())
            with self.assertRaises(ValueError):
                prepare(src,dest)
            with self.assertRaises(ValueError):
                prepare(ROOT/'mobile/clips/luxury.mp4',Path(tmp)/'short')
            self.assertFalse((Path(tmp)/'short').exists())


if __name__ == '__main__':
    unittest.main()
