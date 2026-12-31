"""Synthetic EDF pairs only. No network, private fields or recording fixtures."""
import hashlib
import json
import struct
import unittest
from unittest.mock import patch
import expert


def make_edf(label, count, payload):
    h = bytearray(b' '*512)
    def field(offset, width, value):
        h[offset:offset+width] = str(value).ljust(width).encode('ascii')
    field(8, 80, 'NEVER_EMIT_THIS')
    field(168, 16, '01.01.0012.00.00')
    field(184, 8, 512)
    field(236, 8, count)
    field(244, 8, 30)
    field(252, 4, 1)
    field(256, 16, label)
    field(352, 8, 'uV')
    for i,v in enumerate([-1000,1000,-500,500]):
        field(360+8*i, 8, v)
    field(472, 8, len(payload)//(2*count))
    return bytes(h)+payload


def signal():
    return make_edf('EEG Fpz-Cz', 4, b''.join(
        struct.pack('<hh', 10-v, 10+v)*1500 for v in [2, 4, 3, 10]))


def hypnogram(stages):
    tal = b'+0\x14\x14\x00'
    for start, duration, label in stages:
        tal += f'+{start}\x15{duration}\x14Sleep stage {label}\x14\x00'.encode('ascii')
    return make_edf('EDF Annotations',1,tal.ljust(512,b'\x00'))


TERMS = (b'Open Data Commons Attribution License v1.0 '
         b'Hypnograms manually scored by technicians.')
STAGES = [(0,60,'W'),(60,30,'2'),(90,60,'?')]


class SleepTests(unittest.TestCase):
    def test_calibration_and_median(self):
        result = expert.summarize(signal(),hypnogram(STAGES))
        self.assertEqual(result, dict(
            epochs=3, excluded=1, stages={
                'W': dict(epochs=2,rms_uv=6), '2': dict(epochs=1,rms_uv=6)}))

    def test_no_release_of_raw_data_or_identifiers(self):
        args = [signal(),hypnogram(STAGES)]
        pins = [(str(i),hashlib.sha1(x).hexdigest(),1) for i,x in enumerate(args)]
        with patch.object(expert,'fetch',side_effect=[TERMS,*args]), patch.object(expert,'PAIR',pins):
            result = expert.collect()
        self.assertNotIn('NEVER_EMIT_THIS',json.dumps(result))
        self.assertEqual(result['files'][0]['sha256'],hashlib.sha256(args[0]).hexdigest())

    def test_terms_before_recordings(self):
        for page in (b'Open Data Commons Attribution License v1.0',b'Hypnogram manually scored'):
            with patch.object(expert,'fetch',return_value=page) as fetch:
                with self.assertRaises(ValueError):
                    expert.collect()
                fetch.assert_called_once_with(expert.SOURCE,2)

    def test_bad_pin(self):
        with patch.object(expert,'fetch',side_effect=[TERMS,signal()]):
            with self.assertRaisesRegex(ValueError,'Inventory mismatch'):
                expert.collect()

    def test_bad_timeline(self):
        for stages in ([(0,60,'3')], [(0,120,'4'),(60,30,'1')],
                       [(0,115,'2')], [(0,120,'X')], [(0,120,'?')]):
            with self.assertRaises(ValueError):
                expert.summarize(signal(),hypnogram(stages))
        hyp = bytearray(hypnogram(STAGES))
        hyp[177] = ord('3')
        with self.assertRaisesRegex(ValueError,'Timing mismatch'):
            expert.summarize(signal(),bytes(hyp))

    def test_truncated(self):
        with self.assertRaisesRegex(ValueError,'Truncated'):
            expert.summarize(signal()[:-2], hypnogram(STAGES))
