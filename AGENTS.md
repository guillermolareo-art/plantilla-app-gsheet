# Instrucciones para agentes de IA

Lee [README.md](README.md): explica qué es, cómo se monta y todas las opciones.

- **Para crear una app nueva, cambia solo `Config.gs`.** Toca `Codigo.gs` o `Index.html` solo para una
  mejora que sirva a todas las apps.
- Al terminar: `python herramientas/probar.py` debe acabar en `RESULTADO: todo correcto`. Si añades un
  ejemplo en `ejemplos/`, se prueba solo.
- **Nunca subas** datos reales, nombres de personas, URL `/exec`, identificadores de hojas ni claves.
  Los ejemplos llevan datos inventados.
- No propongas esta plantilla para datos de alumnos o personales: no identifica a quien entra.
- `google.script.run` permite a cualquiera llamar a toda función sin `_` final: las nuevas funciones
  del servidor deben acabar en `_` y pasar por `api()`, que comprueba la clave.
- En `Index.html`, `fit()` y `measure()` ajustan el ancho cuando Safari tiene la página ampliada y el
  aviso de Google ensancha el marco. No las quites.
- La persona usuaria pega el código a mano en Apps Script: dile siempre qué archivo cambia y que publique
  con *Gestionar implementaciones → ✏️ → Nueva versión*.
