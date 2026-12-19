"""Phase 6.6 homepage interactions on a local build with GET requests only."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import json
out=Path('outputs/phase66')
out.mkdir(exist_ok=True,parents=True)
url='http://127.0.0.1:34285'
results={}
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 for w,h in [(360,800),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)]:
  p=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<900,reduced_motion='reduce')
  p.set_default_timeout(8000)
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') and r.request.method=='GET' else r.abort())
  p.goto(url,wait_until='networkidle')
  assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
  assert p.locator('.film-actions').evaluate('a=>a.getBoundingClientRect().bottom<innerHeight')
  assert p.locator('.mast-cta').evaluate('a=>a.getBoundingClientRect().right<=innerWidth')
  assert not p.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('/solar-studio/'))")
  for selector in ['.direct','.footer-contact']:
   assert {'tel:+919216028263','tel:+919216045021'}<=set(p.locator(selector+' a').evaluate_all('a=>a.map(x=>x.getAttribute("href"))'))
  menu=p.locator('.mast-mobile summary' if w<851 else '.mast-desktop summary')
  menu.press('Enter')
  expect(p.locator('.nav-sheet:visible')).to_have_count(1)
  if w in [390,1440]:p.screenshot(path=out/f'final-menu-{w}.jpg')
  p.keyboard.press('Escape')
  expect(menu).to_be_focused()
  for index,name in enumerate(['terrace','factory','society']):
   el=p.locator('.offer-picker button').nth(index)
   el.press('Enter')
   expect(el).to_have_attribute('aria-pressed','true')
   assert name in p.locator('.offer-plate img').evaluate('async e=>{await e.decode();return e.currentSrc}')
  p.locator('.strip-tools button').last.click()
  p.wait_for_function("document.querySelector('.photo-strip').scrollLeft>20")
  p.locator('.strip-tools button').first.click()
  p.wait_for_function("document.querySelector('.photo-strip').scrollLeft<10")
  assert p.locator('.process-lines>div').count()==4
  assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
  results[str(w)]='pass'
  print(w,flush=True)
  p.close()
 browser.close()
(out/'controls.json').write_text(json.dumps(results,indent=2))

