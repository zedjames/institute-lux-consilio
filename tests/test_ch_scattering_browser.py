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
url = f"http://127.0.0.1:{server.server_port}/when-gravitational-interaction-becomes-scattering.html"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        errors = []
        page = browser.new_page(viewport={"width":1440,"height":950}, reduced_motion="reduce")
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://127.0.0.1:") else r.abort())
        page.goto(url, wait_until="domcontentloaded")
        page.wait_for_function("document.documentElement.dataset.chReady === 'true'")
        assert page.locator(".ch-lab").count() == 6
        assert page.locator(".ch-lab canvas").count() == 5
        def set_range(scope, name, value):
            scope.locator(f'[data-input="{name}"]').evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", str(value))
        wave = page.locator("#wave-lab")
        assert wave.locator("[data-play]").get_attribute("aria-pressed") == "false"
        set_range(wave, "g", 0)
        assert wave.locator("[data-wave-prob]").inner_text() == "0.00%"
        set_range(wave, "g", .65)
        assert float(wave.locator("[data-wave-prob]").inner_text().rstrip("%")) > 90
        wave.locator("[data-play]").click()
        page.wait_for_function("Number(document.querySelector('#wave-lab [data-value=time]').textContent)>-6.5")
        wave.locator("[data-play]").click()
        set_range(wave, "time", 7)
        assert float(wave.locator("[data-wave-error]").inner_text()) < 0.001
        wave.locator("[data-reset]").click()
        assert wave.locator("[data-value=time]").inner_text() == "-7.00"
        dom = page.locator("#dominance-lab")
        set_range(dom, "lambda", .4)
        assert dom.locator("[data-dominance]").inner_text() == "Strict dominance"
        set_range(dom, "lambda", 1)
        assert dom.locator("[data-dominance]").inner_text() == "No strict conclusion"
        energy = page.locator("#energy-lab")
        set_range(energy, "in", 0)
        set_range(energy, "out", 1)
        assert energy.locator("[data-energy-result]").inner_text() == "Exactly zero operator"
        set_range(energy, "out", .5)
        assert energy.locator("[data-overlap]").inner_text() == "0.50"
        assert energy.locator("[data-energy-result]").inner_text() == "Overlap: nonzero not proved"
        routes = page.locator("#routes-lab")
        set_range(routes, "stage", 5)
        assert routes.locator("[data-route-status]").inner_text().startswith("Open:")
        assert routes.locator("[data-lit]").count() == 2
        routes.locator("[data-reset]").click()
        routes.locator("[data-play]").click()
        page.wait_for_function("document.querySelector('#routes-lab [data-value=stage]').textContent === '2 / 6'")
        page.locator("#ch-pause-all").click()
        assert page.locator("[data-play][aria-pressed=true]").count() == 0
        poisson = page.locator("#poisson-lab")
        set_range(poisson, "epsilon", .05)
        assert poisson.locator("[data-poisson-width]").inner_text() == "0.05"
        initial_plot = poisson.locator("canvas").evaluate("(c)=>c.toDataURL()")
        set_range(poisson, "epsilon", 1.5)
        assert poisson.locator("[data-poisson-width]").inner_text() == "1.50"
        assert poisson.locator("canvas").evaluate("(c)=>c.toDataURL()") != initial_plot
        fock = page.locator("#fock-lab")
        assert fock.locator('[data-fock-mode="uncut"]').get_attribute("aria-pressed") == "true"
        assert fock.locator('[data-sector="3"]').get_attribute("aria-pressed") == "true"
        for mode in ("uncut", "cutoff", "reduced"):
            fock.locator(f'[data-fock-mode="{mode}"]').click()
            assert fock.locator('[data-fock-mode][aria-pressed=true]').count() == 1
            for n in (0, 1, 2, 3, 4, 5):
                fock.locator(f'[data-sector="{n}"]').click()
                assert fock.locator('[data-sector][aria-pressed=true]').count() == 1
                assert fock.locator("[data-sector-name]").inner_text() == ("5+" if n == 5 else str(n))
                active = n > 0 and (mode == "uncut" or n <= 2)
                action = ("Cubic raising" if n == 1 else "Raising, lowering, contact") if mode == "uncut" else "Supported in one/pair block"
                assert fock.locator("[data-sector-action]").inner_text() == (action if active else "Exactly zero")
                assert fock.locator("[data-sector-wave]").inner_text() == ("Established isometries" if active else "Exact identity")
                assert fock.locator("[data-sector-scattering]").inner_text() == ("Contractive globally" if active else "Exact identity")
        fock.locator('[data-fock-mode="uncut"]').click()
        fock.locator('[data-sector="3"]').click()
        assert not errors, errors
        out = pathlib.Path("/tmp/ch-scattering-screenshots")
        out.mkdir(exist_ok=True)
        wave.screenshot(path=str(out/"wave-packet.png"))
        routes.screenshot(path=str(out/"comparison.png"))
        fock.screenshot(path=str(out/"full-fock.png"))
        poisson.screenshot(path=str(out/"poisson.png"))
        for width in (1440,768,390,320):
            page.set_viewport_size({"width":width,"height":850})
            page.wait_for_timeout(100)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), f"overflow at {width}px"
            assert page.locator(".ch-lab canvas").evaluate_all("(cs)=>cs.every(c=>c.width>0&&c.height>0&&c.getBoundingClientRect().width>0)")
        page.set_viewport_size({"width":390,"height":844})
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"mobile.png"))
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
print("CH instruments: exact packet animation, wave-limit readouts, spectral support, comparison scope, Fock selection and responsive controls passed.")
