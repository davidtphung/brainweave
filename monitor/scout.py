"""Read public BIDS metadata via the official GitHub REST API. No signal payloads."""
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import time
import urllib.error
import urllib.request

SOURCES = {'OpenNeuroDatasets': ('ds', 14), 'nemarDatasets': ('nm', 6)}
RULES = [
    ('iEEG', r'\b(ieeg|ecog|seeg|intracranial|electrocortic\w*)\b'),
    ('EEG', r'\b(eeg|electroencephalo\w*)\b'),
    ('MEG', r'\b(meg|magnetoencephalo\w*)\b'),
    ('fMRI', r'\b(fmri|bold|functional mri)\b'),
    ('Diffusion',r'\b(dwi|dmri|dti|diffusion)\b'),
    ('MRI', r'\b(mri|t1w|t2w|magnetic resonance|structural mri)\b'),
    ('CT', r'\b(ct|computed tomography)\b'),
    ('fNIRS',r'\b(fnirs|near.infrared)\b'),
]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args):
        return None


def get(path, raw=False):
    headers={'User-Agent':'Brainwave-research-scout/1.0','Accept':
             'application/vnd.github.raw+json' if raw else 'application/vnd.github+json'}
    if os.getenv('GH_TOKEN'):
        headers['Authorization']='Bearer '+os.environ['GH_TOKEN']
    req=urllib.request.Request('https://api.github.com/'+path,headers=headers)
    with urllib.request.build_opener(NoRedirect).open(req,timeout=12) as r:
        data=r.read(1048577)
        if len(data)>1048576:
            raise ValueError('size')
        return data


def select(org, rows):
    prefix,cap=SOURCES[org]
    return [r['name'] for r in rows if r.get('size',0)>0 and
            not r.get('private',True) and not r.get('archived') and
            re.fullmatch(prefix+r'\d{6}',r.get('name',''))][:cap]


def candidate(org, name, raw, previous, utc):
    body=json.loads(raw)
    title=' '.join(body['Name'].split())[:200]
    if not title or 'BIDSVersion' not in body:
        raise ValueError('not BIDS')
    license_id=body.get('License','')
    if not isinstance(license_id,str) or not re.fullmatch(r'[a-zA-Z0-9. -]{1,32}',license_id):
        license_id='Review required'
    key=org+'/'+name
    digest=hashlib.sha256(raw).hexdigest()
    old=previous.get(key)
    state='first seen' if old is None else ('unchanged' if digest==old['sha256'] else 'metadata changed')
    return dict(key=key,id=name,source=org,title=title,license=license_id,
                tags=[tag for tag,pattern in RULES if re.search(pattern,title,re.I)],
                sha256=digest,bids=str(body['BIDSVersion'])[:24],
                firstSeen=old['firstSeen'] if old else utc,checked=utc,status=state,
                url='https://github.com/'+key+'/blob/HEAD/dataset_description.json')


def scan(previous, fetch=get, pause=time.sleep):
    stamp=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
    result=dict(utc=stamp,run=os.getenv('GITHUB_RUN_ID'),revision=os.getenv('GITHUB_SHA'),
                trigger=os.getenv('GITHUB_EVENT_NAME'),sources=[],items=[])
    blocked=False
    for org in SOURCES:
        endpoint='orgs/'+org+'/repos?sort=pushed&direction=desc&per_page=70'
        s=dict(source=org,query='https://api.github.com/'+endpoint,errors=[],checked=0,requests=0)
        result['sources'].append(s)
        if blocked:
            s['errors'].append('deferred')
            continue
        try:
            s['requests']+=1
            rows=json.loads(fetch(endpoint))
            names=select(org,rows)
            s['listed']=len(rows)
            if not names:
                s['errors'].append('no eligible results')
            for name in names:
                pause(.55)
                s['requests']+=1
                try:
                    raw=fetch('repos/'+org+'/'+name+'/contents/dataset_description.json', True)
                    result['items'].append(candidate(org,name,raw,previous,stamp))
                    s['checked']+=1
                except urllib.error.HTTPError as exc:
                    if exc.code in (403,429):
                        raise
                    s['errors'].append(name+' HTTP '+str(exc.code))
                except (OSError,ValueError,KeyError,TypeError,AttributeError) as exc:
                    s['errors'].append(name+' '+type(exc).__name__)
        except urllib.error.HTTPError as exc:
            blocked=exc.code in (403,429)
            s['errors'].append('HTTP '+str(exc.code))
        except (OSError,ValueError,TypeError,AttributeError) as exc:
            s['errors'].append(type(exc).__name__)
    return result


if __name__=='__main__':
    target=Path('discovery.json')
    db=json.loads(target.read_text()) if target.exists() else dict(known={},runs=[])
    run=scan(db['known'])
    for row in run['items']:
        db['known'][row['key']]=row
    run['results']=[dict(key=i['key'],sha256=i['sha256'],status=i['status']) for i in run.pop('items')]
    db['runs']=[run]+db['runs'][:27]
    target.write_text(json.dumps(db,indent=2,sort_keys=True)+'\n')
    print('::notice::'+str(len(run['results']))+' metadata files checked, '+
          str(sum(r['status']=='first seen' for r in run['results']))+' first seen')
    print(json.dumps(run['sources']))
