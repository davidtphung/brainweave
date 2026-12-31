import unittest, json
import urllib.error
from scout import scan,candidate,select

class Checks(unittest.TestCase):
    raw=b'{"Name":"Brain fMRI","BIDSVersion":"1.9","License":"CC0"}'
    def test_first_seen_is_not_a_new_release(self):
        def item(raw,db):return candidate('OpenNeuroDatasets','ds123456',raw,db,'stamp')
        first=item(self.raw,{})
        self.assertEqual(first['tags'],['fMRI'])
        self.assertEqual(first['status'],'first seen')
        db={first['key']:first}
        self.assertEqual(item(self.raw,db)['status'],'unchanged')
        self.assertEqual(item(self.raw+b' ',db)['status'],'metadata changed')

    def test_scope(self):
        rows=[dict(name=n,size=100,private=False) for n in ('ds123456','nm123456','ds123456/../../')]
        self.assertEqual(select('OpenNeuroDatasets',rows),'ds123456'.split())
        self.assertRaises(ValueError,candidate,'org','ds123456',b'{"Name":"a"}',{},'stamp')
    def test_rate_limit(self):
        def blocked(*args):raise urllib.error.HTTPError('url',429,'stop',{},None)
        report=scan({},blocked)
        self.assertEqual(sum(x['requests'] for x in report['sources']),1)
        self.assertFalse(report['items'])
    def test_metadata_only(self):
        def get(path,raw=False):
            if not raw:return json.dumps([dict(name='ds000011',size=1,private=False)])
            self.assertTrue(path.endswith('/contents/dataset_description.json'))
            return self.raw
        self.assertEqual(len(scan({},get,lambda _:None)['items']),1)
