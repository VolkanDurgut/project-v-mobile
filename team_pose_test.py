import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch, Mock
from team_pose import ACTIONS, classify, measure, LocalPose
from team_motion import Tracker, inspect
from team_custom import suggest, prompt_text
from team_rhythm import rhythm
from team_motion_review import reviewed


def sample(size=1, hand=.5, turn=0):
    return (.3*size,.25*size,turn,hand,hand)


class PoseTest(unittest.TestCase):
    def test_hands(self):
        rows=[sample(hand=i/5) for i in range(6)]
        self.assertEqual(classify(rows),'Eller aşağı')
        self.assertEqual(classify(rows[::-1]),'Eller yukarı')
        self.assertIsNone(classify(rows[:3]))
        self.assertIsNone(classify(rows[:3]+[None]+rows[3:]))
        self.assertIsNone(classify([rows[0]]*3+[rows[-1]]*3))
        self.assertIsNone(classify([(*r[:-1],None) for r in rows]))

    def test_short_wrist(self):
        from team_pose import wrist_hint
        rows=[(i,(*sample(hand=1-i*.2)[:-1],None)) for i in range(4)]
        self.assertEqual(wrist_hint([(0,None)]+rows),(0,'Bilek yukarı'))
        self.assertIsNone(wrist_hint(rows[:2]+[(2,None)]+rows[2:]))
        data=dict(seconds=2,motion=[(0,2,'Belirsiz')],wrist_hints={0:(.2,'Bilek yukarı')})
        self.assertIn('Bilek',suggest(data)[1][0])
        with self.assertRaises(ValueError):
            prompt_text(suggest(data))
        self.assertNotIn('Bilek',suggest(reviewed(data,{0:'Belirsiz'}))[1][0])

    def test_zoom_and_ending(self):
        import numpy as np
        from team_motion import edge_zoom,dark_ending
        y,x=np.mgrid[-50:50,-50:50]
        self.assertTrue(edge_zoom(np.stack([x,y],axis=2)/20))
        self.assertFalse(edge_zoom(np.ones((100,100,2))))
        tracker=Tracker()
        tracker.pose=Mock()
        tracker.measurements=[(i*4,sample(size=1+i*.1)) for i in range(6)]
        tracker.zoom=[(0,4),(4,8)]
        self.assertEqual(tracker.summarize(dict(fps=24,frames=24,cuts=[]))[0][2],'Belirsiz')
        self.assertTrue(dark_ending([(i,100 if i<24 else 20) for i in range(30)],6))
        self.assertTrue(dark_ending([(i,80 if i<48 else 20) for i in range(76)],6))
        self.assertFalse(dark_ending([(i,20) for i in range(30)],6))

    def test_standard(self):
        with patch.dict(os.environ,PROJECT_V_POSE_MODEL='unused.task'):
            self.assertIsNone(LocalPose(False).detector)

    def test_body(self):
        rows=[sample(size=1+i*.1) for i in range(6)]
        self.assertEqual(classify(rows),'Yaklaşma')
        self.assertEqual(classify(rows[::-1]),'Uzaklaşma')
        self.assertEqual(classify([(.3,.25-.02*i,.2*i,None,None) for i in range(6)]),'Omuz dönüşü')
        self.assertIsNone(classify([sample()]*6))

    def test_visibility(self):
        pts=[SimpleNamespace(x=.4,y=.3,z=0,visibility=.9,presence=.9) for _ in range(33)]
        pts[12].x=.6
        pts[23].y=pts[24].y=.6
        self.assertIsNotNone(measure([pts]))
        self.assertIsNone(measure([pts,pts]))
        pts[11].visibility=.2
        self.assertIsNone(measure([pts]))

    def test_cuts(self):
        tracker=Tracker()
        tracker.pose=Mock()
        tracker.measurements=[(i*4,sample(hand=i/5)) for i in range(6)]
        self.assertEqual(tracker.summarize(dict(fps=24,frames=24,cuts=[]))[0][2],'Eller aşağı')
        self.assertEqual([x[2] for x in tracker.summarize(dict(fps=24,frames=24,cuts=[12]))],['Belirsiz']*2)

    def test_short_hint_requires_review(self):
        data=dict(seconds=2,motion=[(0,.4,'Omuz dönüşü'),(.4,2,'Belirsiz')])
        plan=suggest(data)
        self.assertIn('Omuz dönüşü?',plan[1][0])
        with self.assertRaises(ValueError):
            prompt_text(plan)

    def test_plan(self):
        for label,action in ACTIONS.items():
            data=reviewed(dict(motion=[(0,2,'Belirsiz')],fps=24,seconds=2,cuts=[]),{0:label})
            rhythm(data)
            self.assertIn(action,prompt_text(suggest(data)))

    def test_simulated_pipeline(self):
        import numpy as np
        def analyze(path,sample):
            frame=np.zeros((256,144,3),np.uint8)
            for i in range(0,24,4):
                sample(frame,i,24)
            return dict(fps=24,frames=24,seconds=1,cuts=[])
        with patch('team_pose.LocalPose') as pose, patch('reference_review.analyze',side_effect=analyze):
            pose.return_value.sample.side_effect=[sample(hand=i/5) for i in range(6)]
            data=inspect('unused')
            self.assertIn(ACTIONS['Eller aşağı'],prompt_text(suggest(data)))
            self.assertIn('6/6',data['pose_status'])
            self.assertIn('1/1',data['pose_status'])
            self.assertNotIn('measurements',data)
            pose.return_value.close.assert_called_once()

    def test_disabled_and_cleanup(self):
        with patch.dict(os.environ,PROJECT_V_POSE_MODEL=''):
            self.assertIsNone(LocalPose().detector)
        with patch('team_pose.LocalPose') as pose, patch('reference_review.analyze',side_effect=ValueError):
            with self.assertRaises(ValueError):
                inspect('unused')
            pose.return_value.close.assert_called_once()
