"""Regression for provider-neutral Guided Cognitive Encounters."""
import functools
import http.server
import json
import pathlib
import threading
from playwright.sync_api import sync_playwright

root=pathlib.Path(__file__).resolve().parents[1]
route="exhibits/projection-and-governance/"
plan=json.loads((root/route/"lessons.json").read_text())
lessons=[l for m in plan["movements"] for l in m["lessons"]]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f"http://127.0.0.1:{server.server_port}/"
out=pathlib.Path("/tmp/guided-encounter-screenshots")
out.mkdir(exist_ok=True)

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        context=browser.new_context(permissions=["clipboard-read","clipboard-write"],viewport={"width":1440,"height":900})
        context.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        page=context.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        for l in lessons:
            lesson_route=l["route"]
            page.goto(origin+lesson_route,wait_until="domcontentloaded")
            panel=page.locator("#guided-encounter")
            assert panel.count()==1
            assert page.locator("h1").inner_text()==l["title"]
            assert panel.locator("[data-gce-copy]").is_visible()
            assert page.evaluate("document.querySelector('#begin').compareDocumentPosition(document.querySelector('#guided-encounter')) & Node.DOCUMENT_POSITION_FOLLOWING")
            expected=(root/lesson_route/"guided-prompt.txt").read_text(encoding="utf-8")
            panel.locator("summary").click()
            assert panel.locator("textarea").input_value()==expected
            assert l["title"] in expected
            for name in ("guided-prompt.txt","guided-context.txt"):
                link=panel.locator(f'a[href="{lesson_route+name}"]')
                assert link.count()==1 and link.get_attribute("download") is not None
                response=context.request.get(origin+lesson_route+name)
                assert response.ok
                assert response.text()==(root/lesson_route/name).read_text(encoding="utf-8")
            panel.locator("summary").click()
            if l["number"] in (1,6,19,20):
                for width in (1440,768,390,320):
                    page.set_viewport_size({"width":width,"height":900})
                    assert panel.evaluate("(el)=>el.scrollWidth <= el.clientWidth+2"), (l["number"],width)
                page.set_viewport_size({"width":390,"height":844})
                panel.screenshot(path=str(out/f'lesson-{l["number"]:02}-mobile.png'))
                page.set_viewport_size({"width":1440,"height":900})
        page.goto(origin+route+"lesson-06/",wait_until="domcontentloaded")
        panel=page.locator("#guided-encounter")
        panel.locator("[data-gce-copy]").click()
        page.wait_for_function("document.querySelector('.gce-status').textContent.includes('Prompt copied')")
        assert page.evaluate("navigator.clipboard.readText()")== (root/route/"lesson-06/guided-prompt.txt").read_text(encoding="utf-8")
        with page.expect_download() as download:
            panel.locator('a[href$="guided-context.txt"]').click()
        assert download.value.suggested_filename=="guided-context.txt"
        assert pathlib.Path(download.value.path()).read_text(encoding="utf-8")== (root/route/"lesson-06/guided-context.txt").read_text(encoding="utf-8")
        page.goto(origin+route,wait_until="domcontentloaded")
        panel=page.locator("#guided-encounter")
        panel.locator("summary").click()
        series=panel.locator("textarea").input_value()
        assert series==(root/route/"guided-prompt.txt").read_text(encoding="utf-8")
        assert all(l["title"] in series for l in lessons)
        panel.locator("summary").click()
        panel.screenshot(path=str(out/"series-desktop.png"))
        assert not errors,errors
        # A denied clipboard must leave the complete prompt selectable.
        denied=browser.new_context()
        denied.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        denied.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('denied'))}})")
        dp=denied.new_page()
        dp.goto(origin+route+"lesson-06/",wait_until="domcontentloaded")
        dp.locator("[data-gce-copy]").click()
        dp.wait_for_function("document.querySelector('.gce-status').textContent.includes('Clipboard access unavailable')")
        assert dp.locator(".gce-details").get_attribute("open") is not None
        assert dp.locator("#gce-prompt").evaluate("(el)=>el.selectionStart===0 && el.selectionEnd===el.value.length")
        offline=browser.new_context(java_script_enabled=False)
        offline.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
        op=offline.new_page()
        for path in (route,route+"lesson-06/"):
            op.goto(origin+path,wait_until="domcontentloaded")
            assert op.locator("[data-gce-copy]").is_hidden()
            op.locator(".gce-details summary").click()
            assert op.locator("#gce-prompt").is_visible()
            assert op.locator("#gce-prompt").input_value()==(root/path/"guided-prompt.txt").read_text(encoding="utf-8")
            assert op.locator(".gce-actions a").first.is_visible()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
print("Guided Cognitive Encounters: all twenty pages, source/prompt files, series, clipboard, denied clipboard, downloads and no-JavaScript fallback passed.")
