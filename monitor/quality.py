"""Causal first-channel quality control. The original EEG is never overwritten."""
from statistics import median, mean
from math import isfinite

HZ = 160


def audit(x, data):
    n = int(data[252:256])

    def field(offset):
        return data[256+offset*n:256+offset*n+8].strip()

    unit = field(96)
    lo, hi, dmin, dmax = [float(field(i)) for i in (104, 112, 120, 128)]
    if unit not in (b'uV', b'\xb5V') or not all(map(isfinite, (lo, hi, dmin, dmax))):
        raise ValueError("Unsupported EDF calibration")
    if hi <= lo or not dmin <= min(x) < max(x) <= dmax:
        raise ValueError("Invalid or constant channel")
    gain = (hi-lo)/(dmax-dmin)
    values = [(v-dmin)*gain+lo for v in x]
    scores = clean(values)
    scores['tail'] = flat_tail(x)
    scores['injection'] = challenge(values, scores['tail'])
    return scores


def flat_tail(x):
    """Identical terminal digital samples for ≥0.5 s. Padding is unconfirmed."""
    length = 0
    for value in reversed(x):
        if value != x[-1]:
            break
        length += 1
    return length if length >= HZ//2 else 0


def candidate(x, i):
    # The estimator never sees future samples, the original or the injection mask.
    prior = x[i-HZ:i]
    center = median(prior)
    mad = median(abs(z-center) for z in prior)
    suspect = abs(x[i]-center) > max(100, 8*1.4826*mad)
    return suspect, center if suspect else x[i]


def challenge(x, tail):
    """SIMULATED perturbations over MEASURED EEG. Targets may contain artifacts."""
    start, stop = len(x)//2, len(x)-tail
    if start < HZ or stop-start < HZ:
        raise ValueError("Insufficient non-flat interval")
    noisy = list(x)
    injected = range(start+80, stop, 241)
    for j, i in enumerate(injected):
        noisy[i] += 300 if j % 2 == 0 else -300
    detected = extra = 0
    raw = filtered = 0.0
    for i in range(start, stop):
        flag, corrected = candidate(noisy, i)
        if flag:
            if i in injected:
                detected += 1
            else:
                extra += 1
        raw += abs(noisy[i]-x[i])
        filtered += abs(corrected-x[i])
    # Score every evaluated point to include the cost of unnecessary changes.
    n = stop-start
    return dict(injected=len(injected), detected=detected, extra=extra,
                tested=n, raw=raw/n, filtered=filtered/n)


def clean(x):
    # Preserve the historical forecast benchmark, including terminal flats.
    flags = flat = 0
    errors = []
    raw = []
    streak = 1
    for i in range(HZ, len(x)-1):
        v = x[i]
        streak = streak+1 if v == x[i-1] else 1
        flat += streak >= HZ//2
        suspect, corrected = candidate(x, i)
        flags += suspect
        if i+1 >= len(x)//2:
            raw.append(abs(v-x[i+1]))
            errors.append(abs(corrected-x[i+1]))
    return dict(flags=flags, flat=flat, raw=mean(raw), filtered=mean(errors), tested=len(raw))
