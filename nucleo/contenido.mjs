// contenido.mjs — la revisión que tiene que pasar un pack antes de construirse.
//
// El contenido de un juego se escribe aparte, en JSON, para poder llevarlo también a otros sitios
// (un examen de School, intercambios para 42, otra lengua) sin tocar el juego.

const TONOS = new Set(['ok', 'no', 'ojo']);
const OPCIONES_POR_RONDA = 4; // las que caben en las teclas 1–4 y las que pide un examen de School

export function revisar(c) {
  if (c && c.tipo === 'recorridos') return revisarRecorridos(c);
  if (c && c.tipo === 'deslinde') return revisarDeslinde(c);
  if (c && c.tipo === 'tramos') return revisarTramos(c);
  if (c && c.tipo === 'vueltas') return revisarVueltas(c);
  const fallos = [];
  const pide = (cond, msg) => { if (!cond) fallos.push(msg); };
  const texto = (t, donde) => {
    pide(typeof t === 'string' && t.trim().length > 0, `${donde}: texto vacío`);
    if (typeof t === 'string') pide((t.match(/`/g) || []).length % 2 === 0, `${donde}: comillas de código sin cerrar`);
  };
  pide(/^[a-z0-9]+$/.test(c.id || ''), 'id: solo minúsculas y cifras');
  texto(c.titulo, 'título');
  pide(Array.isArray(c.niveles) && c.niveles.length > 0, 'faltan niveles');
  (c.niveles || []).forEach((nivel, ni) => {
    const dn = `nivel ${ni + 1}`;
    texto(nivel.nombre, `${dn} nombre`); texto(nivel.caso, `${dn} caso`);
    pide(Array.isArray(nivel.fuentes) && nivel.fuentes.length > 0, `${dn}: sin fuentes`);
    (nivel.fuentes || []).forEach((f, fi) => pide(/^https:\/\//.test(f.url || ''), `${dn} fuente ${fi + 1}: url no https`));
    (nivel.rondas || []).forEach((ronda, ri) => {
      const dr = `${dn} ronda ${ri + 1}`;
      texto(ronda.titulo, `${dr} título`); texto(ronda.dice, `${dr} dice`); texto(ronda.pregunta, `${dr} pregunta`); texto(ronda.leccion, `${dr} lección`);
      pide(ronda.opciones && ronda.opciones.length === OPCIONES_POR_RONDA, `${dr}: deben ser ${OPCIONES_POR_RONDA} opciones`);
      pide((ronda.opciones || []).filter((o) => o.correcta).length === 1, `${dr}: debe haber exactamente una opción correcta`);
      (ronda.opciones || []).forEach((o, oi) => { texto(o.texto, `${dr} opción ${oi + 1}`); texto(o.porque, `${dr} opción ${oi + 1} porqué`); });
      pide(ronda.sello && TONOS.has(ronda.sello.tono), `${dr}: sello sin tono válido`);
    });
  });
  return fallos;
}

// ---------- packs de recorridos (nucleo/recorrido.mjs): un elenco, perfiles y pasos que se ramifican.
//
// Lo que se exige: cada línea la dice alguien del elenco (o «tu»); cada opción lleva a un paso que
// existe; todos los pasos se alcanzan desde el inicio; desde cualquier paso se puede llegar a un fin;
// y nunca más de cuatro cosas que elegir a la vez, para que quepan en las teclas 1–4 y en los gestos.
const MAX_ELEGIBLES = 4;

export function revisarRecorridos(c) {
  const fallos = [];
  const pide = (cond, msg) => { if (!cond) fallos.push(msg); };
  const texto = (t, donde) => pide(typeof t === 'string' && t.trim().length > 0, `${donde}: texto vacío`);
  pide(/^[a-z0-9]+$/.test(c.id || ''), 'id: solo minúsculas y cifras');
  texto(c.titulo, 'título'); texto(c.lema, 'lema'); texto(c.avisoGuion, 'avisoGuion');
  pide(Array.isArray(c.portada) && c.portada.length > 0, 'falta la portada');
  const elenco = new Set();
  pide(Array.isArray(c.elenco) && c.elenco.length > 0, 'falta el elenco');
  (c.elenco || []).forEach((a, i) => {
    pide(/^[a-z0-9]+$/.test(a.id || '') && a.id !== 'tu', `elenco ${i + 1}: id no válido`);
    pide(!elenco.has(a.id), `elenco: «${a.id}» repetido`);
    elenco.add(a.id);
    texto(a.nombre, `elenco ${a.id} nombre`); texto(a.rol, `elenco ${a.id} rol`); texto(a.hace, `elenco ${a.id} hace`);
    pide(/^#[0-9a-f]{6}$/i.test(a.color || ''), `elenco ${a.id}: color #rrggbb`);
  });
  const rs = c.recorridos || [];
  pide(rs.length > 0 && rs.length <= MAX_ELEGIBLES, `entre 1 y ${MAX_ELEGIBLES} recorridos`);
  rs.forEach((r, ri) => {
    const dr = `recorrido ${r.id || ri + 1}`;
    pide(/^[a-z0-9]+$/.test(r.id || ''), `${dr}: id no válido`);
    texto(r.perfil, `${dr} perfil`); texto(r.necesidad, `${dr} necesidad`);
    pide(r.persona && typeof r.persona.nombre === 'string' && typeof r.persona.quien === 'string', `${dr}: persona sin nombre o sin quién`);
    pide(Array.isArray(r.elenco) && r.elenco.length > 0 && r.elenco.every((a) => elenco.has(a)), `${dr}: su elenco nombra a alguien que no está`);
    pide(Array.isArray(r.fuentes) && r.fuentes.length > 0, `${dr}: sin fuentes`);
    (r.fuentes || []).forEach((f, fi) => pide(/^https:\/\//.test(f.url || '') && typeof f.sostiene === 'string', `${dr} fuente ${fi + 1}: url no https o sin «sostiene»`));
    const pasos = new Map();
    (r.pasos || []).forEach((p) => { pide(!pasos.has(p.id), `${dr}: paso «${p.id}» repetido`); pasos.set(p.id, p); });
    pide(pasos.has(r.inicio), `${dr}: el inicio «${r.inicio}» no existe`);
    pasos.forEach((p, id) => {
      const dp = `${dr} paso ${id}`;
      texto(p.titulo, `${dp} título`);
      pide(Array.isArray(p.lineas) && p.lineas.length > 0, `${dp}: sin líneas`);
      (p.lineas || []).forEach((l, li) => {
        pide(l.quien === 'tu' || (elenco.has(l.quien) && r.elenco.includes(l.quien)), `${dp} línea ${li + 1}: «${l.quien}» no está en el elenco del recorrido`);
        texto(l.dice, `${dp} línea ${li + 1}`);
      });
      if (p.capas) { texto(p.capas.icono, `${dp} capa icono`); texto(p.capas.rotulo, `${dp} capa rótulo`); texto(p.capas.resumen, `${dp} capa resumen`); texto(p.capas.original, `${dp} capa original`); }
      (p.aprendes || []).forEach((t, ti) => { texto(t.termino, `${dp} término ${ti + 1}`); texto(t.es, `${dp} término ${ti + 1} definición`); });
      const ops = p.opciones || [];
      pide(Boolean(p.fin) !== (ops.length > 0), `${dp}: o tiene opciones o es un fin, no las dos cosas ni ninguna`);
      pide(ops.length <= MAX_ELEGIBLES, `${dp}: más de ${MAX_ELEGIBLES} opciones`);
      ops.forEach((o, oi) => { texto(o.texto, `${dp} opción ${oi + 1}`); pide(pasos.has(o.va), `${dp} opción ${oi + 1}: lleva a «${o.va}», que no existe`); });
      if (p.fin) { texto(p.fin.titulo, `${dp} fin título`); texto(p.fin.texto, `${dp} fin texto`); pide(Array.isArray(p.fin.llevas) && p.fin.llevas.length > 0, `${dp}: el fin no dice qué te llevas`); }
    });
    // Todo se alcanza desde el inicio, y desde todo se llega a un fin.
    const alcanzados = new Set();
    const cola = pasos.has(r.inicio) ? [r.inicio] : [];
    while (cola.length) { const id = cola.shift(); if (alcanzados.has(id) || !pasos.has(id)) continue; alcanzados.add(id); (pasos.get(id).opciones || []).forEach((o) => cola.push(o.va)); }
    pasos.forEach((_, id) => pide(alcanzados.has(id), `${dr}: el paso «${id}» no se alcanza desde el inicio`));
    const conFin = new Set([...pasos.values()].filter((p) => p.fin).map((p) => p.id));
    let crece = true;
    while (crece) { crece = false; pasos.forEach((p, id) => { if (!conFin.has(id) && (p.opciones || []).some((o) => conFin.has(o.va))) { conFin.add(id); crece = true; } }); }
    pasos.forEach((_, id) => pide(conFin.has(id), `${dr}: desde «${id}» no se llega a ningún fin`));
  });
  return fallos;
}

// ---------- packs de deslinde (nucleo/deslinde.mjs): una mesa con cuatro zonas y un mazo de cartas.
//
// Cada pieza de un repositorio es una carta, y jugar es decidir en qué zona cae. Hay dos clases de
// carta: las de hecho tienen una zona cierta (fallarla cuesta cobertura) y las de decisión no tienen
// acierto ni fallo (el elenco enseña consecuencias y elige quien juega, con su motivo). El esquema:
//
//   id, titulo, lema   como en los demás packs. «tipo» es «deslinde».
//   obra               de qué es el acta: el repositorio que se deslinda. Varias partidas sobre la
//                      misma obra escriben en el mismo registro (nucleo/acta.mjs).
//   portada, corte,    opcionales, como en los recorridos: los párrafos de la portada (uno o una
//   avisoGuion         lista), la fecha del guion y el aviso de que lo es.
//   sugerencias        opcional: preguntas ya escritas para la caja del elenco.
//   elenco             quién habla: { id, nombre, rol, hace, color }, igual que en los recorridos.
//   conduce            el id del elenco que lleva la partida. Firma con su papel lo que no hace quien
//                      juega (apertura, acuerdo y cierre) y es el único que no enseña consecuencia.
//   zonas              las cuatro, cada una una vez: «privativo», «comun», «libre» y «niebla», con
//                      { id, nombre, es }. Su orden es el de las teclas 1 a 4. La niebla es una zona
//                      más: no es una clase de carta.
//   cobertura          { inicial, fallo }: los puntos con los que se empieza y los que cuesta sellar
//                      una carta de hecho en la zona que no es. Qué mide la cobertura no está decidido:
//                      por eso es un número simple que pone el pack.
//   cartas             { id, titulo, origen, clase }, si se quiere «n» (su número: «Carta 8») y, según la clase:
//     «hecho»          zona (la cierta; puede ser «niebla») y frases: lo que dice el elenco al sellarla,
//                      [{ quien, dice }]. Si la zona es «niebla», además niebla: { inicio, pasos }, un
//                      recorrido como los de un pack de recorridos (pasos con líneas, opciones y fin),
//                      que lo anda el mismo motor. Tiene que haber al menos una elección, y la opción
//                      que lleva a un fin dice su motivo: esa es la elección que queda escrita.
//     «decision»       pregunta (qué se decide), consecuencias: [{ quien, dice }], de 1 a 4, cada una de
//                      un miembro distinto del elenco y nunca de quien conduce, y de 2 a 4 opciones. No lleva zona, ni opción
//                      correcta.
//   opciones           { texto, motivo }: cada opción lleva su motivo, porque el kit no tiene una
//                      intención de texto libre. La misma salida por otro motivo es otra opción.
//                      Puede traer «clausula»: lo que elegirla añade al papel.
//   papel              el acuerdo en tres capas: { icono, resumen, original }.
//   fuentes            [{ nombre, url (https), sostiene }], como en los recorridos.
const ZONAS_DE_DESLINDE = ['privativo', 'comun', 'libre', 'niebla'];

export function revisarDeslinde(c) {
  const fallos = [];
  const pide = (cond, msg) => { if (!cond) fallos.push(msg); };
  const texto = (t, donde) => pide(typeof t === 'string' && t.trim().length > 0, `${donde}: texto vacío`);
  const lista = (l) => (Array.isArray(l) ? l : []);
  pide(/^[a-z0-9]+$/.test(c.id || ''), 'id: solo minúsculas y cifras');
  texto(c.titulo, 'título'); texto(c.lema, 'lema'); texto(c.obra, 'obra');
  const elenco = new Set();
  pide(lista(c.elenco).length > 0, 'falta el elenco');
  lista(c.elenco).forEach((a, i) => {
    pide(/^[a-z0-9]+$/.test(a.id || '') && a.id !== 'tu', `elenco ${i + 1}: id no válido`);
    pide(!elenco.has(a.id), `elenco: «${a.id}» repetido`);
    elenco.add(a.id);
    texto(a.nombre, `elenco ${a.id} nombre`); texto(a.rol, `elenco ${a.id} rol`); texto(a.hace, `elenco ${a.id} hace`);
    pide(/^#[0-9a-f]{6}$/i.test(a.color || ''), `elenco ${a.id}: color #rrggbb`);
  });
  pide(elenco.has(c.conduce), `conduce: «${c.conduce}» no está en el elenco`);
  const zonas = lista(c.zonas).map((z) => z.id);
  pide(zonas.length === ZONAS_DE_DESLINDE.length && ZONAS_DE_DESLINDE.every((z) => zonas.includes(z)), `zonas: deben ser ${ZONAS_DE_DESLINDE.join(', ')}, cada una una vez`);
  lista(c.zonas).forEach((z) => { texto(z.nombre, `zona ${z.id} nombre`); texto(z.es, `zona ${z.id} «es»`); });
  const entero = (n) => Number.isInteger(n) && n >= 0;
  pide(c.cobertura && entero(c.cobertura.inicial) && c.cobertura.inicial > 0 && entero(c.cobertura.fallo), 'cobertura: «inicial» (mayor que cero) y «fallo» deben ser números enteros');
  const hablan = (lineas, donde) => {
    pide(lista(lineas).length > 0, `${donde}: nadie dice nada`);
    lista(lineas).forEach((l, li) => { pide(elenco.has(l.quien), `${donde} ${li + 1}: «${l.quien}» no está en el elenco`); texto(l.dice, `${donde} ${li + 1}`); });
  };
  const cartas = new Set();
  pide(lista(c.cartas).length > 0, 'faltan las cartas');
  lista(c.cartas).forEach((k, ki) => {
    const dk = `carta ${k.id || ki + 1}`;
    pide(/^[a-z0-9]+$/.test(k.id || ''), `${dk}: id no válido`);
    pide(!cartas.has(k.id), `${dk}: repetida`);
    cartas.add(k.id);
    texto(k.titulo, `${dk} título`); texto(k.origen, `${dk} origen`);
    if (k.clase === 'hecho') {
      pide(ZONAS_DE_DESLINDE.includes(k.zona), `${dk}: una carta de hecho necesita su zona cierta (${ZONAS_DE_DESLINDE.join(', ')})`);
      hablan(k.frases, `${dk} frase`);
      pide((k.zona === 'niebla') === Boolean(k.niebla), `${dk}: el recorrido de la niebla lo llevan las cartas cuya zona es «niebla», y solo ellas`);
      if (k.niebla) {
        // El recorrido de la niebla es un recorrido de los de siempre: lo revisa la misma revisión.
        // Lo que un pack de recorridos pide y aquí no hace falta (perfil, persona…) va de relleno.
        const como = { id: 'x', titulo: '-', lema: '-', avisoGuion: '-', portada: ['-'], elenco: lista(c.elenco),
          recorridos: [{ ...k.niebla, id: 'x', perfil: '-', necesidad: '-', persona: { nombre: '-', quien: '-' }, elenco: [...elenco], fuentes: [{ url: 'https://-', sostiene: '-' }] }] };
        revisarRecorridos(como).filter((f) => f.startsWith('recorrido x')).forEach((f) => fallos.push(f.replace('recorrido x', `${dk} niebla`)));
        const pasos = lista(k.niebla.pasos);
        const esFin = (id) => pasos.some((p) => p.id === id && p.fin);
        pide(!esFin(k.niebla.inicio), `${dk} niebla: tiene que haber al menos una elección antes del fin`);
        pasos.forEach((p) => lista(p.opciones).forEach((o, oi) => { if (esFin(o.va)) texto(o.motivo, `${dk} niebla paso ${p.id} opción ${oi + 1}: lleva a un fin y necesita su motivo`); }));
      }
    } else if (k.clase === 'decision') {
      pide(!('zona' in k), `${dk}: una carta de decisión no tiene zona: no se acierta ni se falla`);
      texto(k.pregunta, `${dk} pregunta`);
      hablan(k.consecuencias, `${dk} consecuencia`);
      const quienes = lista(k.consecuencias).map((x) => x.quien);
      pide(new Set(quienes).size === quienes.length && !quienes.includes(c.conduce), `${dk}: una consecuencia por personaje, y quien conduce no enseña ninguna`);
      pide(quienes.length >= 1 && quienes.length <= 4, `${dk}: entre 1 y 4 consecuencias`);
      const ops = lista(k.opciones);
      pide(ops.length >= 2 && ops.length <= MAX_ELEGIBLES, `${dk}: entre 2 y ${MAX_ELEGIBLES} opciones`);
      ops.forEach((o, oi) => {
        texto(o.texto, `${dk} opción ${oi + 1}`); texto(o.motivo, `${dk} opción ${oi + 1} motivo`);
        pide(!('correcta' in o), `${dk} opción ${oi + 1}: una decisión no tiene opción correcta`);
      });
    } else pide(false, `${dk}: la clase debe ser «hecho» o «decision»`);
  });
  pide(c.papel && typeof c.papel === 'object', 'falta el papel');
  ['icono', 'resumen', 'original'].forEach((capa) => texto((c.papel || {})[capa], `papel, capa ${capa}`));
  pide(lista(c.fuentes).length > 0, 'sin fuentes');
  lista(c.fuentes).forEach((f, fi) => pide(/^https:\/\//.test(f.url || '') && typeof f.sostiene === 'string', `fuente ${fi + 1}: url no https o sin «sostiene»`));
  return fallos;
}

// ---------- packs de tramos (nucleo/tramos.mjs): varios tramos en una partida, cada uno de un tipo
// que ya existe (hoy, «juego» y «recorridos»).
//
//   id, titulo, lema, corte (AAAA-MM-DD), avisoGuion, portada, reglas, puntos, preguntas, elenco:
//                      lo común, arriba. Cada tramo se revisa con lo común y lo suyo, con la misma
//                      revisión que un pack de su tipo, y cada fallo dice en qué tramo está.
//   tramos             [{ tipo: «juego», niveles } | { tipo: «recorridos», recorridos }].
//   Campos opcionales nuevos, que solo mira esta revisión:
//     ronda.replica    lo que contesta 42 al acertar (texto).
//     ronda.rejilla    { placa?, nota?, casillas: [textos], senalada (su índice), cartel }.
//     opción y fin     pronostico: un número de 0 a 100. La opción puede traer «corto» (su nombre en «tu ruta»).
//   final              el gran final: { antetitulo?, titulo, lema?, apuesta, dato?, sello? { tono, texto },
//                      barras, calendarioTitulo, calendario: [{ cuando, que }], leccion, nota? }.
const TIPOS_DE_TRAMO = ['juego', 'recorridos'];

export function revisarTramos(c) {
  const fallos = new Set();
  const pide = (cond, msg) => { if (!cond) fallos.add(msg); };
  const texto = (t, donde) => pide(typeof t === 'string' && t.trim().length > 0, `${donde}: texto vacío`);
  const lista = (l) => (Array.isArray(l) ? l : []);
  const pronostico = (n, donde) => pide(n == null || (typeof n === 'number' && n >= 0 && n <= 100), `${donde}: el pronóstico es un número de 0 a 100`);
  const { tramos, ...comun } = c;
  pide(/^\d{4}-\d{2}-\d{2}$/.test(c.corte || ''), 'corte: fecha AAAA-MM-DD');
  pide(lista(tramos).length > 0, 'faltan los tramos');
  lista(tramos).forEach((t, i) => {
    const dt = `tramo ${i + 1}`;
    if (!TIPOS_DE_TRAMO.includes(t.tipo)) return pide(false, `${dt}: el tipo debe ser ${TIPOS_DE_TRAMO.join(' o ')}`);
    // Lo común falla igual en todos los tramos: se dice una vez y sin tramo.
    (t.tipo === 'juego' ? revisar : revisarRecorridos)({ ...comun, ...t }).forEach((f) => fallos.add(/^(id|título|lema|avisoGuion|falta|elenco)\b/.test(f) ? f : `${dt}: ${f}`));
    if (t.tipo === 'juego') {
      pide(c.puntos && lista(c.puntos.intentos).length > 0 && c.puntos.intentos.every(Number.isFinite) && Number.isFinite(c.puntos.racha), 'puntos: «intentos» (lista de números) y «racha» (número)');
      lista(t.niveles).forEach((n, ni) => lista(n.rondas).forEach((r, ri) => {
        const dr = `${dt}: nivel ${ni + 1} ronda ${ri + 1}`;
        if ('replica' in r) texto(r.replica, `${dr} réplica`);
        if (!r.rejilla) return;
        const k = lista(r.rejilla.casillas);
        pide(k.length > 0 && k.every((x) => typeof x === 'string'), `${dr} rejilla: las casillas son una lista de textos`);
        pide(Number.isInteger(r.rejilla.senalada) && r.rejilla.senalada >= 0 && r.rejilla.senalada < k.length, `${dr} rejilla: la señalada tiene que ser una de las casillas`);
        texto(r.rejilla.cartel, `${dr} rejilla cartel`);
      }));
    } else {
      lista(t.recorridos).forEach((r) => lista(r.pasos).forEach((p) => {
        const dp = `${dt}: recorrido ${r.id} paso ${p.id}`;
        lista(p.opciones).forEach((o, oi) => pronostico(o.pronostico, `${dp} opción ${oi + 1}`));
        if (p.fin) pronostico(p.fin.pronostico, `${dp} fin`);
      }));
    }
  });
  const F = c.final || {};
  pide(c.final && typeof c.final === 'object', 'falta el final');
  ['titulo', 'apuesta', 'barras', 'calendarioTitulo', 'leccion'].forEach((k) => texto(F[k], `final ${k}`));
  pide(lista(F.calendario).length > 0, 'final: el calendario está vacío');
  lista(F.calendario).forEach((x, xi) => { texto(x.cuando, `final calendario ${xi + 1} cuándo`); texto(x.que, `final calendario ${xi + 1} qué`); });
  if (F.sello) pide(TONOS.has(F.sello.tono) && typeof F.sello.texto === 'string', 'final: sello sin tono válido o sin texto');
  return [...fallos];
}

// ---------- packs de vueltas (nucleo/vueltas.mjs): un debate que se juega dos veces.
//
//   id, titulo, lema, corte (AAAA-MM-DD), avisoGuion, portada   como en los demás packs.
//   elenco      { id, nombre, rol, hace, color }. Quien conduce (conduce, «42» si no se dice) y los
//               paradigmas, que son los demás y traen además: sostiene (su frase), origen (las piezas
//               de las que sale: ids) y contra (el id de otro paradigma, o una lista).
//   piezas      las citas, tal cual: { id, autor, texto, url (https) }.
//   citados     [{ nombre, piezas: [ids] }]: a quién cita el debate.
//   preguntas   [{ id, pieza, disputa, dice?, opciones: 4 × { texto, de (un paradigma), pieza? } }],
//               cada opción de un paradigma distinto. «pieza» es la cita de origen de esa frase; si
//               no está, la primera del origen de su paradigma.
//   creencia    { dice, otro, nose }: la pregunta de con quién crees que has estado.
//   taller      { dice, movio: { rotulo, piezas: [ids] } }: la entrada a la vuelta 2.
//   cierre      { dice?, vale: { pieza, opciones: 2 a 4 textos }, paraque: { pieza, nota? } }.
//   fuentes     [{ nombre, url (https), sostiene }].
//   Opcionales: rotulos (los nombres de las dos vueltas, dos textos), sugerencias (para la caja de 42) y
//   autoria (quién escribió qué: la portada lo dice aunque un destino cambie el avisoGuion).
export function revisarVueltas(c) {
  const fallos = [];
  const pide = (cond, msg) => { if (!cond) fallos.push(msg); };
  const texto = (t, donde) => pide(typeof t === 'string' && t.trim().length > 0, `${donde}: texto vacío`);
  const lista = (l) => (Array.isArray(l) ? l : []);
  const nodo = (o) => (o && typeof o === 'object' ? o : {});
  pide(/^[a-z0-9]+$/.test(c.id || ''), 'id: solo minúsculas y cifras');
  texto(c.titulo, 'título'); texto(c.lema, 'lema'); texto(c.avisoGuion, 'avisoGuion');
  pide(/^\d{4}-\d{2}-\d{2}$/.test(c.corte || ''), 'corte: fecha AAAA-MM-DD');
  pide(lista(c.portada).length > 0, 'falta la portada');
  lista(c.portada).forEach((t, i) => texto(t, `portada ${i + 1}`));
  const piezas = new Set();
  pide(lista(c.piezas).length > 0, 'faltan las piezas');
  lista(c.piezas).map(nodo).forEach((x, i) => {
    const dx = `pieza ${x.id || i + 1}`;
    pide(/^[a-z0-9]+$/.test(x.id || '') && !piezas.has(x.id), `${dx}: id no válido o repetido`);
    piezas.add(x.id);
    texto(x.autor, `${dx} autor`); texto(x.texto, `${dx} texto`);
    pide(/^https:\/\//.test(x.url || ''), `${dx}: url no https`);
  });
  const hay = (id, donde) => pide(piezas.has(id), `${donde}: la pieza «${id}» no existe`);
  const conduce = c.conduce || '42';
  const elenco = new Set();
  lista(c.elenco).map(nodo).forEach((a, i) => {
    pide(/^[a-z0-9]+$/.test(a.id || '') && a.id !== 'tu' && !elenco.has(a.id), `elenco ${i + 1}: id no válido o repetido`);
    elenco.add(a.id);
    texto(a.nombre, `elenco ${a.id} nombre`); texto(a.rol, `elenco ${a.id} rol`); texto(a.hace, `elenco ${a.id} hace`);
    pide(/^#[0-9a-f]{6}$/i.test(a.color || ''), `elenco ${a.id}: color #rrggbb`);
  });
  pide(elenco.has(conduce), `conduce: «${conduce}» no está en el elenco`);
  const paradigmas = lista(c.elenco).map(nodo).filter((a) => a.id !== conduce);
  const ids = new Set(paradigmas.map((a) => a.id));
  pide(paradigmas.length >= 2, 'hacen falta al menos dos paradigmas');
  paradigmas.forEach((a) => {
    texto(a.sostiene, `paradigma ${a.id} sostiene`);
    pide(lista(a.origen).length > 0, `paradigma ${a.id}: sin origen`);
    lista(a.origen).forEach((id) => hay(id, `paradigma ${a.id} origen`));
    const contra = [].concat(a.contra || []);
    pide(contra.length > 0 && contra.every((x) => ids.has(x) && x !== a.id), `paradigma ${a.id}: «contra» debe nombrar a otro paradigma`);
  });
  pide(lista(c.citados).length > 0, 'faltan los citados');
  lista(c.citados).map(nodo).forEach((x, i) => { texto(x.nombre, `citado ${i + 1} nombre`); pide(lista(x.piezas).length > 0, `citado ${i + 1}: sin piezas`); lista(x.piezas).forEach((id) => hay(id, `citado ${i + 1}`)); });
  const preguntas = new Set();
  pide(lista(c.preguntas).length > 0, 'faltan las preguntas');
  lista(c.preguntas).map(nodo).forEach((q, qi) => {
    const dq = `pregunta ${q.id || qi + 1}`;
    pide(/^[a-z0-9]+$/.test(q.id || '') && !preguntas.has(q.id), `${dq}: id no válido o repetido`);
    preguntas.add(q.id);
    hay(q.pieza, dq); texto(q.disputa, `${dq} disputa`);
    if ('dice' in q) texto(q.dice, `${dq} dice`);
    const ops = lista(q.opciones).map(nodo);
    pide(ops.length === OPCIONES_POR_RONDA, `${dq}: deben ser ${OPCIONES_POR_RONDA} opciones`);
    pide(new Set(ops.map((o) => o.de)).size === ops.length, `${dq}: cada opción, de un paradigma distinto`);
    ops.forEach((o, oi) => {
      texto(o.texto, `${dq} opción ${oi + 1}`);
      pide(ids.has(o.de), `${dq} opción ${oi + 1}: «${o.de}» no es un paradigma`);
      if ('pieza' in o) hay(o.pieza, `${dq} opción ${oi + 1}`);
    });
  });
  const cr = nodo(c.creencia); const ta = nodo(c.taller); const ci = nodo(c.cierre);
  texto(cr.dice, 'creencia dice'); texto(cr.otro, 'creencia otro'); texto(cr.nose, 'creencia nose');
  texto(ta.dice, 'taller dice'); texto(nodo(ta.movio).rotulo, 'taller movio rotulo');
  pide(lista(nodo(ta.movio).piezas).length > 0, 'taller movio: sin piezas');
  lista(nodo(ta.movio).piezas).forEach((id) => hay(id, 'taller movio'));
  if ('dice' in ci) texto(ci.dice, 'cierre dice');
  const vale = nodo(ci.vale); const paraque = nodo(ci.paraque);
  hay(vale.pieza, 'cierre vale'); hay(paraque.pieza, 'cierre paraque');
  pide(lista(vale.opciones).length >= 2 && lista(vale.opciones).length <= MAX_ELEGIBLES, `cierre vale: entre 2 y ${MAX_ELEGIBLES} opciones`);
  lista(vale.opciones).forEach((t, i) => texto(t, `cierre vale opción ${i + 1}`));
  if ('nota' in paraque) texto(paraque.nota, 'cierre paraque nota');
  if ('rotulos' in c) pide(lista(c.rotulos).length === 2 && c.rotulos.every((t) => typeof t === 'string' && t.trim()), 'rotulos: dos textos, uno por vuelta');
  pide(lista(c.fuentes).length > 0, 'sin fuentes');
  lista(c.fuentes).map(nodo).forEach((f, fi) => {
    pide(/^https:\/\//.test(f.url || '') && typeof f.sostiene === 'string', `fuente ${fi + 1}: url no https o sin «sostiene»`);
    texto(f.nombre, `fuente ${fi + 1} nombre`); texto(f.sostiene, `fuente ${fi + 1} sostiene`);
  });
  if ('autoria' in c) texto(c.autoria, 'autoria');
  return fallos;
}
