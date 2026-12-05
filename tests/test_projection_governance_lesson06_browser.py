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
route="exhibits/projection-and-governance/lesson-06/"
out=pathlib.Path("/tmp/projection-governance-lesson06-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-06 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="How much do we need to know to answer a particular question?"
        page.wait_for_function("!document.getElementById('sufficiency-controls').disabled")
        verdict=page.locator("#sufficiency-verdict")
        assert verdict.get_attribute("data-sufficient")=="false"
        assert "A and C" in page.locator("#sufficiency-reason").inner_text()
        page.locator("#representation-select").select_option("count")
        assert verdict.get_attribute("data-sufficient")=="true"
        assert verdict.get_attribute("data-minimal")=="false"
        assert page.locator("#representation-count").inner_text()=="3 classes"
        page.locator("[data-query='left']").check()
        assert verdict.get_attribute("data-sufficient")=="false"
        assert "A and B" in page.locator("#sufficiency-reason").inner_text()
        page.locator("#representation-select").select_option("front")
        assert verdict.get_attribute("data-sufficient")=="true"
        page.locator("[data-preset='minimal']").click()
        assert verdict.get_attribute("data-minimal")=="true"
        assert page.locator("#representation-count").inner_text()==page.locator("#answer-count").inner_text()
        page.locator("[data-query='upper']").uncheck()
        page.locator("[data-query='left']").uncheck()
        assert page.locator("#answer-count").inner_text()=="1 class"
        assert verdict.get_attribute("data-minimal")=="true"
        page.locator("[data-preset='reset']").click()
        assert verdict.get_attribute("data-sufficient")=="false"
        page.locator("#sufficiency-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 6 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#sufficiency-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-07/"
        assert page.locator("h1").inner_text()=="Who should have access to what, and why?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-05/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#sufficiency-controls").get_attribute("disabled") is not None
        for control in offline.locator("#sufficiency-controls input, #sufficiency-controls select, #sufficiency-controls button, #sufficiency-controls textarea").all():
            assert control.is_disabled()
        assert offline.locator("#sufficiency-verdict").get_attribute("data-sufficient")=="false"
        assert offline.locator("#representation-count").inner_text()=="1 class"
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
