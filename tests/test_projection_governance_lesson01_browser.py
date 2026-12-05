import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = pathlib.Path(__file__).resolve().parents[1]
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{server.server_port}/"
route = "exhibits/projection-and-governance/lesson-01/"
out = pathlib.Path("/tmp/projection-governance-lesson01-screenshots")
out.mkdir(exist_ok=True)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width":1440,"height":950}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin) else r.abort())
        page.goto(origin+"exhibits/projection-and-governance/", wait_until="domcontentloaded")
        page.locator("#lesson-01 h4 a").click()
        assert page.url == origin+route
        assert page.locator("h1").inner_text() == "How do things come together to become something more?"
        page.wait_for_function("!document.getElementById('ensemble-controls').disabled")
        assert page.locator("#ensemble-events").inner_text()=="6"
        assert page.locator("#ensemble-shared").inner_text()=="0 counts"
        page.locator("[data-preset='aligned']").click()
        assert page.locator("#ensemble-result").get_attribute("data-met")=="true"
        assert page.locator("#ensemble-shared").inner_text()=="2 counts"
        assert page.locator("#ensemble-events").inner_text()=="6"
        page.locator("[data-preset='alternate']").click()
        assert page.locator("#ensemble-result").get_attribute("data-met")=="false"
        assert page.locator("#ensemble-shared").inner_text()=="2 counts"
        page.locator("[data-preset='reset']").click()
        assert page.locator("#ensemble-shared").inner_text()=="0 counts"
        for i in range(3):
            page.locator(f"#start-{i}").select_option("4")
        assert "1 and 4" in page.locator("#ensemble-explanation").inner_text()
        assert page.locator("#ensemble-result").get_attribute("data-met")=="false"
        page.locator("[data-preset='aligned']").click()
        page.locator("#ensemble").screenshot(path=str(out/"ensemble-desktop.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"), f"Lesson overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#ensemble").screenshot(path=str(out/"ensemble-mobile.png"))
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"lesson-mobile.png"))
        page.set_viewport_size({"width":1440,"height":950})
        page.screenshot(path=str(out/"lesson-desktop.png"))
        page.locator(".pgl-next-card a").click()
        assert page.url==origin+"exhibits/projection-and-governance/lesson-02/"
        assert page.locator("h1").inner_text()=="What determines what an organization is capable of doing?"
        assert not errors, errors
        offline = browser.new_page(java_script_enabled=False)
        offline.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin) else r.abort())
        offline.goto(origin+route, wait_until="domcontentloaded")
        assert offline.locator("#score-rows tr").count()==3
        # Native fieldset disabling is checked on the markup and its actual form
        # controls; Playwright fieldset-level is_disabled() differs by version.
        assert offline.locator("#ensemble-controls").get_attribute("disabled") is not None
        for control in offline.locator("#ensemble-controls select, #ensemble-controls button").all():
            assert control.is_disabled()
        assert "JavaScript is disabled" in offline.locator("noscript").inner_text()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
