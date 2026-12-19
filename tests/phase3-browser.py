"""Exercise the isolated local build. No live data or third-party connections."""
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import json, time
out=Path('outputs/phase3')
out.mkdir(exist_ok=True,parents=True)
url='http://127.0.0.1:34232'
results={}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for width,height in [(1440,900),(390,844),(360,800),(768,1024),(1024,768),(1920,1080)]:
  mobile=width<800
  p=b.new_page(viewport={'width':width,'height':height},has_touch=mobile,reduced_motion='reduce' if mobile else 'no-preference')
  p.set_default_timeout(9000)
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url,wait_until='networkidle')
  p.wait_for_timeout(1000)
  assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('solar-studio'))")
  def shot(name):
   if width in (390,1440):p.screenshot(path=out/f'{name}-{width}.png')
  shot('hero')
  p.locator('#energy').evaluate("e=>e.scrollIntoView({behavior:'instant',block:'center'})")
  p.get_by_role('button',name='Explore Panels').click()
  p.wait_for_timeout(550);shot('technology')
  start=time.time()
  p.locator('.launch').click()
  f=p.frame_locator('iframe')
  canvas=f.locator('canvas')
  expect(canvas).to_have_attribute('data-frames',__import__('re').compile('[0-9]+'))
  load=round((time.time()-start)*1000)
  metrics=canvas.evaluate("""e=>({bytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize,heap:performance.memory?.usedJSHeapSize,width:innerWidth,actual:document.documentElement.scrollWidth})""")
  assert metrics['width']==metrics['actual']
  p.wait_for_timeout(550) # Allow the initial ResizeObserver redraw to settle.
  first=int(canvas.get_attribute('data-frames'));t=time.time();p.wait_for_timeout(1100)
  fps=round((int(canvas.get_attribute('data-frames'))-first)/(time.time()-t),1)
  if mobile:assert fps==0
  shot('day')
  canvas.focus();canvas.press('ArrowRight');canvas.press('+')
  f.get_by_role('button',name='Reset').click()
  if mobile:
   f.get_by_role('button',name='Inverter hotspot').tap()
   expect(f.locator('#info')).to_contain_text('AC')
   p.wait_for_timeout(170)
   old=f.locator('.pin').nth(1).get_attribute('style')
   box=canvas.bounding_box();cdp=p.context.new_cdp_session(p)
   for i in range(6):
    p.wait_for_timeout(50)
    cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',touchPoints=[dict(x=box['x']+60+i*20,y=box['y']+110)]))
   cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
   p.wait_for_timeout(300)
   assert f.locator('.pin').nth(1).get_attribute('style')!=old, 'touch orbit'
  else:f.get_by_role('button',name='Inverter hotspot').click()
  expect(f.locator('#info')).to_contain_text('AC')
  canvas.evaluate('e=>window.scrollTo(0,0)')
  f.locator('#light').fill('40');expect(f.locator('#power')).to_have_text('2.00 kW')
  f.locator('#night').click();expect(f.locator('#power')).to_have_text('0.00 kW')
  p.wait_for_timeout(450);shot('night')
  assert f.locator('#light').input_value()=='0'
  f.locator('summary').click()
  f.locator('details').evaluate("e=>e.scrollIntoView({block:'end'})")
  p.wait_for_timeout(200)
  shot('module')
  p.locator('.exit-studio').click()
  expect(p.locator('.launch')).to_be_focused()
  if width in (390,1440):
   p.locator('.photo-strip button').first.click();p.keyboard.press('ArrowRight');p.wait_for_timeout(700);shot('gallery');p.keyboard.press('Escape')
   p.locator('.meter-desk').evaluate("e=>e.scrollIntoView({behavior:'instant',block:'center'})");shot('calculator')
   p.locator('.meter-results a.gold-action').click();p.wait_for_load_state('networkidle')
   expect(p.locator('[name=capacity]')).to_have_value('5.0 kW')
   p.locator('form').scroll_into_view_if_needed();shot('enquiry')
  results[width]=dict(metrics,launch_ms=load,fps=fps,errors=errors)
  print(width,results[width],flush=True)
  assert not errors
  p.close()
 p=b.new_page()
 p.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
 p.goto(url,wait_until='networkidle');p.locator('.launch').click()
 expect(p.frame_locator('iframe').locator('#status')).to_contain_text('unavailable')
 p.locator('.exit-studio').click();p.get_by_role('button',name='Explore Inverter').click()
 expect(p.locator('.stage-copy')).to_contain_text('alternating')
 b.close()
(out/'studio.json').write_text(json.dumps(results,indent=2))



