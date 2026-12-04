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
route="exhibits/projection-and-governance/lesson-05/"
out=pathlib.Path("/tmp/projection-governance-lesson05-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/",wait_until="domcontentloaded")
        page.locator("#lesson-05 h4 a").click()
        assert page.url==origin+route
        assert page.locator("h1").inner_text()=="When we encounter something, what are we actually encountering?"
        page.wait_for_function("!document.getElementById('projection-controls').disabled")
        def view():
            return page.locator("#view-grid [data-cell]").evaluate_all("(els)=>els.map(e=>e.dataset.filled)")
        top=view()
        assert page.locator("#view-count").inner_text()=="3"
        page.locator("#object-select").select_option("B")
        assert view()==top
        assert page.locator("#projection-result").get_attribute("data-same")=="true"
        page.locator("#view-select").select_option("front")
        front_b=view()
        assert page.locator("#projection-result").get_attribute("data-same")=="false"
        page.locator("#object-select").select_option("A")
        assert view()!=front_b
        assert page.locator("#source-count").inner_text()=="4"
        page.locator("#view-select").select_option("side")
        side_a=view()
        page.locator("#object-select").select_option("B")
        assert view()!=side_a
        page.locator("#reveal-source").uncheck()
        assert page.locator("#source-panel").is_hidden()
        assert page.locator("#view-grid").is_visible()
        page.locator("#reveal-source").check()
        assert page.locator("#source-panel").is_visible()
        page.locator("#object-select").select_option("A")
        page.locator("#view-select").select_option("top")
        assert view()==top
        page.locator("#projection-lab").screenshot(path=str(out/"lab-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Lesson 5 overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#projection-lab").screenshot(path=str(out/"lab-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-06/"
        assert page.locator("h1").inner_text()=="How much do we need to know to answer a particular question?"
        page.goto(origin+"exhibits/projection-and-governance/lesson-04/",wait_until="domcontentloaded")
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+route
        assert not errors,errors
        offline=browser.new_page(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route,wait_until="domcontentloaded")
        assert offline.locator("#projection-controls").evaluate("(el) => el.tagName === 'FIELDSET' && el.disabled && el.querySelectorAll('input, select, button, textarea').length > 0 && Array.from(el.querySelectorAll('input, select, button, textarea')).every(control => control.matches(':disabled'))")
        assert offline.locator("#view-count").inner_text()=="3"
        assert offline.locator("#view-grid [data-filled=true]").count()==3
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
