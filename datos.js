/* =========================================================
   Paquete de datos MIPER para la app (datos.json)
   - El supervisor lo genera desde el modo Supervisor y lo sube a GitHub.
   - Los teléfonos lo descargan solos y lo guardan para usarlo sin internet.
   ========================================================= */
(function (global) {
  'use strict';
  // Campos que se guardan de cada fila (en arreglo, para que pese menos)
  const CAMPOS = ['puesto', 'tarea', 'peligro', 'peligroEst', 'incidente', 'ingenieria', 'procedimiento', 'epp', 'nivel'];

  function adivinarArea(nombre) {
    const n = nombre.toLowerCase();
    if (/lubric/.test(n)) return 'Todas las áreas';
    if (/\blog\b|_log_|-log|log_/.test(n)) return 'LOG';
    if (/rema/.test(n)) return 'Remanufactura';
    if (/seco|cepill/.test(n)) return 'Seco y Cepillado';
    if (/aserr|ase\./.test(n)) return 'Aserradero';
    return 'Otra';
  }

  /** matrices: [{nombre, area, filas:[{...}]}] → objeto compacto */
  function compactar(matrices) {
    return {
      creado: new Date().toISOString(), campos: CAMPOS,
      matrices: matrices.map(m => ({ nombre: m.nombre, area: m.area, filas: m.filas.map(f => CAMPOS.map(k => f[k] || '')) }))
    };
  }
  function expandir(p) {
    return {
      creado: p.creado,
      matrices: p.matrices.map(m => ({ nombre: m.nombre, area: m.area, filas: m.filas.map(a => { const o = {}; p.campos.forEach((k, i) => o[k] = a[i]); return o; }) }))
    };
  }

  global.DATOS = { compactar, expandir, adivinarArea, CAMPOS };
})(typeof window !== 'undefined' ? window : globalThis);
