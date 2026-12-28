import unittest
from reference_review import ROOT, analyze, review, costs, transitions, draft, can_review


class ReferenceTests(unittest.TestCase):
    def test_clips(self):
        for name, seconds, cuts in [('outfit',8,[96]),('weekly',15,[72,144,216,288]),('luxury',6,[])]:
            d=analyze(ROOT/'mobile/clips'/(name+'.mp4'))
            self.assertEqual((d['width'],d['height'],d['fps']),(360,640,24))
            self.assertEqual((d['frames'],d['seconds'],d['cuts']),(seconds*24,seconds,cuts))
            self.assertTrue(review(d))

    def test_window(self):
        d=dict(seconds=12,width=1080,height=1920,fps=24,cuts=[72])
        self.assertEqual(review(d,3),[])
        self.assertTrue(review(d,0))
        self.assertTrue(review(d,3.1))
        for bad in [-1,float('nan'),float('inf')]:
            with self.assertRaises(ValueError):
                review(d,bad)

    def test_edits(self):
        d = dict(seconds=10, fps=24, frames=240)
        self.assertEqual(transitions(d,0,2), [(4,4.5,108)])
        self.assertEqual([n for _,_,n in transitions(d,1,3)], [100,164])
        self.assertEqual([n for _,_,n in transitions(d,0,4)], [60,108,156])
        self.assertEqual(transitions(d,1.01,2), [])
        self.assertEqual(transitions(dict(d,fps=30,frames=300),0,2)[0][2],135)
        with self.assertRaises(ValueError):
            transitions(d,0,5)

    def test_draft(self):
        for n, model, cost, tokens, allowed in [
                (2,'Standard',864,40,True),(2,'Pro',1200,56,False),
                (3,'Standard',1206,56,True),(3,'Pro',1710,79,False),
                (4,'Standard',1548,72,False),(4,'Pro',2220,103,False)]:
            item = draft(n,'avlu',model)
            self.assertEqual((item['cost'],item['offer']['amount']), (cost,tokens))
            self.assertEqual(len(item['plan']['clips']), n)
            self.assertEqual(can_review(item,[],False), allowed)
            self.assertFalse(can_review(item,[],True))
            self.assertFalse(can_review(item,['cut'],False))

    def test_costs(self):
        self.assertEqual([p['total'] for p in costs()],[1150,1570])

    def test_reject_url(self):
        with self.assertRaises(ValueError):
            analyze('https://example.invalid/file.mp4')


if __name__=='__main__':
    unittest.main()
