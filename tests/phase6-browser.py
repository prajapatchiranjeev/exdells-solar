"""Local-only accessibility, responsive layout, asset and measurement checks."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os
url="http://127.0.0.1:"+str(int(os.environ.get('PHASE6_PORT','34266')))
out=Path('outputs/phase6')
out.mkdir(parents=True,exist_ok=True)
pages={'home':'/','residential':'/services/residential-solar','commercial':'/services/commercial-solar','society':'/services/housing-society-solar','hub':'/blog','article':'/blog/solar-rooftop-site-assessment','jaipur':'/locations/jaipur','alwar':'/locations/alwar','answers':'/faqs','calculator':'/calculator','contact':'/contact'}
findings={}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 for w,h in [(390,844),(1440,900),(360,800),(768,1024),(1024,768),(1920,1080),(320,700)]:
  if os.getenv('QUICK') and w not in (390,1440):continue
  p=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') and r.request.method=='GET' else r.abort())
  p.add_init_script("""window.measured=[];addEventListener('exdells:local',e=>measured.push(e.detail));new PerformanceObserver(l=>{for(const v of l.getEntries())window.hero=v.element?.tagName}).observe({type:'largest-contentful-paint',buffered:true})""")
  for tag,path in pages.items():
   p.goto(url+path,wait_until='load')
   p.evaluate('document.fonts.ready')
   p.wait_for_timeout(130)
   info=p.evaluate("""()=>({width:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length,hero:window.hero,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length,events:window.measured.length})""")
   if w in (390,1440):
    p.screenshot(path=out/f'{tag}-{w}.png',animations='disabled')
   if w==390 or w==1440 and tag in ('home','hub','contact'):
    p.add_script_tag(path='node_modules/axe-core/axe.min.js')
    info['issues']=p.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target.join(' ')).slice(0,5)])""")
   findings[f'{tag}-{w}']=info
   if info.get('issues') or info['width']>w or info['broken'] or info['events']:print(tag,w,info,flush=True)
   (out/'visual.json').write_text(json.dumps(findings,indent=2))
  p.close()
  print(w,'complete',flush=True)
 p=b.new_page()
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') and r.request.method=='GET' else r.abort())
 p.add_init_script("""sessionStorage.setItem('exdells.measure.local','consented');window.testEvents=[];addEventListener('exdells:local',e=>testEvents.push(e.detail))""")
 p.goto(url+'/calculator?city=PRIVATE_TEST&customer=housing-society-solar',wait_until='networkidle')
 assert p.get_by_label('Property type').input_value()=='Housing Society'
 p.get_by_role('button',name='Roof planner',exact=True).click()
 p.get_by_label('Length (ft)').fill('22')
 events=p.evaluate('testEvents')
 assert {'page_view','calculator_start','planner_interaction'}<={e['name'] for e in events} and 'PRIVATE_TEST' not in str(events),events
 print('Local events',events)
 b.close()
assert not any(i['width']>int(k.split('-')[-1]) or i['broken'] or i['events'] or i['h1']!=1 for k,i in findings.items())
