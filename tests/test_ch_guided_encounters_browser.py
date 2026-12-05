"""Provider-neutral CH scientific encounters and local prompt controls."""
import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright

root=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        context=browser.new_context(permissions=["clipboard-read","clipboard-write"],viewport={"width":1440,"height":900})
        context.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page=context.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        for path,count in [
            ("from-gravitational-interaction-to-celestial-information.html",6),
            ("research-gaussian-celestial.html",1),
            ("publication-gps9.html",1),
            ("research-ch-scattering-observatory.html",1),
            ("when-gravitational-interaction-becomes-scattering.html",1),
            ("what-must-a-celestial-dictionary-preserve.html",1)]:
            page.goto(origin+path,wait_until="domcontentloaded")
            assert page.locator(".gce-panel").count()==count,(path,count)
            for panel in page.locator(".gce-panel").all():
                assert panel.locator("[data-gce-copy]").is_visible()
                for width in (1440,390,320):
                    page.set_viewport_size({"width":width,"height":900})
                    assert panel.evaluate("(el)=>el.scrollWidth <= el.clientWidth+2"),(path,width)
            page.set_viewport_size({"width":1440,"height":900})
        page.goto(origin+"research-gaussian-celestial.html",wait_until="domcontentloaded")
        panel=page.locator("#gse-ch-01")
        panel.locator("[data-gse-entry]").select_option("gps9")
        panel.locator("[data-gse-orientation]").select_option(index=2)
        expected=panel.locator("textarea").input_value()
        assert "From Interaction Topology to Nonlinear Gravitational Geometry" in expected
        assert "My chosen orientation:" in expected
        panel.locator("[data-gce-copy]").click()
        page.wait_for_function("document.querySelector('#gse-ch-01 .gce-status').textContent.includes('Prompt copied')")
        assert page.evaluate("navigator.clipboard.readText()")==expected
        with page.expect_download() as download:
            panel.locator("[data-gse-download]").click()
        assert pathlib.Path(download.value.path()).read_text(encoding="utf-8")==expected
        offline=browser.new_context(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        op=offline.new_page()
        op.goto(origin+"publication-gps9.html",wait_until="domcontentloaded")
        panel=op.locator("#gse-gps9")
        assert panel.locator("[data-gce-copy]").is_hidden()
        panel.locator("summary").click()
        assert panel.locator("textarea").input_value()==(root/"research/guided-encounters/ch/gps9.txt").read_text(encoding="utf-8")
        assert panel.locator("[data-gse-download]").is_visible()
        assert not errors,errors
        browser.close()
finally:
    server.shutdown()
    server.server_close()
print("CH scientific encounters: all placements, responsive panels, selected prompt clipboard/download and no-JavaScript fallback passed.")
