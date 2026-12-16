/* =========================================================
   Lector de MIPER (formato corporativo Arauco, hoja "Inventario")
   Lee el Excel en el propio equipo. No envía datos a ningún lado.
   ========================================================= */
(function (global) {
  'use strict';

  const limpiar = s => (s == null ? '' : String(s)).replace(/\s+/g, ' ').trim();
  const clave = s => limpiar(s).toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '');

  // Columnas que se buscan por el comienzo del encabezado
  const COLS = {
    cun: 'cun', area: 'area', proceso: 'proceso', puesto: 'puesto de trabajo',
    actividad: 'actividad', tarea: 'tarea', peligro: 'peligro',
    peligroEst: 'peligro estandar', incidente: 'incidente', dano: 'dano',
    condicion: 'condicion', ingenieria: 'controles de ingenieria',
    procedimiento: 'procedimiento', otros: 'otros', epp: 'epp',
    p: 'p', c: 'c', vep: 'vep', nivel: 'nivel de riesgo'
  };

  // Filas que no corresponden a un ATS de mantención
  const EXCLUIR = /acoso|violencia|sexis|incivic|salud mental|denuncia|privacidad/;

  function elegirHoja(wb) {
    const inv = wb.SheetNames.filter(n => clave(n).startsWith('inventario'));
    return inv.find(n => clave(n) === 'inventario final') || inv[0] || null;
  }

  function ubicarColumnas(fila) {
    const h = fila.map(clave);
    const idx = {};
    for (const [k, ref] of Object.entries(COLS)) {
      let i;
      if (k === 'peligro') i = h.findIndex(x => x === 'peligro');
      else if (k === 'p' || k === 'c') i = h.findIndex(x => x === ref);
      else i = h.findIndex(x => x.startsWith(ref));
      if (i >= 0) idx[k] = i;
    }
    return idx;
  }

  function nivelNorm(s) {
    const k = clave(s);
    if (k.includes('foco')) return 'Foco 1';
    if (k.includes('intol')) return 'Intolerable';
    if (k.includes('signif')) return 'Significativo';
    if (k.includes('toler')) return 'Tolerable';
    return limpiar(s);
  }

  /** Convierte un libro (SheetJS) en filas normalizadas */
  function leerLibro(XLSX, wb, nombreArchivo) {
    const hoja = elegirHoja(wb);
    if (!hoja) throw new Error('No se encontró la hoja "Inventario" en ' + nombreArchivo);
    const datos = XLSX.utils.sheet_to_json(wb.Sheets[hoja], { header: 1, defval: '', raw: false });
    let idx = null, filas = [];
    for (const fila of datos) {
      if (!idx) {
        const h = fila.map(clave);
        if (h.includes('tarea') && h.includes('peligro')) idx = ubicarColumnas(fila);
        continue;
      }
      const g = k => (idx[k] != null ? limpiar(fila[idx[k]]) : '');
      const r = {
        cun: g('cun'), area: g('area'), puesto: g('puesto'), actividad: g('actividad'),
        tarea: g('tarea'), peligro: g('peligro'), peligroEst: g('peligroEst'),
        incidente: g('incidente'), dano: g('dano'), condicion: g('condicion'),
        ingenieria: g('ingenieria'), procedimiento: g('procedimiento'),
        otros: g('otros'), epp: g('epp'), p: g('p'), c: g('c'), vep: g('vep'),
        nivel: nivelNorm(g('nivel')), fuente: nombreArchivo
      };
      if (!r.tarea && !r.incidente) continue;
      if (EXCLUIR.test(clave(r.peligroEst + ' ' + r.incidente + ' ' + r.peligro + ' ' + r.dano))) continue;
      filas.push(r);
    }
    if (!idx) throw new Error('No se encontraron los encabezados (Tarea / Peligro) en ' + nombreArchivo);
    return { hoja, filas };
  }

  /* ---------- Incidente / peligro → energías y controles críticos del PTS ---------- */
  // Energías: neu, hid, ele, ter, pot, cin
  // Controles 1.4: altura, electrico, confinado, residuos, moviles, izaje,
  //                excavaciones, drenajes, caliente, maquinas, caidaObj, emisiones
  const REGLAS = [
    [/contactos? electric/, { e: ['ele'], k: ['electrico'] }],
    [/energia electrica|bajo tension/, { e: ['ele'], k: ['electrico'] }],
    [/caidas? de altura|distinto nivel|trabajos en altura/, { e: ['pot'], k: ['altura'] }],
    [/caida de objetos|caida de elementos|carga izada/, { e: ['pot'], k: ['caidaObj'] }],
    [/carga izada|izaje/, { k: ['izaje'] }],
    [/atrapamiento|partes moviles/, { e: ['cin'], k: ['maquinas'] }],
    [/atropello|vehiculo|equipos moviles|colision|volcamiento|horquilla|maquinaria pesada/, { e: ['cin'], k: ['moviles'] }],
    [/termicos por calor|trabajos en caliente/, { e: ['ter'] }],
    [/trabajos en caliente/, { k: ['caliente'] }],
    [/presurizad|energia acumulada|explosion|liberacion descontrolada/, { e: [] }],
    [/oxigeno|atmosfera deficiente/, { k: ['confinado'] }],
    [/material particulado|polvo|ruido/, { k: ['emisiones'] }],
    [/proyeccion de fragmentos|herramientas manuales/, { k: ['maquinas'] }],
    [/sustancias|fluidos|derrame/, { k: ['drenajes', 'residuos'] }]
  ];

  function sugerencias(filas, textoTarea) {
    const e = new Set(), k = new Set();
    for (const r of filas) {
      const t = clave(r.incidente + ' ' + r.peligroEst + ' ' + r.peligro);
      for (const [re, s] of REGLAS) if (re.test(t)) { (s.e || []).forEach(x => e.add(x)); (s.k || []).forEach(x => k.add(x)); }
      if (/presurizad|energia acumulada|liberacion descontrolada/.test(t)) {
        const tt = clave(r.tarea + ' ' + r.peligro + ' ' + textoTarea);
        if (/hidraul|aceite|cilindro|flexible|acumulador/.test(tt)) e.add('hid');
        if (/neumat|aire/.test(tt)) e.add('neu');
      }
    }
    const tt = clave(textoTarea);
    if (/hidraul|cilindro|flexible|acumulador|central/.test(tt)) e.add('hid');
    if (/neumat/.test(tt)) e.add('neu');
    return { energias: [...e], controles: [...k] };
  }

  /** Extrae códigos de procedimientos citados (PO 051, MP-PO-01, MANE-004…) */
  function procedimientos(filas) {
    const cont = new Map();
    for (const r of filas) {
      for (const parte of r.procedimiento.split(/[\/\n;]/)) {
        const p = limpiar(parte);
        if (p.length < 5 || /^n\/?a$/i.test(p)) continue;
        cont.set(p, (cont.get(p) || 0) + 1);
      }
    }
    return [...cont.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }

  global.MIPER = { leerLibro, sugerencias, procedimientos, clave, limpiar, nivelNorm };
})(typeof window !== 'undefined' ? window : globalThis);
