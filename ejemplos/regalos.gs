/** Ejemplo: lista de regalos. Copiar entero en Config.gs y cambiar los nombres. */
const CONFIG = {
  titulo: '🎄 Regalos',
  hoja: 'Regalos',
  filaCabecera: 1,
  color: '#14532d',
  campos: [
    { id: 'para',      columna: 'Para',      tipo: 'lista', rol: 'grupo', opciones: ['Persona A', 'Persona B', 'Persona C'] },
    { id: 'regalo',    columna: 'Regalo',    tipo: 'texto', rol: 'nombre' },
    { id: 'noel',      columna: 'Papá Noel', tipo: 'sino', icono: '🎅', etiqueta: 'Noel', color: '#c0392b', excluye: 'reyes' },
    { id: 'reyes',     columna: 'Reyes',     tipo: 'sino', icono: '👑', color: '#b7860b', excluye: 'noel' },
    { id: 'pedido',    columna: 'Pedido',    tipo: 'sino', icono: '📦' },
    { id: 'comprado',  columna: 'Comprado',  tipo: 'sino', icono: '✅' },
    { id: 'envuelto',  columna: 'Envuelto',  tipo: 'sino', icono: '🎁' },
    { id: 'precio',    columna: 'Precio',    tipo: 'numero', unidad: '€' },
    { id: 'notas',     columna: 'Notas',     tipo: 'nota' }
  ],
  totales: [
    { etiqueta: 'Total', suma: 'precio' },
    { etiqueta: '🎅 Noel', suma: 'precio', si: { noel: true } },
    { etiqueta: '👑 Reyes', suma: 'precio', si: { reyes: true } },
    { etiqueta: 'Sin pedir', si: { pedido: false, comprado: false } },
    { etiqueta: 'Sin envolver', si: { comprado: true, envuelto: false } }
  ],
  filtros: [
    { icono: '🛒', etiqueta: 'Sin pedir', si: { pedido: false, comprado: false } },
    { icono: '❔', etiqueta: 'Sin asignar', si: { noel: false, reyes: false } },
    { icono: '🎁', etiqueta: 'Sin envolver', si: { comprado: true, envuelto: false } }
  ]
};
