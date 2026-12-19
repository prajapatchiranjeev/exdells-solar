"""GET only on the isolated production build. No live WhatsApp navigation."""
import sys,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
out=Path("outputs/phase7")
url='http://127.0.0.1:34307'
engine=sys.argv[1]
log={'engine':engine,'widths':[],'errors':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge' if engine=='edge' else 'chrome',args=['--no-proxy-server']) if engine in ['chrome','edge'] else getattr(pw,engine).launch()
 log['version']=b.version
 for w,h,dpr in [(390,844,3),(1440,900,1),(768,1024,2)]:
  p=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=dpr,reduced_motion='reduce',has_touch=w<1000)
  p.set_default_timeout(14000)
  p.on('pageerror',lambda e:log['errors'].append(type(e).__name__))
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') and r.request.method=='GET' else r.abort())
  p.goto(url,wait_until='networkidle')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.screenshot(path=out/f'{engine}-{w}.jpg',quality=88)
  btn=p.locator('.mast-desktop summary' if w>850 else '.mast-mobile summary')
  btn.press('Enter');expect(p.locator('.nav-sheet:visible')).to_have_count(1)
  p.keyboard.press('Escape');expect(btn).to_be_focused()
  el=p.locator('.offer-picker button').nth(1)
  if w<1000:el.tap()
  else:el.click()
  expect(p.locator('.offer-plate h3')).to_have_text('Commercial Solar EPC')
  p.get_by_role('button',name='Night',exact=True).click()
  p.get_by_role('button',name='Explore Inverter').click()
  expect(p.locator('.stage-copy h3')).to_have_text('No solar input.')
  gallery=p.locator('.photo-strip button').first
  gallery.press('Enter');p.keyboard.press('ArrowRight')
  expect(p.locator('dialog figcaption')).to_contain_text('2 / 5')
  p.keyboard.press('Escape');expect(gallery).to_be_focused()
  p.get_by_label('Monthly bill slider in rupees').press('ArrowRight')
  expect(p.locator('.meter-scale output')).to_contain_text('5,100')
  p.goto(url+'/calculator',wait_until='networkidle')
  p.get_by_role('button',name='Roof planner',exact=True).click()
  expect(p.locator('.readout h2')).to_contain_text('9 panels')
  p.get_by_text('Review WhatsApp enquiry').click()
  p.get_by_label('Editable WhatsApp message').fill('A & B')
  expect(p.locator('a[href^="https://wa.me/"]')).to_have_count(2)
  p.get_by_role('button',name='Solar advisor',exact=True).click()
  p.get_by_role('button',name='Panel count',exact=True).click()
  expect(p.locator('blockquote')).to_contain_text('9')
  p.locator('.advisor a').click()
  expect(p.locator('form [name=city]')).to_be_visible()
  log['widths'].append([w,dpr]);print(engine,w,flush=True)
  p.close()
 b.close()
 (out/f'{engine}.json').write_text(json.dumps(log,indent=2))
 assert not log['errors']
