/* =========================================================
   BIBLIOTECA DE PASOS – Guía ATS Mantención LOG
   ---------------------------------------------------------
   Este archivo es el "conocimiento" de la app. Se puede editar
   sin tocar el resto: agregar actividades, cambiar textos, etc.

   Cada paso:
     t   = Secuencia del trabajo (qué se hace)
     p   = Peligro (qué podría causar un accidente o evento ambiental)
     c   = Medidas de control (qué debo hacer para evitarlo)
     inc = palabras para buscar el riesgo en la MIPER (incidente estándar)
     ob  = true → paso obligatorio (si se elimina, la app pide el motivo)
     tag = etiqueta usada por la validación (ej. 'bloqueo-ele')

   BORRADOR PARA REVISIÓN DE PREVENCIÓN DE RIESGOS.
   ========================================================= */
(function (global) {
  'use strict';

  const REF = {
    bloqueo: 'PO 051 Aislamiento y Bloqueo',
    altura: 'MP-PO-01 Trabajo en Altura',
    caliente: 'MP-PO-46 Trabajo en Caliente',
    pts: 'MP-PO-040 PTS y ATS',
    motores: 'MP-PO-CHOR-MANE-014 Cambio de Motores y Motorreductores',
    tablero: 'MANE-004 Intervención en Tablero Eléctrico',
    medicion: 'MANE-001 Medición de Variables Eléctricas',
    neumatico: 'MP-PO-CHOR-MAN-019 Pruebas y ajustes de sistemas neumáticos',
    esmeril: 'MP-IO-CHOR-001 Uso de esmeril de pedestal y angular',
    rc1: 'Regla Clave N°1 Sube Seguro', rc2: 'Regla Clave N°2 Ubícate Seguro',
    rc4: 'Regla Clave N°4 Interviene Seguro', rc5: 'Regla Clave N°5 Opera Seguro'
  };

  const ENERGIAS = [
    { id: 'neu', n: 'Neumática' }, { id: 'hid', n: 'Hidráulica' },
    { id: 'ele', n: 'Eléctrica' }, { id: 'ter', n: 'Térmica' },
    { id: 'pot', n: 'Potencial' }, { id: 'cin', n: 'Cinética' }
  ];

  const CONTROLES = [
    { id: 'altura', n: 'Trabajo en Altura' },
    { id: 'electrico', n: 'Trabajo Eléctrico' },
    { id: 'confinado', n: 'Trabajo en Espacio Confinado' },
    { id: 'residuos', n: 'Generación de Residuos' },
    { id: 'moviles', n: 'Equipos Móviles e Interacción con Personas' },
    { id: 'izaje', n: 'Maniobras de izaje' },
    { id: 'excavaciones', n: 'Excavaciones' },
    { id: 'drenajes', n: 'Drenajes / Lavados' },
    { id: 'caliente', n: 'Trabajo en Caliente' },
    { id: 'maquinas', n: 'Máquinas, equipos y herramientas motrices' },
    { id: 'caidaObj', n: 'Caída de objetos' },
    { id: 'emisiones', n: 'Emisiones (ruido, material particulado)' }
  ];

  /* ---------------- PASOS DE INICIO (siempre) ---------------- */
  const INICIO = [
    { t: 'Coordinar el trabajo con el dueño del área / operador y revisar la OT, el procedimiento y este PTS con todo el equipo',
      p: 'Falta de coordinación: equipo puesto en marcha por terceros, interferencia con otras tareas',
      c: 'Charla previa con todos los ejecutantes; confirmar con operación el equipo exacto (ubicación técnica TS03-015…); registrar autorización en Etapa 2 del PTS. ' + REF.pts,
      inc: 'atrapamiento|choque', ob: true, tag: 'coordinacion' },
    { t: 'Inspeccionar herramientas, equipos de medición y EPP antes de usarlos',
      p: 'Herramientas o EPP en mal estado (aislación dañada, mangos sueltos, inspección vencida)',
      c: 'Revisión visual y cinta de color del mes vigente; retirar y rotular lo defectuoso; EPP específico de la tarea completo',
      inc: 'cortes|choque contra', ob: true, tag: 'inspeccion' },
    { t: 'Delimitar y señalizar el área de trabajo',
      p: 'Ingreso de personas ajenas a la zona de trabajo; tránsito de equipos cerca',
      c: 'Cadena, conos o cinta de peligro y letrero "Personal trabajando"; mantener vías de evacuación despejadas. ' + REF.rc2,
      inc: 'choque contra|atropello', tag: 'delimitar' }
  ];

  /* ---------------- MÓDULOS DE PREPARACIÓN (según 1.4) ---------------- */
  const PREPARACION = {
    moviles: [
      { t: 'Segregar el área respecto al tránsito de cargadores frontales, grúas horquilla y camiones',
        p: 'Interacción de personas con equipos móviles (atropello / golpe por vehículo)',
        c: 'Coordinar por radio con operadores de equipos móviles; barreras físicas; chaleco reflectante; contacto visual antes de cruzar; nunca ubicarse en punto ciego. ' + REF.rc2,
        inc: 'atropello', ob: true, tag: 'moviles' }],
    altura: [
      { t: 'Inspeccionar arnés, cola de seguridad y punto de anclaje; verificar escala, andamio o plataforma',
        p: 'Caída desde distinto nivel por trabajo en altura (más de 1,8 m)',
        c: 'Arnés de cuerpo completo y doble cola con absorbedor, anclado sobre la cabeza a punto certificado; andamio con tarjeta verde; escala amarrada y 3 puntos de apoyo; trabajador con examen de altura física vigente. ' + REF.altura + ' / ' + REF.rc1,
        inc: 'caidas de altura|distinto nivel', ob: true, tag: 'altura' },
      { t: 'Asegurar herramientas y materiales que se usarán en altura',
        p: 'Caída de herramientas o materiales sobre personas en el nivel inferior',
        c: 'Herramientas con cordón / portaherramientas; bolso para materiales; área bajo el trabajo delimitada y sin personas',
        inc: 'caida de objetos', ob: true, tag: 'caidaObj' }],
    caliente: [
      { t: 'Preparar el área para trabajo en caliente: retirar aserrín, corteza, aceite y combustibles en un radio de 10 m',
        p: 'Chispas o escoria sobre material combustible (incendio)',
        c: 'Limpieza del radio de trabajo; cubrir lo que no se pueda retirar con manta ignífuga; extintor PQS cargado a mano; vigía de fuego designado; permiso de trabajo en caliente. ' + REF.caliente,
        inc: 'termicos por calor|caliente', ob: true, tag: 'caliente' }],
    caidaObj: [
      { t: 'Asegurar piezas, herramientas y materiales que puedan caer (desde niveles superiores, pasarelas o el propio equipo)',
        p: 'Caída de objetos sobre personas',
        c: 'Herramientas con cordón cuando se trabaje sobre pasarelas o el equipo; piezas apoyadas o amarradas; zona inferior delimitada y sin personas; casco con barbiquejo',
        inc: 'caida de objetos', ob: true, tag: 'caidaObj' }],
    izaje: [
      { t: 'Verificar peso de la carga, equipo de izaje y accesorios (eslingas, grilletes, tecle)',
        p: 'Pérdida de control o caída de carga izada',
        c: 'Peso conocido (placa / catálogo) y menor a la capacidad del equipo; accesorios con código de color vigente y sin daños; tecle certificado; un solo rigger da las señales; nadie bajo la carga suspendida',
        inc: 'caida de objetos|izaje', ob: true, tag: 'izaje' }],
    confinado: [
      { t: 'Medir atmósfera y habilitar el ingreso al espacio confinado',
        p: 'Atmósfera deficiente de oxígeno o con gases tóxicos / inflamables',
        c: 'Medición con detector multigas calibrado (O₂ 19,5–23,5 %) antes y durante el trabajo; ventilación forzada; vigía permanente en la entrada; permiso de espacio confinado; plan de rescate',
        inc: 'oxigeno|toxicas', ob: true, tag: 'confinado' }],
    excavaciones: [
      { t: 'Verificar interferencias subterráneas y estabilizar la excavación',
        p: 'Contacto con cables o ductos enterrados; derrumbe de paredes',
        c: 'Revisar planos y detectar cables antes de excavar; entibación o talud según profundidad; material a más de 60 cm del borde; barrera perimetral',
        inc: 'electricos|caida', ob: true, tag: 'excavacion' }]
  };

  /* ---------------- AISLAMIENTO DE ENERGÍAS (según 4) ---------------- */
  const AISLAMIENTO = {
    ele: [
      { t: 'Aislar el equipo: abrir interruptor / seccionador en sala eléctrica o CCM e instalar candado personal y tarjeta de cada ejecutante',
        p: 'Pérdida de control de la energía eléctrica (energización accidental)',
        c: 'Cada ejecutante con su candado y tarjeta; verificar que el equipo bloqueado es el correcto (identificación en celda); llave en poder de cada uno. ' + REF.bloqueo,
        inc: 'contactos electricos', ob: true, tag: 'bloqueo-ele' },
      { t: 'Verificar ausencia de tensión en el punto de trabajo (fuerza y control) y descargar energía residual',
        p: 'Tensión presente por retorno, otra fuente, circuito de control externo o condensadores (VDF)',
        c: 'Probar el detector en fuente conocida antes y después (prueba-verifica-prueba); medir entre fases y fase-tierra; esperar tiempo de descarga del VDF indicado en placa; intentar partir el equipo desde el mando local (prueba de arranque)',
        inc: 'contactos electricos', ob: true, tag: 'verifica-ele' }],
    hid: [
      { t: 'Detener y bloquear la central hidráulica; liberar la presión del circuito y de los acumuladores',
        p: 'Energía hidráulica acumulada (proyección de aceite a presión, inyección en la piel, movimiento de cilindros)',
        c: 'Bloqueo de la bomba con candado y tarjeta; descargar acumuladores; verificar 0 bar en manómetro; apoyar o calzar mecánicamente los cilindros con carga. ' + REF.bloqueo,
        inc: 'proyeccion|atrapamiento', ob: true, tag: 'bloqueo-hid' }],
    neu: [
      { t: 'Cerrar y bloquear la válvula de alimentación de aire y purgar la presión del sistema',
        p: 'Aire comprimido acumulado (movimiento inesperado de actuadores, latigazo de mangueras)',
        c: 'Válvula de corte con candado y tarjeta; purgar y verificar manómetro en 0; amarrar mangueras con cadena de seguridad (whip check). ' + REF.bloqueo + ' / ' + REF.neumatico,
        inc: 'proyeccion|atrapamiento', ob: true, tag: 'bloqueo-neu' }],
    cin: [
      { t: 'Verificar detención total de partes móviles (volantes, rodillos, cadenas) y bloquearlas mecánicamente',
        p: 'Partes móviles por inercia o arrastre (atrapamiento de manos y extremidades)',
        c: 'Esperar detención completa; bloqueo mecánico (pasador, calza) cuando el equipo pueda girar por gravedad o tensión de cadena/correa; nunca introducir las manos en puntos de atrapamiento. ' + REF.rc4,
        inc: 'atrapamiento', ob: true, tag: 'bloqueo-cin' }],
    pot: [
      { t: 'Asegurar elementos que puedan caer o desplazarse por gravedad (contrapesos, compuertas, troncos sobre la línea)',
        p: 'Energía potencial: caída de elementos suspendidos o material de la línea',
        c: 'Bajar elementos a su posición de reposo o calzarlos; retirar troncos y piezas sobre transportadores en la zona de trabajo; nunca ubicarse bajo elementos suspendidos',
        inc: 'caida de objetos|proyeccion', ob: true, tag: 'bloqueo-pot' }],
    ter: [
      { t: 'Esperar el enfriamiento de superficies calientes (motores, reductores, líneas de vapor) y verificar temperatura',
        p: 'Superficies o fluidos a alta temperatura (quemaduras)',
        c: 'Medir con pirómetro / cámara térmica antes de tocar; guantes de cuero o térmicos; señalizar superficies calientes',
        inc: 'termicos por calor', tag: 'termica' }]
  };

  /* ---------------- ACTIVIDADES (pasos propios de la tarea) ---------------- */
  // m = expresión para reconocer la tarea de la MIPER
  // energias / controles = sugerencias propias de la actividad
  // energizado = true → la tarea se hace con tensión (no se aplica bloqueo eléctrico)
  const ACTIVIDADES = [
    {
      id: 'motor', n: 'Cambio de motor eléctrico o motorreductor',
      m: /motor/i, energias: ['ele', 'cin', 'pot'], controles: ['electrico', 'izaje', 'caidaObj', 'maquinas'],
      pasos: [
        { t: 'Marcar las fases y desconectar los cables en la caja de conexiones del motor; aislar las puntas',
          p: 'Contacto eléctrico si el bloqueo falla; error de conexión al reinstalar',
          c: 'Trabajar solo con el bloqueo verificado; marcar U-V-W con cinta o anillos; aislar cada punta con cinta y amarrar el cable fuera de la zona de izaje',
          inc: 'contactos electricos' },
        { t: 'Retirar protecciones y soltar el acoplamiento, correas o cadena de transmisión',
          p: 'Atrapamiento y golpes en manos con piezas de transmisión; cortes con cantos vivos',
          c: 'Guantes antigolpe y anticorte; herramienta adecuada (no improvisar palancas); dejar las protecciones en un lugar fijo fuera del tránsito',
          inc: 'atrapamiento|cortes|choque contra' },
        { t: 'Instalar los elementos de izaje en los cáncamos del motor y tomar la carga con el tecle o grúa',
          p: 'Pérdida de control de la carga; cáncamo dañado; sobreesfuerzo al mover el motor a mano',
          c: 'Verificar peso en la placa; cáncamo apretado y en buen estado; motores sobre 25 kg siempre con equipo de izaje; tomar la carga antes de soltar pernos',
          inc: 'caida de objetos|choque contra' },
        { t: 'Soltar los pernos de anclaje y retirar el motor',
          p: 'Caída o balanceo del motor; atrapamiento de manos entre motor y base',
          c: 'Manos fuera de la línea de carga; guiar con cuerda (viento) y no con las manos; nadie bajo la carga. ' + REF.motores,
          inc: 'caida de objetos|atrapamiento' },
        { t: 'Trasladar el motor retirado y el motor nuevo hasta el punto de trabajo',
          p: 'Golpes, caída de la carga y atropello durante el traslado en planta',
          c: 'Carro o grúa horquilla con operador autorizado; carga amarrada; ruta despejada y coordinada con operación',
          inc: 'atropello|choque contra' },
        { t: 'Posicionar el motor nuevo, apretar pernos de anclaje y alinear el acoplamiento',
          p: 'Atrapamiento de dedos al posicionar; golpes con herramientas',
          c: 'Usar barras guía o pernos guía, nunca los dedos para alinear agujeros; torque según manual; alineación con reloj comparador o láser',
          inc: 'atrapamiento|choque contra' },
        { t: 'Medir aislación del motor y conectar los cables según la marca de fases',
          p: 'Tensión de prueba del megóhmetro (descarga); conexión incorrecta',
          c: 'Megóhmetro solo con motor desconectado; descargar el bobinado a tierra después de medir; reapretar terminales y cerrar la caja de conexiones con su empaquetadura. ' + REF.medicion,
          inc: 'contactos electricos' },
        { t: 'Comprobar el sentido de giro con el motor desacoplado',
          p: 'Partes en movimiento sin protección durante la prueba; giro inverso que daña el equipo',
          c: 'Retirar solo el bloqueo necesario y avisar a todos; personas fuera de la zona del eje; arranque breve; volver a bloquear antes de acoplar',
          inc: 'atrapamiento|contactos electricos', ob: true }
      ]
    },
    {
      id: 'tablero', n: 'Cambio de componente en tablero / CCM (contactor, guardamotor, relé, fuente)',
      m: /tablero|ccm|sala.*electric|elementos electric|contactor|plc|interruptor/i,
      energias: ['ele'], controles: ['electrico'],
      pasos: [
        { t: 'Identificar en el plano el circuito, la celda y todas las fuentes de alimentación (fuerza, control, respaldo UPS)',
          p: 'Circuitos de control alimentados desde otro tablero; tensión de retorno',
          c: 'Revisar planos eléctricos actualizados; consultar con el supervisor si hay dudas; listar todas las fuentes a bloquear. ' + REF.tablero,
          inc: 'contactos electricos' },
        { t: 'Abrir la puerta del tablero y verificar ausencia de tensión en bornes de entrada, salida y control',
          p: 'Partes energizadas cercanas (barras, bornes de otras partidas); arco eléctrico',
          c: 'Ropa ignífuga y protector facial según categoría de arco; guantes dieléctricos clase 0; cubrir con mantas aislantes las partes vecinas que sigan energizadas; trabajar a una mano',
          inc: 'contactos electricos', ob: true },
        { t: 'Fotografiar o marcar el cableado y desconectar el componente dañado',
          p: 'Conexión equivocada al reinstalar; cortes con bordes de canaletas',
          c: 'Foto del cableado y marcas en cada conductor; herramienta aislada 1000 V; guantes',
          inc: 'cortes|contactos electricos' },
        { t: 'Instalar el componente nuevo y apretar las conexiones',
          p: 'Falso contacto que genera calentamiento o arco al energizar',
          c: 'Repuesto de la misma especificación; torque según fabricante; ajustar el térmico/guardamotor a la corriente de placa del motor',
          inc: 'contactos electricos' },
        { t: 'Reinstalar cubiertas, barreras y cerrar el tablero',
          p: 'Partes vivas expuestas al energizar',
          c: 'Verificar que no queden herramientas ni restos dentro; todas las cubiertas y tornillos puestos; puerta cerrada con su chapa',
          inc: 'contactos electricos' },
        { t: 'Prueba funcional del circuito con el dueño del área',
          p: 'Partida inesperada del equipo comandado',
          c: 'Avisar a operación y a todo el personal; zona del equipo despejada; prueba en modo local',
          inc: 'atrapamiento' }
      ]
    },
    {
      id: 'sensor', n: 'Revisión, ajuste o cambio de sensor / fotocélula / encoder en línea',
      m: /sensor|fotoc|encoder|señal|senal|scanner|vigilancia|medicion de velocidad|antichispa/i,
      energias: ['ele', 'cin', 'pot'], controles: ['electrico', 'maquinas', 'caidaObj'],
      pasos: [
        { t: 'Acceder al sensor en la línea (transportador, mesa, sierra) por un punto seguro',
          p: 'Superficies irregulares, aserrín y corteza en el piso; pasarelas sin baranda; troncos en la línea',
          c: 'Usar pasarelas y escalas fijas; no caminar sobre transportadores; retirar material de la línea antes de ingresar. ' + REF.rc2,
          inc: 'caidas al mismo nivel|distinto nivel|caida de objetos' },
        { t: 'Revisar el estado del sensor, conector y cable',
          p: 'Cortes con soportes y cantos vivos; golpes contra estructuras',
          c: 'Guantes anticorte; casco con barbiquejo; linterna si hay poca luz',
          inc: 'cortes|choque contra' },
        { t: 'Desconectar y retirar el sensor dañado',
          p: 'Caída del sensor o herramientas dentro del equipo',
          c: 'Sostener el sensor al soltarlo; recuperar todas las piezas; no dejar herramientas en la máquina',
          inc: 'caida de objetos' },
        { t: 'Instalar el sensor nuevo y ajustar la distancia de detección',
          p: 'Atrapamiento si el ajuste se hace con la línea en movimiento',
          c: 'Ajuste mecánico solo con el equipo bloqueado; usar galgas o plantilla',
          inc: 'atrapamiento' },
        { t: 'Verificar la señal en el PLC / indicador del sensor con el equipo detenido',
          p: 'Contacto con bornes de 24 V / 220 V en la caja de conexiones',
          c: 'Herramienta aislada; multímetro CAT III; no tocar bornes vecinos',
          inc: 'contactos electricos' },
        { t: 'Probar la detección en funcionamiento desde fuera del área de partes móviles',
          p: 'Partes móviles en marcha; proyección de piezas de madera',
          c: 'Observar desde zona protegida; nunca intervenir con la línea en marcha; retirar bloqueo solo cuando todos estén fuera',
          inc: 'atrapamiento|proyeccion' }
      ]
    },
    {
      id: 'medicion', n: 'Medición de variables eléctricas / termografía con equipo energizado',
      m: /medicion de variables|camara termica|termograf|calibracion|mediciones generales|sentido de giro/i,
      energias: ['ele'], controles: ['electrico'], energizado: true,
      pasos: [
        { t: 'Solicitar autorización para trabajo con tensión y revisar la categoría de riesgo de arco del tablero',
          p: 'Arco eléctrico y contacto con partes energizadas',
          c: 'Solo personal eléctrico calificado y autorizado; definir EPP según etiqueta de arco o tabla del procedimiento. ' + REF.medicion,
          inc: 'contactos electricos', ob: true, tag: 'energizado' },
        { t: 'Inspeccionar el instrumento (multímetro, pinza, cámara térmica) y sus puntas',
          p: 'Instrumento de categoría inadecuada o puntas dañadas (arco al medir)',
          c: 'Instrumento CAT III 1000 V / CAT IV 600 V; puntas con protección de dedo y sin daños; probar en fuente conocida',
          inc: 'contactos electricos', ob: true },
        { t: 'Abrir el tablero y ubicarse de forma segura para medir',
          p: 'Barras y bornes energizados expuestos',
          c: 'Ropa ignífuga, protector facial con capucha y guantes dieléctricos; pararse a un costado de la puerta; alfombra dieléctrica; trabajar a una mano',
          inc: 'contactos electricos', ob: true },
        { t: 'Realizar las mediciones o la termografía y registrar los valores',
          p: 'Contacto accidental entre fases con las puntas; distracción',
          c: 'Conectar primero la punta común; no apoyar el instrumento sobre partes vivas; un segundo trabajador observa (no solo); no usar celular',
          inc: 'contactos electricos' },
        { t: 'Cerrar el tablero y dejar las cubiertas instaladas',
          p: 'Partes vivas expuestas a terceros',
          c: 'Verificar cubiertas y chapa; informar valores fuera de rango al supervisor (aviso SAP)',
          inc: 'contactos electricos' }
      ]
    },
    {
      id: 'luminaria', n: 'Mantención o cambio de luminaria / alumbrado en altura',
      m: /luminar|alumbrado/i,
      energias: ['ele', 'pot'], controles: ['electrico', 'altura', 'caidaObj', 'residuos'],
      pasos: [
        { t: 'Posicionar la escala, andamio o plataforma elevadora bajo la luminaria',
          p: 'Volcamiento de la escala o plataforma; superficie irregular',
          c: 'Base firme y nivelada; escala a 75° y amarrada; plataforma con operador autorizado y estabilizadores; segundo trabajador al pie',
          inc: 'caidas de altura|distinto nivel' },
        { t: 'Subir con las herramientas aseguradas y anclarse antes de trabajar',
          p: 'Caída desde altura al subir o al estirarse',
          c: '3 puntos de apoyo; anclarse en cuanto se llega a la altura de trabajo; no estirarse fuera de la plataforma',
          inc: 'caidas de altura', ob: true },
        { t: 'Verificar ausencia de tensión en la luminaria y desmontarla',
          p: 'Circuito de alumbrado compartido o mal identificado (energizado)',
          c: 'Detector de tensión en la luminaria misma, aunque el circuito esté bloqueado; guantes',
          inc: 'contactos electricos', ob: true },
        { t: 'Bajar la luminaria antigua y subir la nueva',
          p: 'Caída de la luminaria sobre personas; cortes con vidrio o lámina',
          c: 'Bajar con cuerda o bolso; zona inferior delimitada; guantes anticorte; lentes de seguridad',
          inc: 'caida de objetos|cortes' },
        { t: 'Instalar y conectar la luminaria nueva',
          p: 'Conexión floja o sin tierra de protección (contacto indirecto)',
          c: 'Conectar conductor de tierra; prensaestopa apretada; verificar fijación mecánica (cadena de seguridad si aplica)',
          inc: 'contactos electricos indirectos' },
        { t: 'Disponer tubos, ampolletas y equipos retirados como residuo',
          p: 'Residuos peligrosos (tubos con mercurio, baterías de focos autónomos)',
          c: 'No quebrar tubos; llevar a contenedor de residuos peligrosos rotulado; registrar el retiro',
          inc: 'sustancias|cortes' }
      ]
    },
    {
      id: 'canalizacion', n: 'Mantención de canalizaciones, escalerillas y tendido de cables',
      m: /canalizac|escalerill|epc|tendido|cable/i,
      energias: ['ele', 'pot'], controles: ['electrico', 'altura', 'caidaObj', 'maquinas'],
      pasos: [
        { t: 'Recorrer la ruta de la escalerilla e identificar circuitos energizados que permanecerán en servicio',
          p: 'Cables energizados con aislación dañada dentro de la escalerilla',
          c: 'Inspección visual previa; no manipular cables que no estén bloqueados; guantes dieléctricos si se deben mover',
          inc: 'contactos electricos' },
        { t: 'Instalar el acceso en altura (andamio / plataforma) en cada tramo',
          p: 'Caída desde altura; volcamiento del andamio',
          c: 'Andamio armado por personal competente con tarjeta verde; anclaje permanente; ' + REF.altura,
          inc: 'caidas de altura|distinto nivel', ob: true },
        { t: 'Cortar, fijar o reparar tramos de escalerilla y soportes',
          p: 'Cortes y proyección de partículas con esmeril angular; caída de tramos',
          c: 'Esmeril con protección y disco correcto; careta facial; tramos amarrados antes de cortar. ' + REF.esmeril,
          inc: 'proyeccion|cortes|caida de objetos' },
        { t: 'Tender el cable por la escalerilla',
          p: 'Sobreesfuerzo y atrapamiento de manos con el carrete o el cable; golpes',
          c: 'Porta carrete con freno; personal suficiente distribuido en la ruta; comunicación por radio; guantes',
          inc: 'choque contra|atrapamiento' },
        { t: 'Amarrar el cable y ordenar la escalerilla',
          p: 'Cortes con amarras y bordes',
          c: 'Cortar amarras al ras con alicate y recoger los recortes; guantes anticorte',
          inc: 'cortes' }
      ]
    },
    {
      id: 'flexible', n: 'Cambio de flexible / manguera / conector hidráulico',
      m: /flexible|manguera|conector|fugas? hidraul|reparacion fugas/i,
      energias: ['hid', 'pot', 'ter'], controles: ['drenajes', 'residuos'],
      pasos: [
        { t: 'Ubicar la fuga y el flexible a cambiar con la central detenida',
          p: 'Buscar fugas con la mano con el sistema presurizado (inyección de aceite en la piel)',
          c: 'Nunca buscar fugas con la mano: usar cartón o espejo; central bloqueada y presión en 0',
          inc: 'proyeccion|sustancias', ob: true },
        { t: 'Instalar bandeja o material absorbente bajo el punto a desconectar',
          p: 'Derrame de aceite al suelo (resbalón, contaminación)',
          c: 'Bandeja de contención; paños absorbentes; kit antiderrame cercano',
          inc: 'sustancias|caidas al mismo nivel' },
        { t: 'Soltar los terminales del flexible dañado',
          p: 'Presión residual: proyección de aceite a ojos y cara; aceite caliente',
          c: 'Aflojar lentamente cubriendo con paño; lentes herméticos o careta; guantes de nitrilo',
          inc: 'proyeccion|termicos', ob: true },
        { t: 'Tapar los puertos abiertos e instalar el flexible nuevo',
          p: 'Flexible de presión inadecuada; contaminación del sistema',
          c: 'Flexible de presión de trabajo igual o mayor a la original; tapones en puertos; apretar terminales con llave correcta',
          inc: 'choque contra' },
        { t: 'Rellenar aceite si se requiere y purgar el aire',
          p: 'Contacto con aceite; derrame',
          c: 'Aceite del tipo indicado; embudo limpio; guantes de nitrilo',
          inc: 'sustancias' },
        { t: 'Prueba de presión y revisión de fugas desde distancia segura',
          p: 'Reventón del flexible o falla del terminal durante la prueba',
          c: 'Personas fuera de la línea del flexible; subir presión gradualmente; revisar fugas sin tocar',
          inc: 'proyeccion', ob: true }
      ]
    },
    {
      id: 'cilindro', n: 'Cambio de cilindro hidráulico',
      m: /cilindro|acumulador|bomba|motor hidraul/i,
      energias: ['hid', 'pot', 'cin'], controles: ['izaje', 'caidaObj', 'drenajes', 'residuos'],
      pasos: [
        { t: 'Apoyar o calzar el mecanismo que mueve el cilindro (brazo, mesa, compuerta)',
          p: 'Caída del mecanismo por gravedad al desconectar el cilindro',
          c: 'Calzas o soportes mecánicos certificados; nunca confiar solo en el cilindro o la válvula',
          inc: 'caida de objetos|atrapamiento', ob: true },
        { t: 'Desconectar los flexibles y tapar puertos',
          p: 'Proyección de aceite a presión residual',
          c: 'Presión en 0 verificada; aflojar lentamente con paño; lentes herméticos y guantes de nitrilo; bandeja de contención',
          inc: 'proyeccion|sustancias' },
        { t: 'Estrobar el cilindro con el equipo de izaje',
          p: 'Caída del cilindro (peso elevado); atrapamiento',
          c: 'Peso conocido; eslingas en buen estado; tomar la carga antes de retirar los pasadores',
          inc: 'caida de objetos' },
        { t: 'Retirar pasadores y bajar el cilindro',
          p: 'Golpes y atrapamiento de manos al extraer pasadores',
          c: 'Extractor o botador de bronce; manos fuera de la línea del pasador; no usar los dedos para alinear',
          inc: 'atrapamiento|choque contra' },
        { t: 'Montar el cilindro nuevo e instalar pasadores y seguros',
          p: 'Atrapamiento al alinear orejas y pasadores',
          c: 'Alinear con el tecle y barra guía; seguros instalados en ambos extremos',
          inc: 'atrapamiento' },
        { t: 'Conectar flexibles, purgar y probar el cilindro en vacío',
          p: 'Movimiento del mecanismo durante la prueba; fugas a presión',
          c: 'Retirar calzas solo cuando el cilindro esté conectado; personas fuera del recorrido; prueba a baja velocidad',
          inc: 'atrapamiento|proyeccion', ob: true }
      ]
    },
    {
      id: 'lubricacion', n: 'Lubricación, engrase y relleno de aceite (centrales, reductores, grúas)',
      m: /engrase|lubricac|relleno|niveles|aceite|central/i,
      energias: ['cin', 'ter', 'hid'], controles: ['drenajes', 'residuos', 'maquinas'],
      pasos: [
        { t: 'Definir la ruta de lubricación y qué puntos requieren equipo detenido',
          p: 'Lubricar con la máquina en marcha cerca de partes móviles',
          c: 'Solo lubricar en marcha si el punto tiene grasera remota o extensión fuera de la protección; el resto con equipo bloqueado',
          inc: 'atrapamiento', ob: true },
        { t: 'Trasladar lubricantes y engrasadora a cada punto',
          p: 'Resbalones con grasa/aceite; tránsito de equipos móviles',
          c: 'Carro de lubricación; envases cerrados y rotulados; usar rutas peatonales',
          inc: 'caidas al mismo nivel|atropello' },
        { t: 'Limpiar la grasera y aplicar la grasa indicada',
          p: 'Contacto de la piel con grasas; inyección por pistola de alta presión',
          c: 'Guantes de nitrilo; no apuntar la pistola a personas; grasa según carta de lubricación',
          inc: 'sustancias' },
        { t: 'Revisar nivel y rellenar aceite en central o reductor',
          p: 'Aceite caliente; derrame; presión en el depósito',
          c: 'Abrir tapones con el equipo frío y detenido; embudo y bandeja; no sobrellenar',
          inc: 'termicos|sustancias' },
        { t: 'Registrar puntos lubricados y anomalías',
          p: 'Anomalía no informada (falla posterior)',
          c: 'Registrar en la pauta/OT y avisar al supervisor',
          inc: 'otros' }
      ]
    },
    {
      id: 'soldadura', n: 'Soldadura al arco u oxicorte en estructuras y piezas',
      m: /soldadura|soldar|oxicorte/i,
      energias: ['ele', 'ter'], controles: ['caliente', 'emisiones', 'maquinas', 'residuos'],
      pasos: [
        { t: 'Inspeccionar máquina de soldar, cables, pinza y tierra / equipo oxicorte con válvulas antirretroceso',
          p: 'Cables con aislación dañada (contacto eléctrico); fuga de gases (incendio, explosión)',
          c: 'Cables sin empalmes ni daños; tierra conectada cerca de la soldadura; cilindros en carro, encadenados y con antirretroceso; prueba de fuga con agua jabonosa',
          inc: 'contactos electricos|explosion', ob: true },
        { t: 'Instalar biombos o pantallas para proteger a otras personas',
          p: 'Radiación ultravioleta del arco hacia terceros',
          c: 'Biombos o mantas ignífugas alrededor; advertir a las personas cercanas',
          inc: 'radiaciones' },
        { t: 'Preparar la superficie con esmeril (biselar, limpiar)',
          p: 'Proyección de partículas; rotura del disco; ruido',
          c: 'Disco correcto para la velocidad del esmeril; guarda puesta; careta facial y lentes; protector auditivo. ' + REF.esmeril,
          inc: 'proyeccion|cortes' },
        { t: 'Soldar o cortar la pieza',
          p: 'Radiación UV, humos metálicos, salpicaduras y escoria',
          c: 'Máscara de soldar con filtro adecuado; coleto, polainas y guantes de cuero; respirador para humos; ventilación',
          inc: 'radiaciones|termicos|material particulado', ob: true },
        { t: 'Picar escoria y dejar enfriar la pieza',
          p: 'Proyección de escoria; quemaduras con la pieza caliente',
          c: 'Lentes bajo la máscara; marcar la pieza caliente; no tocar sin guantes',
          inc: 'proyeccion|termicos' },
        { t: 'Ronda de verificación de amagos durante al menos 30 minutos después de terminar',
          p: 'Brasas ocultas en aserrín o corteza (incendio posterior)',
          c: 'Vigía de fuego revisa el área y niveles inferiores; extintor disponible hasta el fin de la ronda. ' + REF.caliente,
          inc: 'termicos', ob: true, tag: 'ronda-fuego' }
      ]
    },
    {
      id: 'transmision', n: 'Cambio de correas, cadena o sprocket de transmisión',
      m: /correa|cadena|sprocket|pinon|piñon/i,
      energias: ['ele', 'cin', 'pot'], controles: ['electrico', 'maquinas', 'caidaObj', 'izaje'],
      pasos: [
        { t: 'Retirar la protección de la transmisión',
          p: 'Caída de la protección; cortes con bordes',
          c: 'Sostener la protección al soltar pernos; dejarla en lugar fijo; guantes anticorte',
          inc: 'caida de objetos|cortes' },
        { t: 'Liberar la tensión de la correa o cadena con el tensor',
          p: 'Liberación brusca de la tensión (latigazo, atrapamiento)',
          c: 'Soltar el tensor de forma gradual; cuerpo fuera de la línea de la correa/cadena; bloqueo mecánico del eje',
          inc: 'atrapamiento|choque contra', ob: true },
        { t: 'Retirar la correa / cadena y, si aplica, el sprocket',
          p: 'Peso de la cadena; atrapamiento de dedos entre cadena y piñón',
          c: 'Apoyar la cadena antes de abrir el eslabón; extractor para sprocket; nunca girar a mano el piñón con los dedos en el engrane',
          inc: 'atrapamiento|caida de objetos' },
        { t: 'Instalar la correa / cadena nueva y dar la tensión',
          p: 'Atrapamiento al montar sobre poleas o piñones',
          c: 'Montar con el eje bloqueado; no hacer "rodar" la correa con la mano en la polea; tensión según tensiómetro o flecha del fabricante',
          inc: 'atrapamiento' },
        { t: 'Verificar alineación de poleas o piñones',
          p: 'Desgaste prematuro y corte de la transmisión en operación',
          c: 'Regla o láser de alineación; registrar la medición',
          inc: 'choque contra' },
        { t: 'Reinstalar la protección antes de la prueba',
          p: 'Partes móviles expuestas en la prueba (atrapamiento)',
          c: 'Protección completa y apernada antes de retirar bloqueos',
          inc: 'atrapamiento', ob: true }
      ]
    },
    {
      id: 'rodamiento', n: 'Cambio de rodamiento, eje, reductor o descanso',
      m: /rodamiento|reductor|eje|descanso|elementos mayores|montaje y desmontaje/i,
      energias: ['ele', 'cin', 'pot', 'ter'], controles: ['electrico', 'izaje', 'caidaObj', 'maquinas', 'caliente'],
      pasos: [
        { t: 'Desmontar protecciones y desacoplar el conjunto',
          p: 'Golpes y atrapamientos; caída de piezas',
          c: 'Herramienta adecuada; guantes antigolpe; piezas sobre caballetes',
          inc: 'choque contra|caida de objetos' },
        { t: 'Estrobar y retirar el reductor, eje o descanso',
          p: 'Pérdida de control de carga pesada',
          c: 'Peso conocido; equipo de izaje certificado; rigger; nadie bajo la carga',
          inc: 'caida de objetos', ob: true },
        { t: 'Extraer el rodamiento con extractor',
          p: 'Proyección del extractor o de partes del rodamiento',
          c: 'Extractor del tamaño correcto y centrado; careta facial; no golpear el rodamiento con combo de acero',
          inc: 'proyeccion|choque contra' },
        { t: 'Calentar el rodamiento nuevo con calentador de inducción (no soplete)',
          p: 'Quemaduras con el rodamiento a ~110 °C',
          c: 'Calentador de inducción con control de temperatura; guantes térmicos; manipular con pinzas',
          inc: 'termicos' },
        { t: 'Montar el rodamiento y armar el conjunto',
          p: 'Atrapamiento de dedos; golpes',
          c: 'Montar sin golpes directos; buje de montaje; manos fuera de la zona de apriete',
          inc: 'atrapamiento' },
        { t: 'Reinstalar el conjunto, alinear y lubricar',
          p: 'Atrapamiento al posicionar; carga suspendida',
          c: 'Alinear con tecle y barras guía; lubricante según manual',
          inc: 'atrapamiento|caida de objetos' }
      ]
    },
    {
      id: 'neumatico', n: 'Revisión y mantención de equipos neumáticos',
      m: /neumat/i,
      energias: ['neu', 'ele', 'cin'], controles: ['electrico', 'maquinas', 'emisiones'],
      pasos: [
        { t: 'Identificar válvulas, cilindros y la unidad de mantenimiento (FRL) a intervenir',
          p: 'Actuadores con aire atrapado entre válvula y cilindro',
          c: 'Revisar el esquema neumático; identificar todos los puntos de aire atrapado. ' + REF.neumatico,
          inc: 'atrapamiento' },
        { t: 'Desconectar mangueras y racores',
          p: 'Latigazo de manguera; proyección de partículas y aceite con el aire',
          c: 'Verificar presión 0 en manómetro; aflojar lentamente; lentes de seguridad; protector auditivo',
          inc: 'proyeccion' },
        { t: 'Reemplazar la válvula, cilindro o componente',
          p: 'Golpes y atrapamiento al montar el componente',
          c: 'Herramienta adecuada; no usar los dedos para alinear el vástago',
          inc: 'atrapamiento|choque contra' },
        { t: 'Reconectar y presurizar gradualmente',
          p: 'Movimiento inesperado del actuador al ingresar aire',
          c: 'Personas fuera del recorrido; abrir el aire lentamente; avisar antes de presurizar',
          inc: 'atrapamiento', ob: true },
        { t: 'Probar el funcionamiento y revisar fugas',
          p: 'Partes en movimiento durante la prueba',
          c: 'Prueba desde mando local con la zona despejada; revisar fugas con agua jabonosa, no con la mano',
          inc: 'atrapamiento' }
      ]
    },
    {
      id: 'general', n: 'Mantención general de máquina o equipo (otras tareas)',
      m: /./, energias: ['ele', 'cin'], controles: ['electrico', 'maquinas'],
      pasos: [
        { t: 'Inspeccionar el equipo e identificar la falla o el componente a intervenir',
          p: 'Partes móviles, cantos vivos y superficies calientes',
          c: 'Inspección solo con el equipo bloqueado; guantes; linterna',
          inc: 'atrapamiento|cortes' },
        { t: 'Desmontar protecciones y componentes de acceso',
          p: 'Caída de protecciones; golpes',
          c: 'Sostener piezas al soltar; ubicarlas fuera del tránsito',
          inc: 'caida de objetos|choque contra' },
        { t: 'Reparar o reemplazar el componente dañado',
          p: 'Golpes, cortes y atrapamiento con herramientas manuales',
          c: 'Herramienta adecuada y en buen estado; no usar extensiones improvisadas; postura cómoda y estable. ' + REF.rc5,
          inc: 'choque contra|cortes|atrapamiento' },
        { t: 'Rearmar y ajustar el equipo',
          p: 'Atrapamiento de dedos al montar',
          c: 'Barras guía; manos fuera de las zonas de apriete',
          inc: 'atrapamiento' }
      ]
    }
  ];

  /* ---------------- DURANTE (según 1.4) ---------------- */
  const DURANTE = {
    emisiones: [
      { t: 'Controlar ruido y material particulado durante el trabajo',
        p: 'Exposición a ruido sobre 85 dB(A) y polvo de madera',
        c: 'Protector auditivo tipo fono o tapón; respirador con filtro para partículas (P100) si hay polvo; humedecer o aspirar en vez de soplar con aire',
        inc: 'material particulado', tag: 'emisiones' }],
    maquinas: [
      { t: 'Usar herramientas motrices (esmeril, taladro, llave de impacto) según su instructivo',
        p: 'Pérdida de control de la herramienta; proyección de partículas; rotura de disco o broca',
        c: 'Guardas puestas; disco/broca adecuado; pieza afirmada con prensa; careta o lentes; desconectar para cambiar accesorios. ' + REF.esmeril,
        inc: 'proyeccion|cortes', tag: 'maquinas' }],
    drenajes: [
      { t: 'Contener drenajes y lavados para que no lleguen al suelo ni a canaletas',
        p: 'Derrame de aceite, refrigerante o agua contaminada (evento ambiental)',
        c: 'Bandejas de contención; kit antiderrame; recoger con absorbente y disponer como residuo peligroso',
        inc: 'sustancias', tag: 'drenajes' }]
  };

  /* ---------------- CIERRE (siempre, según lo marcado) ---------------- */
  const CIERRE = {
    protecciones: { t: 'Reinstalar todas las protecciones y guardas; retirar herramientas y materiales del equipo',
      p: 'Partes móviles o energizadas expuestas al poner en marcha; herramientas olvidadas que se proyectan',
      c: 'Conteo de herramientas; revisión visual del equipo completo antes de retirar bloqueos', inc: 'atrapamiento|proyeccion', ob: true, tag: 'protecciones' },
    desbloqueo: { t: 'Retirar los bloqueos (cada ejecutante el suyo) y probar el equipo junto al dueño del área',
      p: 'Partida del equipo con personas en zona de riesgo',
      c: 'Verificar que todo el personal está fuera; avisar por radio; cada trabajador retira solo su candado. ' + REF.bloqueo, inc: 'atrapamiento|contactos electricos', ob: true, tag: 'desbloqueo' },
    residuos: { t: 'Segregar los residuos generados (chatarra, aceites, paños, tubos, embalajes)',
      p: 'Residuos mezclados o abandonados (evento ambiental, caídas)',
      c: 'Residuos peligrosos a contenedor rotulado; chatarra y reciclables a su punto; no dejar nada en el área', inc: 'sustancias', tag: 'residuos' },
    entrega: { t: 'Ordenar y limpiar el área; entregar el trabajo al dueño del área y cerrar el PTS',
      p: 'Área con obstáculos y derrames (caídas al mismo nivel)',
      c: 'Orden y aseo; completar "Término del trabajo" del PTS con firma de entrega y recepción', inc: 'caidas al mismo nivel', ob: true, tag: 'entrega' }
  };

  global.BIBLIOTECA = { REF, ENERGIAS, CONTROLES, INICIO, PREPARACION, AISLAMIENTO, ACTIVIDADES, DURANTE, CIERRE };
})(typeof window !== 'undefined' ? window : globalThis);
