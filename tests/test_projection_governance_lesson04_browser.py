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
route="exhibits/projection-and-governance/lesson-04/"
out=pathlib.Path("/tmp/projection-governance-lesson04-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-04 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="How do boundaries make relationships possible?"
        page.wait_for_function("!document.getElementById('boundary-controls').disabled")
        assert page.locator("#boundary-verdict").get_attribute("data-compatible")=="true"
        assert page.locator("#original-state").inner_text()=="12 · preserved"
        assert page.locator("[data-channel][data-crossed=true]").count()==3
        page.locator("[data-preset='closed']").click()
        assert page.locator("#collaboration-state").inner_text()=="Feedback not produced"
        assert page.locator("#privacy-state").inner_text()=="Kept in custody"
        assert page.locator("#boundary-verdict").get_attribute("data-compatible")=="false"
        page.locator("[data-preset='open']").click()
        assert page.locator("#collaboration-state").inner_text()=="Feedback retained"
        assert page.locator("#privacy-state").inner_text()=="Disclosed externally"
        assert page.locator("#original-state").inner_text()=="99 · replaced"
        assert page.locator("[data-channel][data-crossed=true]").count()==5
        assert page.locator("#boundary-verdict").get_attribute("data-compatible")=="false"
        page.locator("[data-preset='selective']").click()
        page.locator("[data-boundary='summary']").uncheck()
        assert page.locator("[data-trace='feedback'] td").inner_text()=="Not produced"
        assert page.locator("[data-boundary='feedback']").is_checked()
        page.locator("[data-boundary='summary']").check()
        page.locator("[data-boundary='feedback']").uncheck()
        assert page.locator("[data-trace='feedback'] td").inner_text()=="Withheld"
        page.locator("[data-boundary='feedback']").check()
        page.locator("[data-boundary='method']").uncheck()
        assert page.locator("#boundary-verdict").get_attribute("data-compatible")=="true"
        page.locator("[data-preset='selective']").click()
        page.locator("#boundary-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 4 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#boundary-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-05/"
        assert page.locator("h1").inner_text()=="When we encounter something, what are we actually encountering?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-03/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#boundary-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#boundary-verdict").get_attribute("data-compatible")=="true"
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
