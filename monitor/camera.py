"""Run against a locally served Galaxy build with matching assets."""
from PIL import Image, ImageChops
import io
import json, datetime, statistics, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':1280,'height':720})
    page.goto(sys.argv[1]+'#galaxy/k=L1')
    page.get_by_text('65,162 marks',exact=False).first.wait_for(timeout=60000)
    page.wait_for_timeout(2000)
    out=dict(utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),browser=b.version)
    out['backend']=page.evaluate('document.querySelector("#gxWorld").dataset.engine')
    for mode in ['rotate','zoom']:
        page.mouse.move(640,360)
        def shot(): return Image.open(io.BytesIO(page.screenshot())).convert("RGB").crop((350,150,950,500))
        assert page.evaluate("document.elementFromPoint(640,360).tagName")== "CANVAS"
        before=shot()
        page.evaluate('''()=>{window.times=[];window.tick=t=>{times.push(t);window.req=requestAnimationFrame(tick)};window.req=requestAnimationFrame(tick)}''')
        if mode=='rotate':
            page.mouse.down()
            page.mouse.move(920,430,steps=60)
            page.mouse.up()
        else:
            for i in range(60):
                page.mouse.wheel(0,-6)
                page.wait_for_timeout(16)
        times=page.evaluate('()=>{cancelAnimationFrame(req);return times}')
        page.wait_for_timeout(1200)
        changed=sum(n for i,n in enumerate(ImageChops.difference(before,shot()).convert("L").histogram()) if i>10)
        shot().save(mode+".png")
        print(mode,changed,len(times),flush=True)
        assert changed>500 and len(times)>10
        d=sorted(y-x for x,y in zip(times,times[1:]))
        out[mode+"_timing"]=dict(total_observed_ms=round(times[-1]-times[0]),stalls_over_50_ms=sum(ms>50 for ms in d))
        out[mode]=dict(changed_pixels=changed,frames=len(d),median=round(statistics.median(d),2),p95=round(d[int(.95*len(d))],2))
    print(json.dumps(out))
    open('camera.json','w').write(json.dumps(out,indent=2))
