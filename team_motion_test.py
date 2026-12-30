import unittest
import numpy as np
from team_motion import features, classify, Tracker
from team_rhythm import rhythm


class MotionHints(unittest.TestCase):
    def test_vectors(self):
        f = np.zeros((240,160,2),np.float32)
        box = (30,20,100,200)
        def row():
            return features(f,box)
        self.assertEqual(classify([row()]*10),'Belirsiz')
        f[:,:,0]=6
        self.assertIsNone(row())
        f.fill(0)
        f[55:140,40:120,0]=4
        self.assertEqual(classify([row()]*6+[(-.02,0,.02,0)]*6),'Poz değişimi')
        f[150:210,50:110,0]=6
        self.assertEqual(classify([row()]*10),'Yürüyüş')
        f.fill(0)
        f[60:130,50:73,0]=3
        f[60:130,87:110,0]=-3
        inward = row()
        f *= -1
        self.assertEqual(classify([inward]*4+[row()]*4),'Dönüş')
        self.assertEqual(classify([inward]*4+[row()]*4+[None]*10),'Belirsiz')

    def test_cuts(self):
        t=Tracker()
        t.rows=[(i,(.02,.03,.02,0) if i<48 else None) for i in range(0,96,4)]
        data=dict(fps=24,frames=96,cuts=[48],seconds=4)
        data['motion']=t.summarize(data)
        self.assertEqual(data['motion'],[(0,2,'Yürüyüş'),(2,4,'Belirsiz')])
        self.assertEqual(rhythm(data)[0],1)
        data['motion']=[(0,4,'Yürüyüş')]
        self.assertEqual(rhythm(data)[0],2)

    def test_direction(self):
        from team_motion import direction
        from team_custom import suggest,prompt_text
        f=np.zeros((256,144,2),np.float32)
        self.assertIsNone(direction(f))
        f[:,:,1]=-4
        self.assertIsNone(direction(f))
        f.fill(0)
        f[60:180,40:100,1]=-4
        self.assertEqual(direction(f),'yukarı')
        data=dict(seconds=2,motion=[(0,2,'Belirsiz')],
                  cues=[(0,.2,'yukarı'),(.4,.6,'yukarı')])
        self.assertNotIn('merkez',suggest(data)[1][0])
        data['cues'].append((.6,.8,'yukarı'))
        plan=suggest(data)
        self.assertIn('0.4 sn merkez yukarı',plan[1][0])
        with self.assertRaises(ValueError):
            prompt_text(plan)

    def test_empty(self):
        t=Tracker()
        for i in range(0,72,4):
            t.sample(np.zeros((320,180,3),np.uint8),i,24)
        self.assertEqual(t.summarize(dict(fps=24,frames=72,cuts=[])),[(0,3,'Belirsiz')])


if __name__=='__main__':
    unittest.main()
