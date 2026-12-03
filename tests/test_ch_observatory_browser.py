import functools
import http.server
import json
import pathlib
import threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/research-ch-scattering-observatory.html"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        errors=[]
        page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="reduce",accept_downloads=True)
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith("http://127.0.0.1:") else r.abort())
        page.goto(url,wait_until="domcontentloaded")
        page.wait_for_function("document.documentElement.dataset.obReady === 'true'")
        assert page.locator(".ob-panel").count()==6
        assert page.locator(".ob-matrix button").count()==75
        assert float(page.locator("#live-unit").inner_text())<1e-10
        def preset(name):
            page.locator("#ob-preset").select_option(name)
        def set_range(name,val):
            page.locator("#ob-"+name).evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",str(val))
        preset("identical")
        page.wait_for_function("Number(document.querySelector('#live-op').textContent)===0")
        assert page.locator("#read-near-null").inner_text()=="5 / 5"
        preset("kernel")
        assert page.locator("#read-cubic").inner_text()=="0.000000"
        assert page.locator("#read-contact").inner_text()=="0.000000"
        assert page.locator("#read-pairnorm").inner_text()=="1.000000"
        assert float(page.locator("#live-dist").inner_text())>0
        preset("witness")
        assert abs(float(page.locator("#live-dist").inner_text())-float(page.locator("#live-op").inner_text()))<1e-5
        preset("phase")
        before=page.locator("#read-prob-diff").inner_text()
        set_range("phase",-.3)
        page.wait_for_function("(s)=>document.querySelector('#read-prob-diff').textContent!==s",arg=before)
        page.locator("#ob-operator").select_option("B")
        page.locator("#matrix-aff button[data-row='2'][data-col='0']").click()
        assert page.locator("#ob-row").input_value()=="2"
        assert page.locator("#ob-col").input_value()=="0"
        assert page.locator("#read-bank-a").inner_text()=="0.8200"
        page.locator("#ob-operator").select_option("T")
        page.wait_for_function("document.querySelector('#read-element').textContent.startsWith('T')")
        page.locator("#ob-operator").select_option("S")
        page.locator("#ob-sector").select_option("0")
        page.wait_for_function("document.querySelector('#read-sector').textContent.includes('orthogonal') || document.querySelector('#read-sector').textContent.includes('complementary')")
        set_range("azimuth",100)
        page.wait_for_function("document.querySelector('#value-azimuth').textContent==='100.0'")
        page.locator("#ob-play").click()
        previous=float(page.locator("#live-energy").inner_text())
        page.wait_for_function("(v)=>Math.abs(Number(document.querySelector('#live-energy').textContent)-v)>.06",arg=previous)
        page.locator("#ob-play").click()
        page.locator("#ob-phase-play").click()
        page.wait_for_function("Number(document.querySelector('#value-time').textContent)>0.1")
        page.locator("#ob-phase-play").click()
        page.locator("#ob-reset").click()
        assert page.locator("#live-energy").inner_text()=="0.45"
        assert page.locator("#ob-play").get_attribute("aria-pressed")=="false"
        assert page.locator("#ob-phase-play").get_attribute("aria-pressed")=="false"
        with page.expect_download() as download:
            page.locator("#ob-export").click()
        d=json.loads(pathlib.Path(download.value.path()).read_text())
        assert d["schema"]=="ilc-ch-observatory-benchmark-v1"
        assert len(d["S_aff"])==5 and len(d["singularValues"])==5 and d["packet"]["count"]==241
        assert abs(sum(d["packet"]["a"])-1)<1e-8
        out=pathlib.Path("/tmp/ch-observatory-screenshots")
        out.mkdir(exist_ok=True)
        page.locator("#spectral").screenshot(path=str(out/"spectrum.png"))
        page.locator("#operators").screenshot(path=str(out/"operators.png"))
        page.locator("#preparation").screenshot(path=str(out/"state-probe.png"))
        page.locator("#carrier").screenshot(path=str(out/"fock.png"))
        for width in (1440,1024,768,390,320):
            page.set_viewport_size({"width":width,"height":850})
            page.wait_for_timeout(100)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),f"Overflow at {width}px"
            assert page.locator(".ob-panel canvas").evaluate_all("(cs)=>cs.every(c=>c.width>0&&c.height>0&&c.getBoundingClientRect().width>0)")
        page.set_viewport_size({"width":390,"height":844})
        page.locator("#operators").screenshot(path=str(out/"mobile-operators.png"))
        assert not errors,errors
        browser.close()
finally:
    server.shutdown()
print("CH observatory: synchronized probes, operator cells, exact invisible example, free phase and energy playback, Fock controls, JSON export and responsive layout passed.")
