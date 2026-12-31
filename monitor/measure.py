"""Runner-local public EEG replay. Only aggregate scores leave the runner."""
from quality import audit
import hashlib, json, struct, subprocess, datetime, os, io, zipfile, statistics

def fetch(url):
    return subprocess.check_output(['curl','-fsSL','--proto','=https','--max-time','15','--max-filesize','5000000',url])

def edf(data):
    n=int(data[252:256])
    start=int(data[184:192])
    count=int(data[236:244])
    assert n==65 and start==256*(1+n) and count>=50 and float(data[244:252])==1
    sizes=[int(data[256+216*n+i*8:264+216*n+i*8]) for i in range(n)]
    assert sizes[:64]==[160]*64 and len(data)==start+count*sum(sizes)*2
    return [v for i in range(count) for v in struct.unpack_from('<160h',data,start+i*sum(sizes)*2)]

def evaluate(x, fixed=None):
    # One-step digital-count forecast using only samples up through t-1.
    def err(a,b,w):
        return statistics.mean(abs(x[t]-sum(x[t-w:t])/w) for t in range(a,b))
    m=len(x)//2
    assert m>=1600
    w=fixed or min([1,2,4,8,16],key=lambda w:err(16,m,w))
    return dict(samples=len(x),width=w,baseline=err(m,len(x),1),mae=err(m,len(x),w))

def transfer(cohort):
    """Freeze validation settings on S001–010 only. Leave one out on development."""
    widths = (1, 2, 4, 8, 16)
    dev = {name: {w: evaluate(series,w)['mae'] for w in widths}
           for name,series in cohort.items() if name <= 'S010'}
    for name,series in cohort.items():
        others = [loss for subject,loss in dev.items() if subject != name]
        if others:
            width = min(widths, key=lambda w: sum(loss[w] for loss in others))
            yield name, evaluate(series,width)


def probe():
    out=dict(run=os.environ['GITHUB_RUN_ID'],revision=os.environ['GITHUB_SHA'],records=[],errors=[],routes={})
    paths=['/','/signal.html','/monitor/','/physics/', '/anatomy/', '/lattice/',
           '/anatomy/micro/', '/anatomy/contacts/']
    out['routeCount']=len(paths)
    if os.getenv('MODEL_TESTS'):
        out['modelChecks']={'passed':int(os.environ['MODEL_TESTS']),
                            'sha256':hashlib.sha256(open('physics/model.js','rb').read()).hexdigest()}
    for path in paths:
        url='brainwave.davidtphung.com'+path
        try:
            status=subprocess.check_output(['curl','-sS','--max-time','12','-o','/dev/null','-w','%{http_code} %{redirect_url}','http://'+url]).decode()
            code,loc=status.split(' ',1)
            body=fetch_html('https://'+url)
            out['routes'][path]=dict(http=code,redirect=code in ('301','302','307','308') and loc=='https://'+url,tls=body)
        except Exception:
            out['errors'].append(path)
    def record(name,data,series):
        out['records'].append(dict(id=name,sha256=hashlib.sha256(data).hexdigest(),**evaluate(series)))
    try:
        assert b'Open Data Commons Attribution License' in fetch('https://physionet.org/content/eegmmidb/1.0.0/')
        cohort={}
        for num in range(1,21):
            name=f'S{num:03}'
            try:
                data=fetch(f'https://physionet.org/files/eegmmidb/1.0.0/{name}/{name}R01.edf')
                series=edf(data)
                qc=audit(series,data)
            except Exception as e:
                out['errors'].append(name+' '+type(e).__name__)
                continue
            cohort[name]=series
            record(name,data,series)
            out['records'][-1].update(
                quality=qc, cohort='development' if num <= 10 else 'validation')
        scores = dict(transfer(cohort))
        for item in out['records']:
            if item['id'] in scores:
                item['transfer'] = scores[item['id']]
        if len(scores) != len(cohort) or not cohort:
            out['errors'].append('Insufficient development EEG for transfer')
    except Exception as e:
        out['errors'].append('PhysioNet '+type(e).__name__)
    try:
        assert b'creativecommons.org/licenses/by/4.0' in fetch('https://archive.ics.uci.edu/dataset/264/eeg+eye+state')
        data=fetch('https://archive.ics.uci.edu/static/public/264/eeg+eye+state.zip')
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            rows=z.read(next(n for n in z.namelist() if n.lower().endswith('.arff'))).decode('latin1').lower().split('@data')[1]
        x=[float(row.split(',')[0]) for row in rows.splitlines() if row.strip()]
        assert len(x)==14980
        record('UCI',data,x)
    except Exception as e:
        out['errors'].append('UCI '+type(e).__name__)
    import expert
    try:
        out['sleep']=expert.collect()
    except Exception as e:
        reason=str(e) if isinstance(e, ValueError) and str(e) in {
            'Timing mismatch','Unexpected EDF header','Unverified license','Unexpected derivation',
            'Inventory mismatch','Unverified human scoring','Unexpected sample rate','Truncated EDF',
            'Unexpected stage','Outside digital range','Misaligned stage','Incomplete stage coverage',
            'Invalid calibration','Unexpected label channel'} else type(e).__name__
        print('::warning::Sleep-EDF '+reason)
        out['errors'].append('Sleep-EDF '+reason)
    out['utc']=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
    print('::notice::'+json.dumps({k: v for k,v in out.items() if k!='records'}))
    open('/tmp/result.json','w').write(json.dumps(out))

def fetch_html(url):
    body=subprocess.check_output(['curl','-fsS','--max-time','20',url])
    return b'Brainwave' in body and b'<title' in body.lower()

if __name__=='__main__':
    probe()
