// guion.mjs — 42 de guion: responde solo con lo aprobado, sin modelo y sin red.
//
// Cómo responde:
//   1. El pack trae intercambios pregunta-respuesta ya aprobados: { question, answer, tags, rating, lang }.
//   2. Ante una pregunta, se ordenan por parecido. Si el mejor es casi idéntico (parecido ≥ 0,92)
//      se devuelve su respuesta tal cual.
//   3. Si no, se devuelve la aprobada más parecida (parecido ≥ 0,35) y se dice que lo es. Quien
//      tenga un modelo le pasa esas mismas como contexto, con la orden de no inventar más allá.
//
// El parecido es por palabras compartidas, sin tildes ni palabras vacías del castellano; una
// pregunta de una sola palabra nunca da respuesta directa salvo que sea idéntica.
//
// Procedencia: la forma del intercambio, los dos umbrales y el orden de los pasos se tomaron de
// cómo responde el 42 de Oasis, de donde nació este juego. Está contado, con sus fuentes, en
// anfitriones/oasis/LEEME.md. Aquí no hay código suyo ni hace falta Oasis para nada.
//
// Son funciones puras: el mismo fichero corre en el servidor y dentro de la página.

export const RESPUESTA_DIRECTA = 0.92;
export const CONTEXTO_MINIMO = 0.35;
export const MAX_ENTRADA = 5000;
const PESO_VALORACION = 0.03;

const VACIAS = new Set(('que cual cuales como cuando donde quien quienes ' +
  'los las del una uno unos unas por para con sin sobre entre esta este esto estos estas ese esa eso ' +
  'hay son ser estan era fue han has hace mas menos muy tambien pero porque puede pueden ' +
  'podre podra podran puedo tendra tendran sera seran tiene tienen dice the and').split(' '));

export const normalizar = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}+/gu, '')
  .replace(/[^\p{L}\p{N}\s]+/gu, ' ').replace(/\s+/g, ' ').trim();

export const terminos = (s) => [...new Set(normalizar(s).split(' ').filter((t) => t.length > 2 && !VACIAS.has(t)))];

export const recorta = (s, n) => String(s || '').slice(0, n);

export function ordenar(pregunta, intercambios, k = 5) {
  const quiero = normalizar(pregunta);
  const ts = terminos(pregunta);
  if (!ts.length) return [];
  const puntuados = [];
  for (const ex of intercambios) {
    const enPregunta = normalizar(ex.question);
    const texto = `${enPregunta} ${normalizar(ex.answer)}`;
    const aciertos = ts.filter((t) => texto.includes(t)).length;
    if (!aciertos) continue;
    const exacta = enPregunta === quiero;
    const parecido = exacta ? 1 : aciertos / ts.length;
    const enTitulo = ts.filter((t) => enPregunta.includes(t)).length;
    const nota = parecido + PESO_VALORACION * (Number(ex.rating) || 0) + (exacta ? 1 : 0) + 0.001 * enTitulo;
    puntuados.push({ ...ex, parecido, exacta, nota });
  }
  puntuados.sort((a, b) => b.nota - a.nota);
  return puntuados.filter((x) => x.parecido >= CONTEXTO_MINIMO).slice(0, k);
}

// Lo que el guion sabe de una pregunta: los intercambios cercanos, el mejor y si basta para responder tal cual.
export function buscar(entrada, intercambios) {
  const pregunta = recorta(entrada, MAX_ENTRADA).trim();
  if (!pregunta) throw new Error('empty_input');
  const cercanos = ordenar(pregunta, intercambios);
  const mejor = cercanos[0] || null;
  const directa = Boolean(mejor && (mejor.exacta || (mejor.parecido >= RESPUESTA_DIRECTA && terminos(pregunta).length >= 2)));
  return { pregunta, cercanos, mejor, directa };
}

export const SIN_RESPUESTA = 'No tengo nada aprobado sobre eso. Aquí solo sé lo que está en los intercambios del pack.';

// La respuesta del guion, con la misma forma que da cualquier voz de 42.
export function responderConGuion(entrada, intercambios) {
  const { mejor, directa } = buscar(entrada, intercambios);
  // Si el intercambio dice quién lo responde (un agente del elenco), se dice también.
  const quien = mejor && mejor.quien ? { quien: mejor.quien } : {};
  if (directa) return { answer: mejor.answer, source: 'trained', similarity: mejor.parecido, matched: mejor.question, ...quien };
  if (mejor) return { answer: mejor.answer, source: 'closest', similarity: mejor.parecido, matched: mejor.question, ...quien };
  return { answer: SIN_RESPUESTA, source: 'none', similarity: 0, matched: null };
}

// La voz «guion» de 42, lista para la página.
export function crearGuion(intercambios) {
  return {
    id: 'guion',
    rotulo: 'Preguntar a 42',
    nota: 'Guion dentro de la página: no sale nada de aquí.',
    preguntar: (texto) => Promise.resolve().then(() => responderConGuion(texto, intercambios)),
  };
}
