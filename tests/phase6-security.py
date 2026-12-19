"""GET and invalid synthetic requests only. Never contact customer services."""
from playwright.sync_api import sync_playwright
import requests, json, os
from pathlib import Path
from bs4 import BeautifulSoup

url='http://127.0.0.1:'+str(int(os.environ.get('PHASE6_PORT','34266')))
for path,target in [('/services','/#solutions'),('/locations','/#service-areas')]:
 r=requests.get(url+path,allow_redirects=False,timeout=6)
 assert r.status_code==308 and r.headers['location']==target
for path in ['/admin','/api/leads','/solar-studio/index.html']:
 assert 'noindex' in requests.get(url+path,timeout=6).headers['x-robots-tag']
for path in ['/contact','/calculator','/services/commercial-solar','/blog']:
 r=requests.get(url+path+'?city=PRIVATE_CANARY&utm_source=PRIVATE_CANARY',timeout=8)
 soup=BeautifulSoup(r.content,'html.parser')
 assert all('PRIVATE_CANARY' not in str(x) for x in soup.select('meta,link,script[type="application/ld+json"]'))
 assert soup.select_one('main h1')
api=url+'/api/leads'
assert requests.post(api,data='{}',timeout=6).status_code==415
assert requests.post(api,json={'x':'x'*33000},timeout=6).status_code==413
assert requests.post(api,data=iter([b'x'*17000]*2),headers={'Content-Type':'application/json'},timeout=6).status_code==413
codes=[requests.post(api,json={'phone':'invalid-local-'+str(os.getpid())},timeout=6).status_code for i in range(11)]
assert codes==[400]*10+[429]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':844})
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') and r.request.method=='GET' else r.abort())
 p.add_init_script("""window.v={interaction:[],lcp:0};
 new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.interactionId)v.interaction.push(e.duration)}).observe({type:'event',durationThreshold:16,buffered:true});
 new PerformanceObserver(l=>{for(const e of l.getEntries()){v.lcp=e.startTime;v.element=e.element?.className}}).observe({type:'largest-contentful-paint',buffered:true})""")
 p.goto(url,wait_until="networkidle")
 assert not p.evaluate("performance.getEntriesByType('resource').some(e=>/pdf-lib|fontkit|solar-studio|manrope.ttf/.test(e.name))")
 p.get_by_label("Navigation menu").press("Enter")
 p.keyboard.press("Escape")
 p.get_by_role("button",name="02 Commercial").click()
 p.get_by_role("button",name="Night",exact=True).click()
 p.get_by_role("button",name="Explore Inverter").click()
 p.wait_for_timeout(500)
 sample=p.evaluate("v")
 print(sample)
 Path("outputs/phase6/interaction.json").write_text(json.dumps(sample))
 b.close()
print("PASS private routes, metadata, redirects, validation, streamed body cap, rate limiting and deferred assets")
