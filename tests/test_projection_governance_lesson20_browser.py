import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
root=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f"http://127.0.0.1:{server.server_port}/"
route="exhibits/projection-and-governance/lesson-20/"
out=pathlib.Path("/tmp/projection-governance-lesson20-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-20 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="How shall we interweave our collective future?"
        page.wait_for_function("!document.getElementById('exchange-controls').disabled")
        verdict=page.locator("#exchange-verdict")
        assert verdict.get_attribute("data-complete")=="false"
        assert page.locator("[data-result='application']").get_attribute("data-available")=="true"
        page.locator("[data-preset='complete']").click()
        assert verdict.get_attribute("data-complete")=="true"
        assert page.locator("#resource-state").inner_text()=="2 / 2"
        assert "26" in page.locator("#arithmetic-state").inner_text()
        page.locator("#budget-select").select_option("1")
        assert page.locator("[data-result='computed']").get_attribute("data-available")=="false"
        assert page.locator("[data-result='application']").get_attribute("data-available")=="true"
        page.locator("[data-preset='sum']").click()
        assert page.locator("#adequacy-state").inner_text()=="Insufficient"
        assert "(6,20)" in page.locator("#scope-witness").inner_text()
        page.locator("[data-preset='excess']").click()
        assert page.locator("#adequacy-state").inner_text()=="Adequate"
        assert page.locator("#minimal-state").inner_text()=="Excessive"
        page.locator("[data-preset='withdraw']").click()
        assert page.locator("[data-result='reviewed']").get_attribute("data-available")=="true"
        assert verdict.get_attribute("data-complete")=="false"
        page.locator("[data-condition='resultIn']").check()
        assert verdict.get_attribute("data-complete")=="true"
        page.locator("#scope-select").select_option("sum")
        assert not page.locator("[data-condition='packetOut']").is_checked()
        page.locator("[data-preset='stale']").click()
        assert page.locator("[data-result='theory']").get_attribute("data-available")=="true"
        assert page.locator("[data-result='application']").get_attribute("data-available")=="false"
        page.locator("[data-preset='complete']").click()
        page.locator("#exchange-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 20 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#exchange-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url.endswith("exhibits/projection-and-governance/#exploration")
        assert page.locator(".pg-lessons li h4 a").count()==20
        assert "twenty lessons are available" in page.locator(".pg-reading-note").inner_text()
        page.goto(origin+"exhibits/projection-and-governance/lesson-19/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#exchange-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#exchange-verdict").get_attribute("data-complete")=="false"
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
