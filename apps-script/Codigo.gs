/**
 * SERVIDOR — no hace falta tocarlo. Lee y escribe en la hoja según CONFIG (Config.gs).
 * Las funciones que acaban en «_» son privadas: la página solo puede llamar a api().
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(CONFIG.titulo)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/** Ejecutar una vez desde el editor: crea la pestaña si no existe y comprueba la configuración. */
function instalar() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(CONFIG.hoja);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.hoja);
    const fila = CONFIG.filaCabecera, filas = 300;
    sh.getRange(fila, 1, 1, CONFIG.campos.length)
      .setValues([CONFIG.campos.map(function (c) { return c.columna; })]).setFontWeight('bold');
    sh.setFrozenRows(fila);
    CONFIG.campos.forEach(function (c, i) {
      const r = sh.getRange(fila + 1, i + 1, filas, 1);
      if (c.tipo === 'sino') r.insertCheckboxes();
      if (c.tipo === 'lista') r.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(c.opciones, true).build());
      if (c.tipo === 'fecha') r.setNumberFormat('dd/mm/yyyy');
    });
  }
  columnas_(sh);
  console.log('Configuración correcta. Ya puedes publicar: Implementar > Nueva implementación > Aplicación web.');
}

/** Única puerta de entrada de la página. */
function api(clave, accion, datos) {
  const buena = PropertiesService.getScriptProperties().getProperty('CLAVE');
  if (buena && clave !== buena) throw new Error('CLAVE');
  datos = datos || {};
  if (accion === 'leer') return leer_();
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (accion === 'cambiar') cambiar_(datos);
    else if (accion === 'guardar') guardar_(datos);
    else if (accion === 'crear') crear_(datos);
    else if (accion === 'borrar') { const sh = hoja_(); comprobar_(sh, datos); sh.deleteRow(datos.fila); }
    else throw new Error('Acción no válida.');
    SpreadsheetApp.flush();
    return leer_();
  } finally { lock.releaseLock(); }
}

function hoja_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(CONFIG.hoja);
  if (!sh) throw new Error('No encuentro la pestaña «' + CONFIG.hoja + '». Ejecuta instalar().');
  return sh;
}
function campo_(rol) { return CONFIG.campos.filter(function (c) { return c.rol === rol; })[0]; }

/** Posición de cada campo, buscada por el nombre de la cabecera: el orden de columnas da igual. */
function columnas_(sh) {
  const cab = sh.getRange(CONFIG.filaCabecera, 1, 1, sh.getLastColumn()).getValues()[0].map(function (x) { return String(x).trim(); });
  const pos = {}, faltan = [];
  CONFIG.campos.forEach(function (c) {
    const i = cab.indexOf(c.columna);
    if (i < 0) faltan.push(c.columna); else pos[c.id] = i + 1;
  });
  if (faltan.length) throw new Error('Faltan columnas en la hoja: ' + faltan.join(', '));
  return pos;
}

function leer_() {
  const sh = hoja_(), pos = columnas_(sh), ini = CONFIG.filaCabecera + 1;
  const n = Math.max(0, sh.getLastRow() - ini + 1);
  const vals = n ? sh.getRange(ini, 1, n, sh.getLastColumn()).getValues() : [];
  const nombre = campo_('nombre').id, filas = [];
  vals.forEach(function (r, i) {
    if (String(r[pos[nombre] - 1]).trim() === '') return;
    const o = { fila: ini + i };
    CONFIG.campos.forEach(function (c) { o[c.id] = aPagina_(c, r[pos[c.id] - 1]); });
    filas.push(o);
  });
  return { config: CONFIG, filas: filas };
}

function aPagina_(c, v) {
  if (c.tipo === 'sino') return v === true;
  if (c.tipo === 'numero') { const n = numero_(v); return n === '' ? '' : n; }
  if (c.tipo === 'fecha') return v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : '';
  return String(v === null || v === undefined ? '' : v);
}
function numero_(v) {
  if (v === '' || v === null || v === undefined) return '';
  if (typeof v === 'number') return v;
  let s = String(v).replace(/[^\d.,-]/g, '');
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  if (s === '' || isNaN(Number(s))) throw new Error('«' + v + '» no es un número.');
  return Number(s);
}
function aHoja_(c, v) {
  if (c.tipo === 'sino') return v === true;
  if (c.tipo === 'numero') return numero_(v);
  if (c.tipo === 'fecha') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? new Date(+m[1], m[2] - 1, +m[3]) : '';
  }
  const s = String(v === null || v === undefined ? '' : v).trim();
  if (c.rol === 'nombre' && !s) throw new Error('Falta: ' + c.columna);
  if (c.tipo === 'lista' && s && c.opciones.indexOf(s) < 0) throw new Error('«' + s + '» no está en la lista de ' + c.columna + '.');
  if (c.rol === 'grupo' && !s) throw new Error('Falta: ' + c.columna);
  return /^[=+]/.test(s) ? "'" + s : s;   // un texto nunca se guarda como fórmula
}

/** La fila debe seguir siendo la misma que veía la página, por si alguien ha movido la hoja. */
function comprobar_(sh, d) {
  const pos = columnas_(sh);
  if (!(d.fila > CONFIG.filaCabecera) || String(sh.getRange(d.fila, pos[campo_('nombre').id]).getValue()) !== d.nombre)
    throw new Error('La lista ha cambiado. Ya está actualizada: vuelve a intentarlo.');
  return pos;
}
function cambiar_(d) {
  const sh = hoja_(), pos = comprobar_(sh, d);
  const c = CONFIG.campos.filter(function (x) { return x.id === d.campo && x.tipo === 'sino'; })[0];
  if (!c) throw new Error('Campo no válido.');
  sh.getRange(d.fila, pos[c.id]).setValue(d.valor === true);
  if (d.valor === true) [].concat(c.excluye || []).forEach(function (x) { sh.getRange(d.fila, pos[x]).setValue(false); });
}
function escribir_(sh, pos, fila, valores) {
  // Se convierten todos antes de escribir: si uno no es válido, no se guarda nada a medias.
  const listo = CONFIG.campos.map(function (c) { return [pos[c.id], aHoja_(c, valores[c.id])]; });
  listo.forEach(function (x) { sh.getRange(fila, x[0]).setValue(x[1]); });
}
function guardar_(d) { const sh = hoja_(); escribir_(sh, comprobar_(sh, d), d.fila, d.valores); }

/** Añade la fila debajo de la última de su grupo; si el grupo está vacío, tras la última con datos. */
function crear_(d) {
  const sh = hoja_(), pos = columnas_(sh), ini = CONFIG.filaCabecera + 1;
  CONFIG.campos.forEach(function (c) { aHoja_(c, d.valores[c.id]); });
  const g = campo_('grupo'), filas = leer_().filas;
  let ultima = ini - 1, delGrupo = 0;
  filas.forEach(function (f) { ultima = f.fila; if (g && f[g.id] === d.valores[g.id]) delGrupo = f.fila; });
  let fila = ultima + 1;
  if (delGrupo) {
    sh.insertRowAfter(delGrupo);
    fila = delGrupo + 1;
    const ancho = sh.getLastColumn(), desde = sh.getRange(delGrupo, 1, 1, ancho), hasta = sh.getRange(fila, 1, 1, ancho);
    desde.copyTo(hasta, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
    desde.copyTo(hasta, SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION, false);
  }
  escribir_(sh, pos, fila, d.valores);
}
