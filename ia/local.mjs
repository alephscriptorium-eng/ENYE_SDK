// local.mjs — 42 con un modelo de este equipo: la voz que pregunta al servidor que sirvió la página.
//
// `node servir.mjs` con OLLAMA_MODEL definido monta ia/cuarentaydos.mjs en /42. Esta es la otra
// mitad, la que va dentro de la página: mira si ese servidor tiene modelo y, si lo tiene, ofrece
// un botón más junto al guion. Solo mira cuando la página viene de este mismo equipo (localhost):
// con doble clic o en un alojamiento estático no pide nada y el botón no sale.
//
// Las direcciones son relativas a la página: nunca sale del sitio que la sirvió. La dirección de
// Ollama y el nombre del modelo viven en el servidor; aquí solo llega el nombre, para decirlo.

const EQUIPO = ['localhost', '127.0.0.1', '[::1]'];
const AVISO_MODELO = 'Nadie ha comprobado esta respuesta.';

// `pedir` es fetch, o lo que haga de fetch en una prueba; `base`, dónde cuelga /42.
export function crearVozLocal({ pack, modelo, pedir, base = '' }) {
  return {
    id: 'local',
    rotulo: 'Preguntar al modelo de este equipo',
    preguntar(texto) {
      return pedir(base + '42', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pack, input: texto }) })
        .then((r) => {
          if (!r.ok) return { answer: '42 no ha podido responder ahora (error ' + r.status + ').', nota: '' };
          return r.json().then((d) => ({
            ...d,
            nota: d.source === 'model' ? 'Modelo en vivo (' + modelo + '). ' + AVISO_MODELO
              : d.warning ? 'El modelo no ha respondido: esto es el guion.' : '',
          }));
        })
        .catch(() => ({ answer: 'No se ha podido llegar al servidor de este equipo.', nota: '' }));
    },
  };
}

// Resuelve con la voz, o con null si no hay a quién preguntar. Nunca falla.
export function buscarVozLocal(pack, { sitio = location, pedir = (u, o) => fetch(u, o) } = {}) {
  if (!/^https?:$/.test(sitio.protocol) || !EQUIPO.includes(sitio.hostname)) return Promise.resolve(null);
  return pedir('42/estado')
    .then((r) => (r.ok ? r.json() : null))
    .then((e) => (e && e.modelo ? crearVozLocal({ pack, modelo: e.modelo, pedir }) : null))
    .catch(() => null);
}
