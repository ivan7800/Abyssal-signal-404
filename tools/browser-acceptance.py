"""Browser acceptance of the shipped HTML, not injected simulation wins."""
import json
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "browser-artifacts"
OUT.mkdir(exist_ok=True)
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}"
def fixture(js):
    return subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=ROOT)
backup = fixture("import {polishExport,polishNormalize} from './src/abyss/polish.js'; console.log(polishExport(polishNormalize({training:true,descent:{scores:[10,20,30],weapon:'scatter'},chronicles:{cleared:30,choices:Array(9).fill('protect'),ending:'seal'},unknown:{records:['echo-0','echo-1']}})))")
level = fixture("import {studioPreset} from './src/studio/model.js'; console.log(JSON.stringify(studioPreset()))")
def mode(page, name):
    page.locator("#mode").select_option(name)
def state(page, name):
    page.wait_for_function("(name)=>document.documentElement.dataset.gameState===name", arg=name)
def ready(page, expected):
    page.wait_for_function("document.documentElement.dataset.backend")
    assert page.locator("html").get_attribute("data-backend") == expected
    state(page, "menu")
    expect(page.locator("#status")).to_contain_text("Motor")
def stop(page):
    page.keyboard.press("Escape")
    state(page, "paused")
    expect(page.locator("#start")).to_be_enabled()
    page.locator("#exit").click()
    state(page, "menu")
def file_input(page, selector, name, data):
    page.locator(selector).set_input_files({"name": name, "mimeType":"application/json", "buffer":data})
def acceptance(browser, backend, name):
    ctx = browser.new_context(viewport={"width":1280,"height":900},accept_downloads=True)
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("dialog",lambda d:d.accept())
    page.goto(URL+"/index.html")
    ready(page,backend)
    expect(page.locator("#mode")).to_have_value("training")
    assert page.locator("#mode option").count()==12
    page.locator("#start").click()
    state(page,"playing")
    for key in ["a","d","Space","w"]:
        page.keyboard.down(key)
        page.wait_for_timeout(450)
        page.keyboard.up(key)
    expect(page.locator("#trainingHud")).to_contain_text("✓ Dispara manualmente")
    expect(page.locator("#trainingHud")).to_contain_text("✓ Salta")
    page.screenshot(path=str(OUT/(name+"-game.png")))
    page.keyboard.press("Escape")
    state(page,"paused")
    expect(page.locator("#start")).to_be_enabled()
    page.locator("#start").click()
    state(page,"playing")
    stop(page)
    for value in ["descent","tactical","unknown","rogue","daily","bossrush","story","survival","ngplus","challenge","custom"]:
        mode(page,value)
        expect(page.locator("#mode")).to_have_value(value)
    mode(page,"ngplus")
    expect(page.locator("#start")).to_be_disabled()
    file_input(page,"#backupImport","valid.json",backup)
    expect(page.locator("#backupStatus")).to_contain_text("Copia restaurada")
    expect(page.locator("#start")).to_be_enabled()
    mode(page,"descent")
    expect(page.locator("#weapon")).to_have_value("scatter")
    before=page.evaluate("localStorage.getItem('abyssal-signal-404-v01')")
    assert json.loads(before)["descent"]["scores"]==[10,20,30]
    # Launch every official mode, rather than only checking the selector.
    for value in ['descent','tactical','unknown','rogue','daily','bossrush','story','survival','ngplus','challenge']:
        mode(page,value)
        expect(page.locator('#start')).to_be_enabled()
        page.locator('#start').click()
        state(page,'playing')
        stop(page)
        assert page.evaluate("localStorage.getItem('abyssal-signal-404-v01')")==before, value
    print(name+': ten official mode launches and returns OK',flush=True)
    mode(page,'descent')
    file_input(page,"#backupImport","invalid.json",b'{"format":"abyssal-signal-save","version":1,"progress":{}}')
    expect(page.locator("#backupStatus")).to_contain_text("No se ha importado")
    assert page.evaluate("localStorage.getItem('abyssal-signal-404-v01')")==before
    # RC18: actual pause, journal persistence, reload, deterministic recovery.
    page.locator("#mission").select_option("0")
    page.locator("#start").click()
    state(page,"playing")
    page.keyboard.down("Space")
    page.wait_for_timeout(800)
    page.keyboard.up("Space")
    page.keyboard.press("Escape")
    state(page,"paused")
    page.wait_for_timeout(120)
    journal=page.evaluate("JSON.parse(localStorage.getItem('abyssal-incursion-rc18-v1'))")
    assert journal["mode"]=="descent" and journal["index"]==0 and journal["ticks"]>0
    progress=page.locator("#progress").get_attribute("style")
    page.reload()
    ready(page,backend)
    expect(page.locator("#directorRecovery")).to_be_visible()
    page.locator("#directorResume").click()
    state(page,"paused")
    expect(page.locator("#progress")).to_have_attribute("style",progress)
    expect(page.locator("#desc")).to_contain_text("Incursión recuperada")
    assert page.evaluate("localStorage.getItem('abyssal-signal-404-v01')")==before
    page.locator("#exit").click()
    state(page,"menu")
    assert page.evaluate("localStorage.getItem('abyssal-incursion-rc18-v1')") is None
    print(name+": campaign journal recovered after reload without duplicating progression",flush=True)
    # Export an actual browser download.
    page.locator("details").filter(has=page.get_by_text("Copias de seguridad",exact=True)).locator("summary").click()
    with page.expect_download() as downloaded:
        page.locator("#backupExport").click()
    data=json.loads(Path(downloaded.value.path()).read_text())
    assert data["progress"]["descent"]["scores"]==[10,20,30]
    mode(page,"custom")
    expect(page.locator("#start")).to_be_disabled()
    file_input(page,"#customImport","invalid.json",b'{"schema":999}')
    expect(page.locator("#customStatus")).to_contain_text("No importado")
    file_input(page,"#customImport","level.json",level)
    expect(page.locator("#customStatus")).to_contain_text("Nivel validado")
    page.locator("#start").click()
    state(page,"playing")
    stop(page)
    assert page.evaluate("localStorage.getItem('abyssal-signal-404-v01')")==before
    # Confirm real same-origin persistence and offline precache of the modular app.
    page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller",timeout=30000)
    page.reload()
    ready(page,backend)
    assert json.loads(page.evaluate("localStorage.getItem('abyssal-signal-404-v01')"))["descent"]["scores"]==[10,20,30]
    ctx.set_offline(True)
    page.reload(wait_until="domcontentloaded")
    ready(page,backend)
    ctx.set_offline(False)
    page.goto(URL+"/JUGAR.html")
    ready(page,backend)
    page.goto(URL+"/STUDIO.html")
    expect(page.locator("#backend")).to_have_text(backend.upper(),timeout=30000)
    page.locator("#sound").uncheck()
    page.locator("#play").click()
    expect(page.locator("#stop")).to_be_enabled()
    page.keyboard.down("d")
    page.wait_for_timeout(500)
    page.keyboard.up("d")
    page.screenshot(path=str(OUT/(name+"-studio.png")))
    page.locator("#stop").click()
    expect(page.locator("#play")).to_be_enabled()
    assert not errors, errors
    print(name+": modular/standalone, controls, pause, backup, STUDIO, persistence, offline OK",flush=True)
    ctx.close()
def mobile_acceptance(browser):
    ctx=browser.new_context(viewport={"width":844,"height":390},device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion="reduce")
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(URL+"/index.html")
    ready(page,"software")
    assert page.evaluate("matchMedia('(pointer:coarse)').matches")
    expect(page.locator("#start")).to_be_enabled()
    page.locator("#start").tap()
    state(page,"playing")
    expect(page.locator("#touch")).to_be_visible()
    session=ctx.new_cdp_session(page)
    for action,label in [("left","Muévete a la izquierda"),("right","Muévete a la derecha"),("fire","Dispara manualmente"),("jump","Salta")]:
        assert page.locator('[data-action="'+action+'"]').count()==1
        box=page.locator('[data-action="'+action+'"]').bounding_box()
        point={"x":box["x"]+box["width"]/2,"y":box["y"]+box["height"]/2}
        session.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[point]})
        page.wait_for_timeout(650)
        session.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        expect(page.locator("#trainingHud")).to_contain_text("✓ "+label)
    page.screenshot(path=str(OUT/"mobile-landscape.png"))
    page.locator("#pause").tap()
    state(page,"paused")
    page.locator("#start").tap()
    state(page,"playing")
    page.locator("#pause").tap()
    state(page,"paused")
    page.locator("#exit").tap()
    state(page,"menu")
    page.set_viewport_size({"width":390,"height":844})
    expect(page.locator("#start")).to_be_visible()
    page.screenshot(path=str(OUT/"mobile-portrait.png"))
    assert not errors,errors
    ctx.close()
    # Direct file mode has no server or service worker dependency.
    ctx=browser.new_context(viewport={"width":1280,"height":900})
    page=ctx.new_page()
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto((ROOT/"JUGAR.html").as_uri())
    ready(page,"software")
    page.locator("#start").click()
    state(page,"playing")
    stop(page)
    page.goto((ROOT/"STUDIO.html").as_uri())
    expect(page.locator("#backend")).to_have_text("SOFTWARE")
    page.locator("#sound").uncheck()
    page.locator("#play").click()
    expect(page.locator("#stop")).to_be_enabled()
    page.locator("#stop").click()
    assert not errors,errors
    ctx.close()
    print("mobile emulation: touch actions, pause, portrait; file:// game and editor OK",flush=True)

try:
    with sync_playwright() as pw:
        software=pw.chromium.launch(args=["--disable-webgl","--disable-dev-shm-usage"])
        acceptance(software,"software","canvas2d")
        mobile_acceptance(software)
        software.close()
        webgl=pw.chromium.launch(args=["--enable-unsafe-swiftshader","--use-angle=swiftshader","--disable-dev-shm-usage"])
        acceptance(webgl,"webgl","webgl")
        webgl.close()
finally:
    server.shutdown()
    server.server_close()
