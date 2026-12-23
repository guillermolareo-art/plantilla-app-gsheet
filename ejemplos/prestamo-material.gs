/** Ejemplo: préstamo de material. Copiar entero en Config.gs. */
const CONFIG = {
  titulo: '🔧 Préstamo de material',
  hoja: 'Préstamos',
  filaCabecera: 1,
  color: '#1e3a5f',
  campos: [
    { id: 'tipo',     columna: 'Tipo',     tipo: 'lista', rol: 'grupo', opciones: ['Metrología', 'Herramienta', 'Electrónica'] },
    { id: 'nombre',   columna: 'Material', tipo: 'texto', rol: 'nombre' },
    { id: 'quien',    columna: 'Prestado a', tipo: 'texto' },
    { id: 'desde',    columna: 'Desde',    tipo: 'fecha' },
    { id: 'prestado', columna: 'Prestado', tipo: 'sino', icono: '📤', color: '#b7860b', excluye: 'devuelto' },
    { id: 'devuelto', columna: 'Devuelto', tipo: 'sino', icono: '✅', excluye: 'prestado' },
    { id: 'notas',    columna: 'Notas',    tipo: 'nota' }
  ],
  totales: [
    { etiqueta: 'Total' },
    { etiqueta: 'Prestados', si: { prestado: true } },
    { etiqueta: 'Devueltos', si: { devuelto: true } }
  ],
  filtros: [
    { icono: '📤', etiqueta: 'Prestados', si: { prestado: true } },
    { icono: '✅', etiqueta: 'Devueltos', si: { devuelto: true } }
  ]
};
