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
route="exhibits/projection-and-governance/lesson-09/"
out=pathlib.Path("/tmp/projection-governance-lesson09-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-09 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="Who are you actually speaking with?"
        page.wait_for_function("!document.getElementById('identity-controls').disabled")
        verdict=page.locator("#identity-verdict")
        assert verdict.get_attribute("data-same")=="true"
        page.locator("[data-preset='continue']").click()
        assert verdict.get_attribute("data-same")=="true"
        assert page.locator("#result-provider").inner_text()=="Provider B"
        page.locator("[data-preset='restore']").click()
        assert verdict.get_attribute("data-same")=="true"
        assert page.locator("#candidate-head").inner_text()=="E3-R"
        assert page.locator("#result-expression").inner_text()=="Unavailable without provider"
        page.locator("[data-condition='memory']").uncheck()
        assert verdict.get_attribute("data-accepted")=="false"
        assert page.locator("#candidate-head").is_hidden()
        assert "Memory root" in page.locator("#identity-reason").inner_text()
        page.locator("[data-preset='fork']").click()
        assert verdict.get_attribute("data-forked")=="true"
        assert verdict.get_attribute("data-same")=="false"
        assert page.locator("#fork-line").is_visible()
        page.locator("[data-preset='imitation']").click()
        assert verdict.get_attribute("data-accepted")=="false"
        assert "copied name" in page.locator("#identity-reason").inner_text()
        page.locator("[data-preset='reset']").click()
        assert verdict.get_attribute("data-accepted")=="true"
        page.locator("#provider-select").select_option("offline")
        assert verdict.get_attribute("data-same")=="true"
        assert page.locator("#result-expression").inner_text()=="Unavailable without provider"
        page.locator("[data-preset='fork']").click()
        page.locator("#identity-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 9 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#identity-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-10/"
        assert page.locator("h1").inner_text()=="What is a cognitive provider?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-08/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#identity-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#identity-verdict").get_attribute("data-same")=="true"
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
