import unittest
from decimal import Decimal
from io import BytesIO
from PIL import Image
from spin_inputs import inspect_images, preview_requests
from spin_check import receipt, check


class PilotTest(unittest.TestCase):
    def test_locks(self):
        check()

    def test_usage(self):
        self.assertEqual(receipt('4','0,075','0.70'),(Decimal('.3'),Decimal('.7'),Decimal('1')))
        self.assertEqual(receipt('3','0.075','0')[2],Decimal('0.225'))
        for value in ('', '-1', 'nan', 'inf', '0', '1e2'):
            with self.assertRaises(ValueError):
                receipt('4',value,'0')

    def test_inputs(self):
        def fixture(size, color):
            buf=BytesIO()
            im=Image.new('RGB',size,color)
            im.paste('white',(0,0,50,50))
            im.save(buf,'JPEG')
            return size,buf.getvalue()
        items=[fixture((800,1000),c) for c in ('gray','orange')]
        items.append(fixture((200,700),'purple'))
        lines,warnings=inspect_images(items)
        self.assertEqual(len(lines),3)
        self.assertEqual(len([w for w in warnings if 'Kombin 2' in w]),2)
        self.assertTrue(preview_requests(items)[1]['pending'])
        with self.assertRaises(ValueError):
            inspect_images(items[:2]+[items[0]])
        with self.assertRaisesRegex(ValueError, 'Kombin 2 tek renk'):
            inspect_images(items[:2]+[fixture((800,1000),'white')])
