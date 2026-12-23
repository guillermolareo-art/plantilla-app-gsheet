/**
 * CONFIGURACIÓN — es el único archivo que hay que cambiar para hacer otra app.
 * Referencia completa: README.md, apartado «Configuración».
 */
const CONFIG = {
  titulo: '📦 Inventario',
  hoja: 'Datos',          // nombre de la pestaña
  filaCabecera: 1,        // fila con los nombres de las columnas
  color: '#14532d',       // color de la cabecera de la app

  // Una entrada por columna. «columna» es el texto exacto de la cabecera en la hoja.
  campos: [
    { id: 'zona',    columna: 'Zona',    tipo: 'lista', rol: 'grupo', opciones: ['Taller', 'Laboratorio', 'Almacén'] },
    { id: 'nombre',  columna: 'Artículo', tipo: 'texto', rol: 'nombre' },
    { id: 'uds',     columna: 'Unidades', tipo: 'numero' },
    { id: 'revisado', columna: 'Revisado', tipo: 'sino', icono: '✅' },
    { id: 'pedir',   columna: 'Pedir',   tipo: 'sino', icono: '🛒', color: '#b7860b' },
    { id: 'notas',   columna: 'Notas',   tipo: 'nota' }
  ],

  // Casillas de resumen de la cabecera (máximo 5). Con «suma» suma ese campo; sin él, cuenta filas.
  totales: [
    { etiqueta: 'Artículos' },
    { etiqueta: 'Unidades', suma: 'uds' },
    { etiqueta: 'Por revisar', si: { revisado: false } },
    { etiqueta: 'Por pedir', si: { pedir: true } }
  ],

  // Filtros rápidos (máximo 4, además de «Todos»). «si» exige que se cumplan todas las condiciones.
  filtros: [
    { icono: '🔍', etiqueta: 'Por revisar', si: { revisado: false } },
    { icono: '🛒', etiqueta: 'Por pedir', si: { pedir: true } }
  ]
};
