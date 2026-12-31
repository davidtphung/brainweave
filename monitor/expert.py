"""One Sleep-EDF pair, aggregate measurements only. Never write EDFs to disk."""
from datetime import datetime, timezone
import hashlib
import html
import json
import math
import re
import statistics
import struct
import subprocess

SOURCE = 'https://physionet.org/content/sleep-edfx/1.0.0/'
BASE = 'https://physionet.org/files/sleep-edfx/1.0.0/sleep-cassette/'
# Match the MNE download inventory independently of the publisher's current bytes.
INVENTORY = ('https://github.com/mne-tools/mne-python/blob/'
             '90b91a313f2f96fcec046f4a254e4d2f8981a50f/'
             'mne/datasets/sleep_physionet/age_records.csv')
PAIR = (
    ('SC4001E0-PSG.edf', 'adabd3b01fc7bb75c523a974f38ee3ae4e57b40f', 64),
    ('SC4001EC-Hypnogram.edf', '21c998eadc8b1e3ea6727d3585186b8f76e7e70b', 1),
)


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def fetch(url, mib):
    return subprocess.check_output([
        'curl', '-fsSL', '--proto', '=https', '--max-redirs', '3',
        '--max-filesize', str(mib*1024*1024), '--max-time', '60', url,
    ])


def verify_terms(page):
    text = ' '.join(html.unescape(re.sub('<[^>]*>', ' ', page.decode('utf8'))).lower().split())
    require('open data commons attribution license v1.0' in text, 'Unverified license')
    require('hypnogram' in text and 'scored' in text
            and ('technician' in text or 'manually scored' in text),
            'Unverified human scoring')


def header(data):
    count = int(data[236:244])
    n = int(data[252:256])
    start = int(data[184:192])
    require(1 <= n <= 32 and 0 < count <= 100000 and start == (n+1)*256,
            'Unexpected EDF header')
    def fields(offset, width):
        pos = 256+n*offset
        return [data[i:i+width].strip() for i in range(pos,pos+width*n,width)]
    sizes = list(map(int, fields(216, 8)))
    require(min(sizes) > 0 and len(data) == start + 2*count*sum(sizes),
            'Truncated EDF')
    return fields, start, sizes, count


def labels(data, epochs):
    fields, start, _, _ = header(data)
    require(fields(0, 16) == [b'EDF Annotations'], 'Unexpected label channel')
    result = [None]*epochs
    for tal in data[start:].split(b'\x00'):
        if not tal:
            continue
        time, *entries = tal.split(b'\x14')
        for label in filter(None, entries):
            require(label in (b'Sleep stage W', b'Sleep stage 1', b'Sleep stage 2',
                              b'Sleep stage 3', b'Sleep stage 4', b'Sleep stage R',
                              b'Sleep stage ?', b'Movement time'), 'Unexpected stage')
            onset, duration = map(float, time.split(b'\x15'))
            require(onset >= 0 and duration > 0 and onset % 30 == duration % 30 == 0,
                    'Misaligned stage')
            code = 'movement' if label == b'Movement time' else label[-1:].decode('ascii')
            # Hypnograms may extend beyond the corresponding measurement.
            for k in range(int(onset/30), min(epochs,int((onset+duration)/30))):
                require(result[k] is None, 'Overlapping stages')
                result[k] = code
    require(all(result), 'Incomplete stage coverage')
    return result


def summarize(psg, hyp):
    require(psg[168:184] == hyp[168:184], 'Timing mismatch')
    fields, start, sizes, count = header(psg)
    require(fields(0,16)[0] == b'EEG Fpz-Cz' and fields(96,8)[0] in (b'uV', b'\xb5V'),
            'Unexpected derivation')
    require(float(psg[244:252]) == 30 and sizes[0] == 3000, 'Unexpected sample rate')
    lo, hi, dmin, dmax = [float(fields(i,8)[0]) for i in (104,112,120,128)]
    require(all(map(math.isfinite,(lo,hi,dmin,dmax))) and lo < hi and dmin < dmax,
            'Invalid calibration')
    gain = (hi-lo)/(dmax-dmin)
    groups = {}
    excluded = 0
    for i, stage in enumerate(labels(hyp,count)):
        if stage in ('?', 'movement'):
            excluded += 1
            continue
        values = struct.unpack_from('<3000h', psg, start+2*i*sum(sizes))
        require(dmin <= min(values) and max(values) <= dmax, 'Outside digital range')
        # Center each epoch. The calibration offset cancels in the variance.
        avg = sum(values)/3000
        rms = gain * math.sqrt(sum((v-avg)**2 for v in values)/3000)
        groups.setdefault(stage, []).append(rms)
    require(groups, 'No scored epochs')
    stages = {k: dict(epochs=len(v), rms_uv=round(statistics.median(v),3))
              for k,v in sorted(groups.items())}
    return dict(epochs=count-excluded, excluded=excluded, stages=stages)


def collect():
    page = fetch(SOURCE, 2)
    verify_terms(page)
    files, payloads = [], []
    for name, expected, limit in PAIR:
        url = BASE+name
        data = fetch(url, limit)
        require(hashlib.sha1(data).hexdigest() == expected, 'Inventory mismatch')
        payloads.append(data)
        files.append(dict(url=url,sha256=hashlib.sha256(data).hexdigest(),bytes=len(data)))
    return dict(source=SOURCE, license='ODC-By-1.0', version='1.0.0', n=1,
                species='human', id='SC4001', channel='Fpz-Cz', hz=100,
                epoch_seconds=30, files=files, inventory=INVENTORY,
                utc=datetime.now(timezone.utc).isoformat(timespec='seconds'),
                **summarize(*payloads))


if __name__ == '__main__':
    print(json.dumps(collect(),allow_nan=False))
