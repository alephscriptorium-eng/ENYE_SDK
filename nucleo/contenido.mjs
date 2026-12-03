// contenido.mjs — la revisión que tiene que pasar un pack antes de construirse.
//
// El contenido de un juego se escribe aparte, en JSON, para poder llevarlo también a otros sitios
// (un examen de School, intercambios para 42, otra lengua) sin tocar el juego.

const TONOS = new Set(['ok', 'no', 'ojo']);
const OPCIONES_POR_RONDA = 4; // las que caben en las teclas 1–4 y las que pide un examen de School

export function revisar(c) {
  if (c && c.tipo === 'recorridos') return revisarRecorridos(c);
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
