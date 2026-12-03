// juegos.mjs — puntuaciones y salón de la fama, con las reglas de Oasis.
//
// Reglas leídas en src/models/games_model.js (idéntico en el fork y en upstream 1.4.3)
// y en test/mods/games/games.test.js de upstream:
//   · solo puntúan los juegos de una lista cerrada;
//   · la puntuación es un número finito entre 0 y 9 999 999, y se redondea;
//   · cuenta la mejor marca de cada autor;
//   · cada tablero guarda como mucho diez autores, de mayor a menor.
//
// En Oasis cada puntuación es un mensaje SSB de tipo «gameScore» y no se puede borrar.
// Aquí es una línea en un fichero JSON.

export const PUNTUACION_MAXIMA = 9999999;
export const PUESTOS_POR_TABLERO = 10;

export function validarPuntuacion(juegosPuntuables, game, score) {
  if (!juegosPuntuables.has(game)) throw new Error('invalid game');
  const n = Number(score);
  if (!Number.isFinite(n) || n < 0 || n > PUNTUACION_MAXIMA) throw new Error('invalid score');
  return Math.round(n);
}

// `mensajes` tiene la forma de un log SSB: [{ key, value: { author, timestamp, content } }]
export function salonDeLaFama(mensajes, juegosPuntuables) {
  const mejor = new Map();
  for (const m of mensajes) {
    const c = m && m.value && m.value.content;
    if (!c || c.type !== 'gameScore') continue;
    if (!juegosPuntuables.has(c.game)) continue;
    const score = Number(c.score);
    if (!Number.isFinite(score) || score < 0) continue;
    const author = m.value.author;
    const clave = `${c.game}:${author}`;
    const previa = mejor.get(clave);
    if (!previa || score > previa.score) {
      mejor.set(clave, { author, score, game: c.game, ts: m.value.timestamp || 0 });
    }
  }
  const salon = {};
  for (const juego of juegosPuntuables) salon[juego] = [];
  for (const marca of mejor.values()) salon[marca.game].push(marca);
  for (const juego of juegosPuntuables) {
    salon[juego] = salon[juego].sort((a, b) => b.score - a.score).slice(0, PUESTOS_POR_TABLERO);
  }
  return salon;
}

export function mensajeDePuntuacion({ author, game, score, ahora = Date.now() }) {
  return {
    key: `%sim-${ahora}-${Math.random().toString(36).slice(2, 10)}.sha256`,
    value: { author, timestamp: ahora, content: { type: 'gameScore', game, score } },
  };
}
