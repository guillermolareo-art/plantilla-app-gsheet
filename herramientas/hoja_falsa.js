/* Imita lo justo de Google Sheets y Apps Script para ejecutar el código real sin Google. */
const HOJAS = {};
class Rango {
  constructor(h, f, c, nf, nc) { Object.assign(this, { h, f, c, nf: nf || 1, nc: nc || 1 }); }
  getValues() { return Array.from({ length: this.nf }, (_, i) => Array.from({ length: this.nc }, (_, j) => { const v = (this.h.d[this.f + i - 1] || [])[this.c + j - 1]; return v === undefined ? '' : v; })); }
  getValue() { return this.getValues()[0][0]; }
  setValues(v) { v.forEach((r, i) => r.forEach((x, j) => { const y = this.f + i - 1; while (this.h.d.length <= y) this.h.d.push([]); this.h.d[y][this.c + j - 1] = typeof x === 'string' && x[0] === "'" ? x.slice(1) : x; })); return this; }
  setValue(v) { return this.setValues([[v]]); }
  insertCheckboxes() { return this.setValues(Array.from({ length: this.nf }, () => [false])); }
  setFontWeight() { return this; } setDataValidation() { return this; } setNumberFormat() { return this; } copyTo() {}
}
class Hoja {
  constructor() { this.d = []; }
  getRange(f, c, nf, nc) { return new Rango(this, f, c, nf, nc); }
  getLastRow() { return this.d.length; }
  getLastColumn() { return Math.max(1, ...this.d.map(r => r.length)); }
  setFrozenRows() {}
  insertRowAfter(f) { this.d.splice(f, 0, []); }
  deleteRow(f) { this.d.splice(f - 1, 1); }
}
const SpreadsheetApp = {
  getActive: () => ({ getSheetByName: n => HOJAS[n] || null, insertSheet: n => (HOJAS[n] = new Hoja()) }),
  newDataValidation: () => ({ requireValueInList() { return this; }, build() {} }), flush() {}, CopyPasteType: {}
};
const PROPS = {};
const PropertiesService = { getScriptProperties: () => ({ getProperty: k => PROPS[k] || null }) };
const LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) };
const Session = { getScriptTimeZone: () => '' };
const Utilities = { formatDate: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
window.google = { script: { get run() {
  let ok, ko; const r = { withSuccessHandler(f) { ok = f; return r; }, withFailureHandler(f) { ko = f; return r; },
    api(...a) { setTimeout(() => { let v; try { v = JSON.parse(JSON.stringify(api(...JSON.parse(JSON.stringify(a))))); } catch (e) { return ko(e); } ok(v); }, 60); } };
  return r; } } };
