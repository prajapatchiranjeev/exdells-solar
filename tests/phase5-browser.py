"""Run only against the credential-free Phase 5 build. All form submissions intercepted."""
from pathlib import Path
from urllib.parse import parse_qs,urlparse
from playwright.sync_api import sync_playwright,expect
from pypdf import PdfReader
import os

out=Path("outputs/phase5")
out.mkdir(exist_ok=True,parents=True)
url="http://127.0.0.1:"+str(int(os.getenv("PHASE5_PORT","34255")))
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",args=["--no-proxy-server"])
    for w,h in [(390,844),(1440,900)]:
        page=browser.new_page(viewport=dict(width=w,height=h), reduced_motion="reduce")
        page.set_default_timeout(20000)
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url+"/") and r.request.method=="GET" else r.abort())
        sent=[]
        def mock(route):
            sent.append(route.request.post_data_json)
            route.fulfill(status=200,json={"ok":True})
        page.route("**/api/leads",mock)
        page.goto(url+"/calculator",wait_until="networkidle")
        assert not page.evaluate("performance.getEntriesByType('resource').some(r=>/fontkit|pdf-lib|manrope.ttf/.test(r.name))")
        with page.expect_download() as pdf:
            page.get_by_role("button",name="Download assessment PDF ↓").click()
        text=PdfReader(pdf.value.path()).pages[0].extract_text()
        page.get_by_role("button",name="Solar advisor",exact=True).click()
        page.get_by_role("button",name="Panel count",exact=True).click()
        page.locator(".advisor a").click()
        page.wait_for_load_state("networkidle")
        ref=parse_qs(urlparse(page.url).query)["report"][0]
        assert ref.replace("-","") in text and "Subject to Professional Site Survey" in text
        page.locator("[name=city]").fill("Fixture")
        for _ in range(2):
            page.locator("form").get_by_text("Continue").click()
        page.locator("[name=channel]").select_option("WhatsApp")
        page.locator("[name=intent]").select_option("Quotation")
        for stage in ("preferences","permission"):
            page.evaluate("window.scrollTo(0,0)")
            page.wait_for_timeout(400)
            page.screenshot(path=out/f"{stage}-{w}.png",full_page=True,animations="disabled")
            if stage=="preferences":
                page.locator("form").get_by_text("Continue").click()
        for k,v in [("name","Synthetic QA"),("phone","9000000000")]:
            page.locator(f"[name={k}]").fill(v)
        for k in ["contact_consent","whatsapp_consent"]:
            page.locator(f"[name={k}]").check()
        page.get_by_role("button",name="Request a consultation").click()
        expect(page.get_by_text("Your request has been received",exact=False)).to_be_visible()
        assert len(sent)==1 and sent[0]["report"]==ref and "Panel count" in sent[0]["planner"]
        assert sent[0]["intent"]=="Quotation" and sent[0]["whatsapp_consent"]=="on"
        page.close()
        print(w,"passed")
    browser.close()
