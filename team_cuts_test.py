import unittest
from team_cuts import PLANS,cut,TemporaryDirectory,Path,cv2
from team_studio import save


class Cuts(unittest.TestCase):
    def test_import(self):
        from team_rhythm import production_package
        from team_cuts import package_plan
        import json
        with TemporaryDirectory() as folder:
            path=Path(folder)/'plan.vpack.json'
            for i in range(len(PLANS)):
                item=production_package({},i,'Yaz',True)
                path.write_text(json.dumps(item))
                self.assertEqual(package_plan(path),(i,'Yaz',True))
            for key,value in [('publish',True),('liveLimit',1),('fps',30),('clips',[]),('version',2)]:
                path.write_text(json.dumps(dict(item,**{key:value})))
                with self.assertRaises(ValueError):package_plan(path)
            item['clips'][0]['trimSeconds'][0]=0
            path.write_text(json.dumps(item))
            with self.assertRaises(ValueError):package_plan(path)

    def test_package_gui(self):
        import json, tkinter as tk
        from unittest.mock import patch,Mock
        from time import sleep,monotonic
        from team_cuts import open_plans
        from team_rhythm import production_package
        root=tk.Tk()
        root.withdraw()
        self.addCleanup(root.destroy)
        apply=Mock()
        with TemporaryDirectory() as folder:
            path=Path(folder)/'test.vpack.json'
            path.write_text(json.dumps(production_package({},1,'Yaz',True)))
            open_plans(root,apply)
            win=root.winfo_children()[0]
            buttons=[w for w in win.winfo_children() if isinstance(w,tk.Button)]
            clips=Path(__file__).parent/'mobile'/'clips'
            files=[str(clips/(name+'.mp4')) for name in ('outfit','weekly','luxury')]
            with patch('tkinter.filedialog.askopenfilename',side_effect=[str(path),'',*files]):
                buttons[0].invoke()
                buttons[-1].invoke()
                apply.assert_not_called()
                buttons[-1].invoke()
                until=monotonic()+25
                while not apply.called and monotonic()<until:
                    root.update()
                    sleep(.05)
            apply.assert_called_once()
            plan,outputs,tmp=apply.call_args.args
            self.addCleanup(tmp.cleanup)
            self.assertEqual(plan,('Yaz',*PLANS[1][1:]))
            self.assertTrue(all(f.is_file() for f in outputs))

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
