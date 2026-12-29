import unittest
from team_cuts import PLANS,cut,TemporaryDirectory,Path,cv2
from team_studio import save


class Cuts(unittest.TestCase):
    def test_plans(self):
        clips = Path(__file__).parent/'mobile'/'clips'
        sources = [clips/(s+'.mp4') for s in ('outfit','weekly','luxury')]
        for plan in PLANS:
            with TemporaryDirectory() as tmp:
                n = len(plan[1])
                out,cover = cut(plan,sources[:n],tmp)
                cap = cv2.VideoCapture(str(out))
                frames = 0
                while cap.grab():
                    frames += 1
                cap.release()
                self.assertEqual(frames,n*plan[2]*24)
                root = Path(tmp)/'catalog'
                with self.assertRaises(ValueError):
                    save(plan[0],n,n,40,out,cover,False,True,root)
                key = save(plan[0],n,n,40,out,cover,True,True,root)
                self.assertTrue((root/(key+'.draft')).is_file())
                self.assertFalse(list(root.glob('*.json')))
        with TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                cut(PLANS[0],[sources[0]]*2,tmp)
            with self.assertRaisesRegex(ValueError,'kısa'):
                cut(PLANS[2],[sources[2]],tmp)


if __name__=='__main__':
    unittest.main()
