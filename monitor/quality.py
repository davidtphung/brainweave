"""Causal first-channel quality control, no raw data changes."""
from statistics import median, mean
from math import isfinite

def audit(x, data):
    n=int(data[252:256])
    def field(offset):
        return data[256+offset*n:256+offset*n+8].strip()
    unit=field(96)
    lo,hi,dmin,dmax=[float(field(i)) for i in (104,112,120,128)]
    assert unit in (b'uV',b'\xb5V') and all(map(isfinite,(lo,hi,dmin,dmax)))
    assert hi>lo and dmin<dmax and dmin<=min(x)<=max(x)<=dmax
    gain=(hi-lo)/(dmax-dmin)
    return clean([(v-dmin)*gain+lo for v in x])

def clean(x):
    # Flag isolated excursions using only the preceding second. The next
    # untouched sample is always the target, even when it is an outlier.
    flags=flat=0
    errors=[]
    raw=[]
    streak=1
    for i in range(160,len(x)-1):
        v=x[i]
        streak=streak+1 if v==x[i-1] else 1
        flat+=streak>=80
        prior=x[i-160:i]
        center=median(prior)
        mad=median(abs(z-center) for z in prior)
        suspect=abs(v-center)>max(100,8*1.4826*mad)
        flags+=suspect
        if i+1>=len(x)//2:
            raw.append(abs(v-x[i+1]))
            errors.append(abs((center if suspect else v)-x[i+1]))
    return dict(flags=flags,flat=flat,raw=mean(raw),filtered=mean(errors),tested=len(raw))
