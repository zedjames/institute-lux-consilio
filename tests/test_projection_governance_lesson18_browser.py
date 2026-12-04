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
route="exhibits/projection-and-governance/lesson-18/"
out=pathlib.Path("/tmp/projection-governance-lesson18-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-18 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="How does a new inhabitant come into existence?"
        page.wait_for_function("!document.getElementById('genesis-controls').disabled")
        verdict=page.locator("#genesis-verdict")
        assert verdict.get_attribute("data-stage")=="draft"
        page.locator("[data-preset='ratified']").click()
        assert verdict.get_attribute("data-stage")=="ratified"
        page.locator("#role-select").select_option("research")
        assert not page.locator("[data-condition='ratify']").is_checked()
        assert verdict.get_attribute("data-stage")=="incoherent"
        page.locator("[data-preset='recorded']").click()
        assert verdict.get_attribute("data-stage")=="recorded"
        assert page.locator("[data-result='verified']").get_attribute("data-available")=="false"
        page.locator("[data-preset='local']").click()
        assert verdict.get_attribute("data-stage")=="residence"
        page.locator("[data-condition='dialogue']").check()
        assert verdict.get_attribute("data-stage")=="dialogue"
        page.locator("[data-condition='isolate']").uncheck()
        assert verdict.get_attribute("data-stage")=="ratified"
        page.locator("[data-preset='mismatch']").click()
        assert verdict.get_attribute("data-stage")=="incoherent"
        assert page.locator("[data-result='recorded']").get_attribute("data-available")=="false"
        page.locator("[data-preset='research']").click()
        assert verdict.get_attribute("data-stage")=="dialogue"
        assert "Lumen" in page.locator("#identity-state").inner_text()
        page.locator("#genesis-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 18 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#genesis-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-19/"
        assert page.locator("h1").inner_text()=="How could you constitute your own locally governed cognitive environment?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-17/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#genesis-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#genesis-verdict").get_attribute("data-stage")=="draft"
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
