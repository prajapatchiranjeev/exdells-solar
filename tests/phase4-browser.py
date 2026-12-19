from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json,os
url='http://127.0.0.1:'+os.environ.get('PHASE4_PORT','34243')
out=Path('outputs/phase4')
out.mkdir(exist_ok=True,parents=True)
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for w,h in [(1440,900),(390,844),(360,800),(768,1024),(1024,768),(1920,1080)]:
  p=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce' if w<800 else 'no-preference')
  p.set_default_timeout(6000)
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url+'/calculator?utm_source=fixture',wait_until='networkidle')
  def shot(n):
   assert p.evaluate('document.documentElement.scrollWidth')<=w,(w,n)
   if w in [1440,390]:p.screenshot(path=out/f'{n}-{w}.png',full_page=n!='studio',animations='disabled')
  def click(t):p.get_by_role('button',name=t,exact=True).click()
  shot('savings')
  assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('pdf-lib')||r.name.includes('solar-studio'))")
  p.get_by_label('Calculate from').select_option('Consumption')
  units=p.locator('.controls input[type=number]').first
  for n in ['-1','','100000001']:
   units.fill(n);expect(p.get_by_role('alert').filter(has_text='Check each')).to_be_visible()
  units.fill('0');expect(p.locator('.amount')).to_have_text('₹0')
  units.fill('3000');p.get_by_label('Property type').select_option('Commercial')
  expect(p.get_by_text('Request engineering review',exact=False)).to_be_visible()
  units.fill('600');p.get_by_label('Property type').select_option('Residential')
  p.get_by_placeholder('Enter location').fill('Jaipur')
  click('Roof planner');shot('planner')
  expect(p.locator('.readout h2')).to_contain_text('9 panels')
  p.get_by_label('Length (ft)').fill('10');expect(p.locator('.readout h2')).to_contain_text('3 panels')
  p.get_by_label('Length (ft)').fill('25')
  if w in (390,1440):
   with p.expect_download() as d:click('Download assessment PDF ↓')
   d.value.save_as(out/'assessment.pdf')
   click('View estimate in 3D ↗')
   frame=p.frame_locator('iframe')
   expect(frame.locator('#note')).to_contain_text('9 panels')
   frame.locator('canvas[data-frames]').wait_for();p.wait_for_timeout(450);shot('studio')
   p.locator('.exit-studio').click()
  p.get_by_text('Review WhatsApp enquiry').click()
  assert p.locator('a[href^="https://wa.me/"]').count()==2
  click('Solar advisor')
  for lang,q,answer in [('हिन्दी','कितने पैनल','9'),('Hinglish','Kitni bachat','4,200'),('English','Panel count','9')]:
   click(lang);click(q);expect(p.locator('blockquote')).to_contain_text(answer)
  shot('advisor')
  p.locator('.advisor a').click()
  expect(p.locator('[name=city]')).to_have_value('Jaipur')
  p.wait_for_load_state('networkidle');shot('lead')
  for _ in range(2):p.locator('form').get_by_text('Continue').click()
  p.get_by_text('← Back').click()
  expect(p.locator('[name=units]')).to_have_value('600')
  for _ in range(2):p.locator('form').get_by_text('Continue').click()
  shot('consent')
  assert not errors,errors
  report[w]='passed';print(w,flush=True);p.close()
 b.close()
(out/'tools.json').write_text(json.dumps(report))
