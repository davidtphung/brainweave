import unittest
from quality import clean

class SignalTests(unittest.TestCase):
    def test_isolated_pulse(self):
        x=[0]*1000
        x[620]=500
        result=clean(x)
        self.assertEqual(result['flags'],1)
        self.assertEqual(result['filtered'],result['raw']/2)
        self.assertEqual(x[620],500)

    def test_sustained_step_preserved_as_counterexample(self):
        result=clean([0]*600+[500]*400)
        self.assertGreater(result['filtered'],result['raw'])

    def test_constant(self):
        result=clean([10]*1000)
        self.assertEqual(result['flags'],0)
        self.assertEqual(result['filtered'],0)
        self.assertGreater(result['flat'],0)

class ChallengeTests(unittest.TestCase):
    def test_detection_and_no_source_mutation(self):
        from quality import challenge
        x = [1., -1.] * 500
        baseline = x.copy()
        q = challenge(x, 0)
        self.assertEqual(x, baseline)
        self.assertEqual(q['detected'], q['injected'])
        self.assertEqual(q['injected'], 2)
        self.assertEqual(q['extra'], 0)
        self.assertAlmostEqual(q['raw'], 600/500)
        self.assertLess(q['filtered'], q['raw'])

    def test_unnecessary_edits_count_against_cleaning(self):
        from quality import challenge
        x = [0.] * 1000
        x[700] = 800
        q = challenge(x, 0)
        self.assertEqual(q['extra'], 1)
        self.assertGreater(q['filtered'], q['raw'])

    def test_flat_tail_threshold(self):
        from quality import challenge, flat_tail
        x = [1., -1.] * 500
        self.assertEqual(flat_tail(x + [0]*79), 0)
        self.assertEqual(flat_tail(x + [0]*80), 80)
        self.assertEqual(flat_tail(x + [0]*100 + [1]), 0)
        q = challenge(x+[0]*128, 128)
        self.assertEqual(q['tested'], 436)
        with self.assertRaises(ValueError):
            challenge([1]*800, 800)

    def test_causality(self):
        from quality import candidate
        x = [0]*160+[300]
        self.assertEqual(candidate(x,160), candidate(x+[300]*300,160))
        self.assertEqual(candidate(x,160), (True,0))

    def test_transfer_isolates_validation(self):
        from measure import transfer
        dev = [0] * 3200
        val = [0, 1] * 1600
        scores = dict(transfer({'S001':dev, 'S011':val, 'S012':val}))
        self.assertNotIn('S001',scores)
        self.assertEqual(scores['S011']['width'],1)
        self.assertEqual(scores['S012']['width'],1)
        self.assertEqual(dict(transfer({'S011':val,'S012':val})), {})
