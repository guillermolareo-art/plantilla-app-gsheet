"""Prueba la app real en Chrome con la hoja simulada. Requiere: pip install playwright (y Chrome)."""
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).parent))
from demo import RAIZ, construir

FUERA = """()=>{const W=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--w')),m=[];
document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden'||e.id==='probe')return;
if(r.right>W+1||(e.matches('button,.stat,h1')&&e.scrollWidth>e.clientWidth+1))m.push(e.className+': '+e.textContent.slice(0,25))});return m}"""
fallos = []


def ok(cond, texto):
    print("OK   " if cond else "FALLO", texto)
    if not cond:
        fallos.append(texto)


with sync_playwright() as p:
    nav = p.chromium.launch(channel="chrome")
    for cfg in [RAIZ / "apps-script/Config.gs", *sorted((RAIZ / "ejemplos").glob("*.gs"))]:
        f = Path(tempfile.mkdtemp()) / "demo.html"
        f.write_text(construir(cfg), encoding="utf-8")
        for ancho in (320, 375, 393, 430):
            ctx = nav.new_context(viewport={"width": ancho, "height": 800}, screen={"width": ancho, "height": 800}, is_mobile=True, has_touch=True)
            pg = ctx.new_page()
            errores = []
            pg.on("pageerror", lambda e: errores.append(str(e)))
            pg.goto(f.as_uri())
            pg.wait_for_selector(".card")
            mal = pg.evaluate(FUERA)
            pg.click(".card .name")
            pg.wait_for_timeout(300)
            mal += pg.evaluate(FUERA)
            ok(not mal and not errores, f"{cfg.stem} a {ancho} px {mal} {errores}")
            ctx.close()
    # Recorrido completo con la configuración por defecto
    f = Path(tempfile.mkdtemp()) / "demo.html"
    f.write_text(construir(), encoding="utf-8")
    pg = nav.new_page(viewport={"width": 390, "height": 800})
    pg.on("dialog", lambda d: d.accept("secreta") if d.type == "prompt" else d.accept())
    pg.goto(f.as_uri())
    pg.wait_for_selector(".card")
    hoja = lambda: pg.evaluate("api(PROPS.CLAVE||'','leer').filas")
    antes = len(hoja())
    pg.click("#add"); pg.click('[data-fg="Laboratorio"]'); pg.fill("#f_nombre", "=SUMA(A1)"); pg.fill("#f_uds", "1.234,5"); pg.click("#fSave")
    pg.wait_for_timeout(400)
    nueva = [x for x in hoja() if x["nombre"] == "=SUMA(A1)"]
    ok(len(hoja()) == antes + 1 and nueva and nueva[0]["uds"] == 1234.5, "crear: texto con «=» intacto y número con miles")
    ok(pg.evaluate("aHoja_(CONFIG.campos[1],'=SUMA(A1)')").startswith("'"), "un texto con «=» no se guarda como fórmula")
    fila = nueva[0]["fila"]
    pg.click(f'[data-fila="{fila}"][data-campo="pedir"]'); pg.wait_for_timeout(300)
    ok([x for x in hoja() if x["fila"] == fila][0]["pedir"] is True, "marcar una casilla")
    pg.click(f'.name[data-edit="{fila}"]'); pg.fill("#f_uds", "abc"); pg.click("#fSave"); pg.wait_for_timeout(300)
    ok([x for x in hoja() if x["fila"] == fila][0]["uds"] == 1234.5, "un número no válido no se guarda")
    pg.fill("#f_uds", "7"); pg.click("#fSave"); pg.wait_for_timeout(300)
    ok([x for x in hoja() if x["fila"] == fila][0]["uds"] == 7, "editar")
    pg.click(f'.name[data-edit="{fila}"]'); pg.wait_for_timeout(300); pg.click("#fDelete"); pg.wait_for_timeout(300)
    ok(len(hoja()) == antes, "borrar")
    err = pg.evaluate("(()=>{try{api('','borrar',{fila:2,nombre:'otro'});return ''}catch(e){return e.message}})()")
    ok("ha cambiado" in err and len(hoja()) == antes, "no toca una fila que ya no es la misma")
    pg.evaluate("PROPS.CLAVE='secreta'")
    err = pg.evaluate("(()=>{try{api('mala','leer');return ''}catch(e){return e.message}})()")
    ok(err == "CLAVE", "sin la clave correcta no se lee nada")
    pg.click("#refresh"); pg.wait_for_timeout(500)
    ok(pg.evaluate("clave") == "secreta" and pg.locator(".card").count() == antes, "la página pide la clave y entra")
    # Varios campos excluyentes entre sí
    f.write_text(construir(RAIZ / "ejemplos/regalos.gs"), encoding="utf-8")
    pg.goto(f.as_uri())
    pg.wait_for_selector(".card")
    for campo in ("comprado", "recibido", "envuelto"):
        pg.evaluate(f"(()=>{{const x=api('','leer').filas[0];api('','cambiar',{{fila:x.fila,nombre:x.regalo,campo:'{campo}',valor:true}})}})()")
    x = pg.evaluate("api('','leer').filas[0]")
    ok([x["comprado"], x["recibido"], x["envuelto"]] == [False, False, True], "excluye con varios campos: solo queda el último")
    nav.close()
print("RESULTADO:", "todo correcto" if not fallos else f"{len(fallos)} fallo/s")
sys.exit(bool(fallos))
