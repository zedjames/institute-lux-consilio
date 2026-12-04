import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f"http://127.0.0.1:{server.server_port}/"
route="exhibits/projection-and-governance/lesson-03/"
out=pathlib.Path("/tmp/projection-governance-lesson03-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-03 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="What does it actually mean to govern something?"
        page.wait_for_function("!document.getElementById('constitution-controls').disabled && !document.getElementById('request-controls').disabled")
        assert page.locator("#lab-capacities").inner_text()=="3 / 3"
        assert page.locator("#release-verdict").get_attribute("data-accepted")=="false"
        assert "Positive independent review receipt absent" in page.locator("#release-reason").inner_text()
        page.locator("[data-condition='reviewReceipt']").check()
        assert page.locator("#release-verdict").get_attribute("data-accepted")=="true"
        page.locator("[data-condition='source']").uncheck()
        assert page.locator("#lab-capacities").inner_text()=="0 / 3"
        assert page.locator("#release-verdict").get_attribute("data-accepted")=="false"
        page.locator("[data-preset='inquiry']").click()
        assert page.locator("#lab-capacities").inner_text()=="3 / 3"
        assert page.locator("#lab-relationships").inner_text()=="5 / 6"
        assert page.locator("#release-verdict").get_attribute("data-accepted")=="false"
        page.locator("[data-preset='complete']").click()
        assert page.locator("#release-verdict").get_attribute("data-accepted")=="true"
        page.locator("[data-condition='feedback']").uncheck()
        assert page.locator("#lab-capacities").inner_text()=="2 / 3"
        assert page.locator("#release-verdict").get_attribute("data-accepted")=="true"
        page.locator("[data-condition='evidence']").uncheck()
        assert page.locator("#release-verdict").get_attribute("data-accepted")=="false"
        page.locator("[data-preset='clear']").click()
        assert page.locator("#lab-relationships").inner_text()=="0 / 6"
        assert page.locator("#lab-capacities").inner_text()=="0 / 3"
        page.locator("[data-preset='reset']").click()
        assert page.locator("#lab-capacities").inner_text()=="3 / 3"
        assert page.locator("[data-condition='reviewReceipt']").is_checked()==False
        page.locator("[data-condition='reviewReceipt']").check()
        page.locator("#governance-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 3 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#governance-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-04/"
        assert page.locator("h1").inner_text()=="How do boundaries make relationships possible?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-02/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#constitution-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#request-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#lab-capacities").inner_text()=="3 / 3"
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
