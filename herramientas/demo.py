"""Crea demo.html: la app real funcionando sin Google, con una hoja simulada en memoria.

Uso:  python herramientas/demo.py [ruta_de_config]     (por defecto, apps-script/Config.gs)
"""
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DATOS = """
instalar();
(() => { const g = CONFIG.campos.find(c => c.rol === 'grupo');
  for (let i = 0; i < 7; i++) { const v = {};
    CONFIG.campos.forEach((c, k) => v[c.id] = c.tipo === 'sino' ? (i + k) % 3 === 0 : c.tipo === 'numero' ? (i + 1) * 12.5 : c.tipo === 'fecha' ? '2026-01-1' + i
      : c.tipo === 'lista' ? c.opciones[i % c.opciones.length] : c.rol === 'nombre' ? 'Elemento de ejemplo ' + (i + 1) : i % 2 ? 'Texto de ejemplo' : '');
    CONFIG.campos.forEach(c => { if (v[c.id] === true) [].concat(c.excluye || []).forEach(x => v[x] = false); });
    api('', 'crear', { valores: v }); } })();
"""


def construir(config=None):
    leer = lambda p: Path(p).read_text(encoding="utf-8")
    servidor = "\n".join([leer(RAIZ / "herramientas/hoja_falsa.js"), leer(config or RAIZ / "apps-script/Config.gs"),
                          leer(RAIZ / "apps-script/Codigo.gs"), DATOS])
    pagina = leer(RAIZ / "apps-script/Index.html")
    return pagina.replace("<script>", "<script>\n" + servidor + "\n</script>\n<script>", 1)


if __name__ == "__main__":
    salida = RAIZ / "demo.html"
    salida.write_text(construir(sys.argv[1] if len(sys.argv) > 1 else None), encoding="utf-8")
    print("Creado", salida)
