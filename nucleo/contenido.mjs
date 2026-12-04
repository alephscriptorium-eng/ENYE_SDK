// contenido.mjs — la revisión que tiene que pasar un pack antes de construirse.
//
// El contenido de un juego se escribe aparte, en JSON, para poder llevarlo también a otros sitios
// (un examen de School, intercambios para 42, otra lengua) sin tocar el juego.

const TONOS = new Set(['ok', 'no', 'ojo']);
const OPCIONES_POR_RONDA = 4; // las que caben en las teclas 1–4 y las que pide un examen de School

export function revisar(c) {
  if (c && c.tipo === 'recorridos') return revisarRecorridos(c);
  if (c && c.tipo === 'deslinde') return revisarDeslinde(c);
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
//     «decision»       pregunta (qué se decide), consecuencias: [{ quien, dice }], una por cada miembro
//                      del elenco salvo quien conduce, y de 2 a 4 opciones. No lleva zona, ni opción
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
      elenco.forEach((id) => pide(id === c.conduce || quienes.includes(id), `${dk}: falta la consecuencia que enseña «${id}»`));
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
