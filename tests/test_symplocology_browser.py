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
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width":1440,"height":950}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin) else r.abort())
        out = pathlib.Path("/tmp/symplocology-screenshots")
        out.mkdir(exist_ok=True)
        page.goto(origin, wait_until="domcontentloaded")
        page.locator(".hero-stage a[href='symplocology.html']").click()
        assert page.locator("h1").inner_text()=="Symplocology"
        assert page.locator(".sy-definitions article").count()==2
        page.locator(".sy-nav a[href='#scientific-principles']").click()
        assert page.locator("#scientific-principles .sy-principles article").count()==9
        assert page.locator("#principles .sy-principles article").count()==6
        assert "preservation of those fundamental structures and relationships that constitute its physical identity" in page.locator("#physical-identity").inner_text()
        assert page.locator("#scientific-principles article a").count()==20
        assert "broader applicability is itself a subject of research" in page.locator("#scientific-principles").inner_text()
        assert page.locator(".sy-skills article").count()==8
        page.locator(".sy-reference summary").click()
        assert page.locator(".sy-reference").get_attribute("open") is not None
        page.locator(".sy-reference summary").click()
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            page.wait_for_timeout(100)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"), f"Symplocology overflow at {width}px: "+str(page.evaluate("""Array.from(document.querySelectorAll('body *')).filter(e=>e.getBoundingClientRect().right>innerWidth+2).slice(0,12).map(e=>[e.tagName,e.className?.baseVal??e.className,e.getBoundingClientRect().right])"""))
        page.set_viewport_size({"width":1440,"height":950})
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"discipline-desktop.png"))
        page.locator("#discipline").screenshot(path=str(out/"definitions.png"))
        page.locator("#scientific-principles").screenshot(path=str(out/"foundational-principles.png"))
        page.locator("#representational-adequacy a").first.click()
        assert page.locator("h1").inner_text()=="The Limits of Representation in Physical Science"
        assert page.locator("#kinetic-obstruction").count()==1
        assert page.locator("#foundational-significance").count()==1
        for width in (1440,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"), f"Representation perspective overflow at {width}px"
        page.set_viewport_size({"width":1440,"height":950})
        page.goto(origin+"symplocology.html", wait_until="domcontentloaded")
        page.locator("#fellowship a[href='support/fellowships/']").click()
        assert page.locator("h1").inner_text()=="ILC Fellowship in Symplocology"
        assert "applications are not open" in page.locator("#program").inner_text().casefold()
        assert page.locator("#journey .support-steps article").count()==7
        assert page.locator("#capacities .pathway-grid article").count()==4
        assert page.locator("#evaluation .pathway-grid article").count()==6
        assert "not applications, selections or beta invitations" in page.locator("#interest").inner_text()
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":900})
            page.wait_for_timeout(100)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"), f"Fellowship overflow at {width}px"
        page.set_viewport_size({"width":390,"height":844})
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(out/"fellowship-mobile.png"))
        page.goto(origin+"institute.html", wait_until="domcontentloaded")
        assert "Founder & Lead Symplocist" in page.locator("#scientific-leadership").inner_text()
        assert page.locator("#scientific-leadership h3").inner_text()=="Dr. Zed James"
        assert "doctorate in Health Science" in page.locator("#scientific-leadership").inner_text()
        portrait=page.locator("#scientific-leadership img")
        portrait.scroll_into_view_if_needed()
        page.wait_for_function("document.querySelector(\'#scientific-leadership img\').naturalWidth === 320")
        page.set_viewport_size({"width":1440,"height":950})
        page.locator("#scientific-leadership").screenshot(path=str(out/"scientific-leadership.png"))
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
print("Symplocology: institutional discovery, definitions, references, prospective fellowship boundaries, scientific leadership and responsive presentation verified.")
