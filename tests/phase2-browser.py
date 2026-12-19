from playwright.sync_api import sync_playwright, expect
from pathlib import Path
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
import json, os
url=os.environ.get('EXDELLS_LOCAL_PREVIEW','http://127.0.0.1:34180').rstrip('/')
assert urlparse(url).hostname in ('127.0.0.1','localhost'), 'Use a credential-free local preview.'
out=Path('outputs/phase2')
out.mkdir(parents=True,exist_ok=True)
result={}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
 ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
 p=ctx.new_page();p.goto(url+'/?utm_source=qa&utm_campaign=synthetic',wait_until='networkidle')
 menu=p.get_by_label('Navigation menu')
 menu.focus();p.keyboard.press('Enter');assert p.locator('.mast-mobile').get_attribute('open') is not None
 p.keyboard.press('Escape');assert menu.evaluate('e=>e===document.activeElement')
 p.get_by_role('button',name='02 Commercial').click()
 assert p.locator('.offer-plate h3').inner_text()=='Commercial Solar EPC'
 p.get_by_role('button',name='Night',exact=True).click()
 p.get_by_role('button',name='Explore Inverter').click()
 assert p.locator('.stage-copy h3').inner_text()=='No solar input.'
 result['reduced_motion']=p.locator('.energy-line').evaluate('e=>getComputedStyle(e).animationName')
 assert result['reduced_motion']=='none'
 first=p.locator('.photo-strip button').first;first.click();p.keyboard.press('ArrowRight');assert '2 / 5' in p.locator('dialog figcaption').inner_text()
 p.keyboard.press('Escape');assert first.evaluate('e=>e===document.activeElement')
 p.get_by_role('combobox',name='Property type',exact=False).select_option('Housing Society')
 p.get_by_label('Monthly bill (₹)').fill('50000')
 p.get_by_label('Usable roof (sq ft)').fill('5000')
 assert '20.0 kW' in p.locator('.meter-results').inner_text()
 assert '16,800' in p.locator('.rupees').inner_text()
 p.get_by_role('link',name='Assess this estimate').click()
 expect(p.locator('[name=customer_type]')).to_have_value('Housing Society')
 assert p.locator('[name=capacity]').input_value()=='20.0 kW'
 assert p.locator('[name=monthly_bill]').input_value()=='50000'
 # Intercept submission within this context. No server receives the synthetic payload.
 payloads=[]
 def record(route):
  payloads.append(route.request.post_data_json)
  route.fulfill(status=503 if len(payloads)==1 else 200,json={'error':'Synthetic outage'} if len(payloads)==1 else {'ok':True})
 p.route('**/api/leads',record)
 p.locator('[name=city]').fill('Fixture')
 for _ in range(3):p.locator('form').get_by_text('Continue').click()
 for key,value in [('name','Synthetic QA'),('phone','9000000000')]:p.locator('[name='+key+']').fill(value)
 p.locator('[name=contact_consent]').check()
 submit=p.get_by_role('button',name='Request a consultation')
 submit.click();p.get_by_text('Synthetic outage').wait_for();submit.click();p.get_by_text('Your request has been received',exact=False).wait_for()
 assert len(payloads)==2 and payloads[0]['request_id']==payloads[1]['request_id'] and payloads[0]['utm_source']=='qa' and payloads[0]['utm_campaign']=='synthetic'
 result['interactions']='menu focus, reduced motion, service switch, night and hotspot, lightbox keyboard, cap, prefill, attribution, retry key, success'
 sitemap=p.request.get(url+'/sitemap.xml')
 paths=set(urlparse(el.text).path for el in ET.fromstring(sitemap.body()).iter() if el.tag.endswith('}loc'))
 p.goto(url)
 paths.update(p.locator('a[href]').evaluate_all("""xs=>xs.map(x=>new URL(x.href)).filter(x=>x.origin===location.origin).map(x=>x.pathname)"""))
 statuses={path:p.request.get(url+path).status for path in sorted(paths)}
 assert all(v==200 for v in statuses.values()),statuses
 result['local_routes']=statuses
 for path in ['/','/services/residential-solar','/locations/jaipur','/projects','/calculator']:
  p.goto(url+path)
  assert p.locator('h1').count()==1 and (urlparse(p.locator('link[rel=canonical]').get_attribute('href')).path or '/')==path, path
 assert p.request.get(url+'/services/not-a-service-qa').status==404
 p.goto(url+'/admin');assert 'Total leads' not in p.locator('body').inner_text()
 b.close()
(out/'journeys.json').write_text(json.dumps(result,indent=2))
print(result)



