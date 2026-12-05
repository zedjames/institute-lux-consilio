from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(viewport={"width":1440,"height":900}, permissions=["clipboard-read","clipboard-write"])
        context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else route.abort())
        page = context.new_page()
        page.goto(origin+"from-gravitational-interaction-to-celestial-information.html", wait_until="domcontentloaded")
        panels = page.locator(".gce-panel")
        assert panels.count() == 6
        for panel in panels.all():
            panel.locator("[data-gce-copy]").click()
            expected = panel.locator("textarea").input_value()
            assert page.evaluate("navigator.clipboard.readText()") == expected
            link = panel.locator("a[download]").get_attribute("href")
            assert Path(link).read_text() == expected
        for width in (1440,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"), f"CH synthesis overflow at {width}px"
        for route,ident in [("research-gaussian-celestial.html","gse-ch-series"),("publication-gps9.html","gse-ch-gps9")]:
            page.goto(origin+route, wait_until="domcontentloaded")
            assert page.locator("#"+ident).count() == 1
            assert page.locator("#"+ident+" [data-gce-copy]").is_visible()
        browser.close()
finally:
    server.shutdown()
print("CH encounter panels, copy controls, prompt equality and mobile layout verified.")
