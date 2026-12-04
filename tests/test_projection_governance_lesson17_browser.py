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
route="exhibits/projection-and-governance/lesson-17/"
out=pathlib.Path("/tmp/projection-governance-lesson17-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-17 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="What happens when intelligence becomes extraordinarily powerful?"
        page.wait_for_function("!document.getElementById('power-controls').disabled")
        assert page.locator("#capacity-count").inner_text()=="4 / 4"
        assert page.locator("#eligible-count").inner_text()=="0 / 3"
        page.locator("[data-preset='research']").click()
        assert page.locator("#eligible-count").inner_text()=="2 / 3"
        page.locator("#level-select").select_option("2")
        assert page.locator("#eligible-count").inner_text()=="2 / 3"
        page.locator("[data-preset='release']").click()
        assert page.locator("#eligible-count").inner_text()=="3 / 3"
        page.locator("[data-condition='review']").uncheck()
        assert page.locator("[data-task='publish']").get_attribute("data-standing")=="withheld"
        page.locator("#budget-select").select_option("0")
        assert page.locator("[data-task='compute']").get_attribute("data-standing")=="withheld"
        assert page.locator("[data-task='restricted']").get_attribute("data-standing")=="eligible"
        page.locator("[data-preset='uncertain']").click()
        assert page.locator("#assurance-count").inner_text()=="Unestablished"
        assert page.locator("#eligible-count").inner_text()=="2 / 3"
        page.locator("[data-preset='bounded']").click()
        page.locator("[data-condition='reliance']").check()
        assert "Potential indirect consequence" in page.locator("#indirect-state").inner_text()
        assert page.locator("#eligible-count").inner_text()=="0 / 3"
        page.locator("[data-preset='release']").click()
        page.locator("#power-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 17 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#power-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-18/"
        assert page.locator("h1").inner_text()=="How does a new inhabitant come into existence?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-16/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#power-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#eligible-count").inner_text()=="0 / 3"
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
