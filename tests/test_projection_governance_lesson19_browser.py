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
route="exhibits/projection-and-governance/lesson-19/"
out=pathlib.Path("/tmp/projection-governance-lesson19-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-19 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="How could you constitute your own locally governed cognitive environment?"
        page.wait_for_function("!document.getElementById('charter-controls').disabled")
        verdict=page.locator("#charter-verdict")
        assert verdict.get_attribute("data-coherent")=="false"
        page.locator("[data-preset='household']").click()
        assert verdict.get_attribute("data-coherent")=="true"
        page.locator("[data-preset='laboratory']").click()
        assert verdict.get_attribute("data-coherent")=="true"
        page.locator("#route-select").select_option("hosted")
        assert not page.locator("[data-condition='owner']").is_checked()
        assert page.locator("[data-result='external']").get_attribute("data-available")=="false"
        assert page.locator("[data-result='resources']").get_attribute("data-available")=="false"
        page.locator("[data-preset='excess']").click()
        assert page.locator("[data-result='adequacy']").get_attribute("data-available")=="true"
        assert page.locator("[data-result='minimization']").get_attribute("data-available")=="false"
        page.locator("[data-preset='recovery']").click()
        assert page.locator("#open-count").inner_text()=="1 / 10"
        page.locator("[data-condition='recovery']").check()
        assert verdict.get_attribute("data-coherent")=="true"
        assert "Actual authority: none" in page.locator("#charter-text").input_value()
        with page.expect_download() as download:
            page.locator("#save-charter").click()
        saved=download.value
        assert saved.suggested_filename=="educational-governance-charter.txt"
        assert "Coherent for further review" in pathlib.Path(saved.path()).read_text(encoding="utf-8")
        page.locator("#charter-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 19 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#charter-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-20/"
        assert page.locator("h1").inner_text()=="How shall we interweave our collective future?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-18/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#charter-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#charter-verdict").get_attribute("data-coherent")=="false"
        assert offline.locator("#save-charter").is_disabled()
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
