"""Exercise real browser navigation and guard against static program overwrites."""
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
programs = [
    ("research-health-formally-defined.html", "health-formally-defined-e92b2416.png"),
    ("research-kinetic-organization-biological-function.html", "kinetic-selection-comparison-f07eec98.png"),
    ("research-gaussian-celestial.html", "ch-observed-quadratic-2d94ea58.png"),
]
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width":1440,"height":950})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin) else r.abort())
        for path, filename in programs:
            page.goto(origin, wait_until="load")
            card = page.locator(f'.feature-card[href="{path}"]')
            assert card.count() == 1, path
            image = card.locator("img")
            image.scroll_into_view_if_needed()
            image.evaluate("(el) => el.decode()")
            assert image.is_visible() and image.evaluate("(el) => el.naturalWidth > 0"), filename
            card.click()
            page.wait_for_load_state("load")
            assert page.url == origin + path, page.url
            figure = page.locator(".program-hero .program-research-visual")
            assert figure.count() == 1, f"Artwork missing after navigation: {path}"
            visual = figure.locator("img")
            assert visual.get_attribute("src") == "assets/img/" + filename
            visual.evaluate("(el) => el.decode()")
            for width in (1440, 390):
                page.set_viewport_size({"width":width,"height":900})
                assert visual.is_visible() and visual.evaluate("(el) => el.naturalWidth > 0")
                assert visual.evaluate("(el) => el.getBoundingClientRect().width <= innerWidth"), path
            if path == programs[0][0]:
                assert page.locator("#health-program-content").count() == 1
                assert page.get_by_role("heading", name="What makes health a property we can actually identify?").count() == 1
                assert page.get_by_role("heading", name="Published papers I–VIII").count() == 1
                assert page.locator("#health-go-companion").count() == 1
                assert page.get_by_text("Download complete series (ZIP)", exact=False).count() >= 1
                assert page.locator('a[href="publication-hfd8.html"]').count() >= 1
            page.set_viewport_size({"width":1440,"height":950})
        # QG is a program-only visual; preserve the three homepage features.
        page.goto(origin + "research-relational-quantum-gravity.html", wait_until="load")
        figure = page.locator(".program-hero .program-research-visual")
        assert figure.count() == 1
        visual = figure.locator("img")
        assert visual.get_attribute("src") == "assets/img/qg-marginal-boundary-ea025700.png"
        visual.evaluate("(el) => el.decode()")
        for width in (1440, 390):
            page.set_viewport_size({"width":width,"height":900})
            assert visual.is_visible() and visual.evaluate("(el) => el.naturalWidth == 2400")
            assert visual.evaluate("(el) => el.getBoundingClientRect().width <= innerWidth")
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
    server.server_close()
print("Research visuals: homepage navigation, decoded program artwork, responsive sizing and static Health content verified.")
