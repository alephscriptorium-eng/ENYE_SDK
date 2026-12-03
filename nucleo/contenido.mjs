// contenido.mjs — la revisión que tiene que pasar un pack antes de construirse.
//
// El contenido de un juego se escribe aparte, en JSON, para poder llevarlo también a otros sitios
// (un examen de School, intercambios para 42, otra lengua) sin tocar el juego.

const TONOS = new Set(['ok', 'no', 'ojo']);
const OPCIONES_POR_RONDA = 4; // las que caben en las teclas 1–4 y las que pide un examen de School

export function revisar(c) {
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
