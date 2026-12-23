# Plantilla: app móvil sobre una hoja de Google

Una hoja de Google hace de base de datos, Apps Script de servidor y una página web de app para el
móvil. Sin servidor propio, sin coste y sin instalar nada. **Para hacer otra app solo se cambia
`Config.gs`**: la página se dibuja sola a partir de esa configuración.

| Archivo | Qué es | ¿Se toca? |
|---|---|---|
| `apps-script/Config.gs` | Título, columnas, totales y filtros | **Sí, es el único** |
| `apps-script/Codigo.gs` | Servidor: lee y escribe en la hoja | No |
| `apps-script/Index.html` | La app | No |
| `ejemplos/` | Configuraciones listas: préstamo de material y regalos | Copiar en `Config.gs` |
| `herramientas/demo.py` | Crea `demo.html` para ver la app sin Google | — |
| `herramientas/probar.py` | Pruebas automáticas | — |

## Montar una app (unos 10 minutos)

1. Crea una hoja de Google en la cuenta que vaya a publicar la app y entra en *Extensiones → Apps Script*.
2. Crea tres archivos y pega el contenido de `apps-script/`: `Config` y `Codigo` (tipo *Secuencia de
   comandos*) e `Index` (tipo *HTML*). Borra el código de ejemplo que trae el proyecto.
3. Cambia `Config` (o pega uno de `ejemplos/`).
4. Elige la función **`instalar`**, pulsa **Ejecutar** y acepta los permisos. Crea la pestaña con sus
   columnas, casillas y listas. Si la pestaña ya existe, no la modifica: solo comprueba que estén las columnas.
5. *Implementar → Nueva implementación → Aplicación web*. «Ejecutar como»: **Yo**. «Acceso»: según la
   tabla de abajo. Copia la URL que termina en `/exec`.
6. En el móvil: abre la URL y *Añadir a pantalla de inicio*.

**Para actualizar el código:** guarda y ve a *Implementar → Gestionar implementaciones → ✏️ → Nueva
versión*. Con «Nueva implementación» cambiaría la URL.

## Quién puede entrar

| Datos | Acceso | Clave |
|---|---|---|
| Nada delicado, en familia o entre amigos | Cualquier usuario | Opcional |
| Uso interno sin datos personales | Cualquier usuario | Recomendada |
| **Datos de alumnos o personales** | **No usar esta plantilla tal cual** | No basta |

Con «Cualquier usuario», quien tenga la URL puede ver y cambiar todo. Para pedir una **clave
compartida**: *Configuración del proyecto → Propiedades de la secuencia de comandos*, propiedad `CLAVE`.
No se escribe en el código, así no acaba en el repositorio. Frena a curiosos, pero no identifica a
nadie ni sustituye a un inicio de sesión.

## Configuración

`campos`: una entrada por columna. El orden de las columnas en la hoja da igual; se buscan por nombre.

| Clave | Qué hace |
|---|---|
| `id` | Nombre interno, sin espacios ni acentos. No usar `fila` |
| `columna` | Texto exacto de la cabecera en la hoja |
| `tipo` | `texto`, `nota` (texto largo), `numero`, `fecha`, `sino` (casilla) o `lista` (con `opciones`) |
| `rol` | `nombre`: título de la tarjeta, **obligatorio en uno**. `grupo`: agrupa y filtra, en una `lista` |
| `icono`, `color`, `etiqueta` | Aspecto de los botones `sino`. Con `color`, al marcarlo se tiñe el borde de la tarjeta |
| `excluye` | En `sino`: al marcarlo se desmarca ese otro campo, o varios: `['comprado', 'recibido']` |
| `unidad` | En `numero`: por ejemplo `€` |

`totales` (máximo 5) y `filtros` (máximo 4) admiten `si`, con las condiciones que deben cumplirse
todas: `si: { comprado: false, recibido: false }`. Un total con `suma: 'precio'` suma; sin `suma`, cuenta.

Caben bien hasta 5 campos `sino` por tarjeta.

## Límites conocidos

- Cada cambio tarda alrededor de un segundo o algo más. Pensada para pocas personas y unos cientos de filas.
- Los cambios de otros aparecen al pulsar ↻ o al cabo de un minuto.
- Google muestra un aviso azul en las apps publicadas desde cuentas personales. No se puede quitar por código.
- Una cuenta de universidad o empresa puede no permitir el acceso a «Cualquier usuario».

## Probar sin Google

```
python herramientas/demo.py                                # crea demo.html con Config.gs
python herramientas/demo.py ejemplos/prestamo-material.gs  # o con un ejemplo
python herramientas/probar.py                              # requiere: pip install playwright, y Chrome
```

La demo ejecuta el código real contra una hoja simulada (`herramientas/hoja_falsa.js`). No sustituye a
probar la app publicada en un móvil.
