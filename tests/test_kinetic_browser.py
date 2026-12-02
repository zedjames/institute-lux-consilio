import functools
import http.server
import os
import pathlib
import threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = pathlib.Path(__file__).resolve().parents[1]
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/research-kinetic-global-selection.html"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        errors = []
        page = browser.new_page(viewport={"width": 1440, "height": 1000}, reduced_motion="reduce")
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1:") else r.abort())
        page.goto(url, wait_until="domcontentloaded")
        page.wait_for_function("document.documentElement.dataset.kineticReady === 'true'")
        assert page.locator("canvas").count() == 11
        def within(id):
            return page.locator("#" + id)
        first = within("many-beginnings")
        first.locator("[data-n]").select_option("384")
        first.locator("[data-speed]").select_option("4")
        first.locator("[data-play]").click()
        page.wait_for_function("Number(document.querySelector('#many-beginnings [data-time]').textContent) >= .2", timeout=20000)
        first.locator("[data-play]").click()
        t = float(first.locator("[data-time]").inner_text())
        assert t >= .2
        first.locator("[data-metric]").select_option("J1")
        first.locator("[data-scrub]").evaluate("(e)=>{e.value=0;e.dispatchEvent(new Event('input',{bubbles:true}))}")
        assert first.locator("[data-time]").inner_text() == "0.00"
        first.locator("[data-reset]").click()
        assert first.locator("[data-scrub]").get_attribute("max") == "0"
        comp = within("competing")
        comp.locator("[data-add]").click()
        assert "27" in comp.locator("[data-count]").inner_text()
        comp.locator("[data-play]").click()
        page.wait_for_function("Number(document.querySelector('#competing [data-time]').textContent) > .1")
        comp.locator("[data-play]").click()
        inside = within("inside")
        assert inside.locator("[data-play]").get_attribute("aria-pressed") == "false"
        inside.locator("[data-view]").select_option("microscopic")
        inside.locator("[data-play]").click()
        inside.locator("[data-play]").click()
        hist = within("history")
        hist.locator("[data-mix]").evaluate("(e)=>{e.value=.4;e.dispatchEvent(new Event('input',{bubbles:true}))}")
        assert hist.locator("[data-l1]").inner_text() == "0.80"
        hist.locator("[data-mode]").select_option("different")
        hist.locator("[data-play]").click()
        page.wait_for_function("Number(document.querySelector('#history [data-time]').textContent) > .1")
        hist.locator("[data-play]").click()
        matrix = within("comparison")
        matrix.locator("[data-iteration]").evaluate("(e)=>{e.value=2000;e.dispatchEvent(new Event('input',{bubbles:true}))}")
        assert float(matrix.locator("[data-max]").inner_text()) < .02
        assert matrix.locator("[data-iter]").inner_text() == "2000"
        matrix.locator("[data-reset]").click()
        scales = within("scales")
        scales.locator("[data-n]").select_option("inf")
        assert scales.locator("[data-value]").inner_text() == "0.250"
        assert scales.locator("[data-exit]").inner_text() == "Collective constant"
        scales.locator("[data-n]").select_option("10")
        scales.locator("[data-speed]").select_option("12")
        scales.locator("[data-play]").click()
        page.wait_for_function("Number(document.querySelector('#scales [data-time]').textContent) > .2")
        scales.locator("[data-play]").click()
        page.locator("#pause-all").click()
        assert page.locator('[data-play][aria-pressed=true]').count() == 0
        for width in (1440, 768, 390, 320):
            page.set_viewport_size({"width": width, "height": 850})
            page.wait_for_timeout(100)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), f"overflow at {width}px"
            assert page.locator("canvas").evaluate_all("(cs)=>cs.every(c=>c.width>0&&c.height>0&&c.getBoundingClientRect().width>0)")
        assert not errors, errors
        # Optional screenshots for visual review on the CI runner.
        page.set_viewport_size({"width": 1440, "height": 1000})
        page.evaluate("window.scrollTo(0,0)")
        out = pathlib.Path(os.environ.get("KINETIC_SCREENSHOTS", "/tmp/kinetic-screenshots"))
        out.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(out/"desktop.png"))
        first.screenshot(path=str(out/"numerical-explorer.png"))
        comp.screenshot(path=str(out/"competing-attractors.png"))
        page.set_viewport_size({"width": 390, "height": 844})
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"mobile.png"))
        browser.close()
finally:
    server.shutdown()
print("Six Kinetic instruments: playback, controls, mathematical comparisons, finite population mode, reduced motion and responsive layout verified.")
