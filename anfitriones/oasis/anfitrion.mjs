// anfitrion.mjs — el juego dentro de Oasis: vive en /game-assets/<id>/, metido en un iframe.
//
// Los puntos se mandan con un formulario a /games/submit-score, como los demás juegos de Oasis.
// 42 responde con el guion de la página; el 42 del nodo es una segunda voz que solo funciona si
// ese Oasis ofrece POST /games/ai (hoy, solo el perfil «propuesta» del simulador).
// El marcado que necesita (el enlace de vuelta y el formulario) está en anfitrion.html.

import { parrafo } from '../../nucleo/dom.mjs';

export function crearAnfitrion({ C, motor, guion }) {
  // Abierto de otra forma (fichero suelto, vista previa) no hay Oasis a quien mandar nada.
  const ALOJADO = /^https?:$/.test(location.protocol) && location.pathname.indexOf('/game-assets/') === 0;
  const pantalla = document.getElementById('pantalla');
  const cajaEnvio = document.getElementById('scoreSubmit');
  const campoPuntos = document.getElementById('scoreInput');
  let sellado = false;
  if (!ALOJADO) document.getElementById('volver').hidden = true;

  // Si Oasis bloquea algo, se dice en pantalla en vez de fallar en silencio.
  document.addEventListener('securitypolicyviolation', (ev) => {
    const directiva = String(ev.violatedDirective || ev.effectiveDirective || '');
    if (directiva.indexOf('connect-src') === 0) sellado = true;
    if (directiva.indexOf('form-action') === 0 && motor.E.vista === 'final' && !pantalla.querySelector('.aviso')) {
      cajaEnvio.after(parrafo('Este Oasis ha bloqueado el envío: su política no deja que un juego mande formularios. Tu marca son ' + motor.E.puntos + ' puntos; no se ha guardado.', 'aviso'));
    }
  });

  const enSuPagina = { nota: 'Puedes preguntarle en su página:', enlace: { href: '/ai', texto: 'abrir 42' } };
  const espera = (ms) => new Promise((ok) => { setTimeout(ok, ms); });

  const nodo = {
    id: 'nodo',
    rotulo: 'Preguntar al 42 de este nodo',
    preguntar(texto) {
      return fetch('/games/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: C.id, input: texto }) })
        .then((r) => {
          if (r.status === 404) return { answer: 'Este Oasis no tiene todavía una ruta para que los juegos pregunten a 42.', ...enSuPagina };
          if (!r.ok) return { answer: '42 no ha podido responder ahora (error ' + r.status + ').', ...enSuPagina };
          return r.json().then((d) => ({ ...d, nota: d.simulada ? '42 simulada.' : '' }));
        })
        // El aviso de la política llega un instante después del fallo de la llamada.
        .catch(() => espera(60).then(() => ({
          answer: sellado
            ? 'Este Oasis sirve los juegos sellados: no pueden llamar a 42 desde dentro.'
            : 'No se ha podido llegar a 42 desde el juego.',
          ...enSuPagina,
        })));
    },
  };

  return {
    id: 'oasis',
    voces: ALOJADO ? [guion, nodo] : [guion],
    pintaFinal(hoja) {
      // registro.json lo da por no puntuable (destino.mjs lo pone en C): sin formulario, y se dice.
      if (C.puntuable === false) { hoja.append(parrafo('En Oasis, este juego no guarda puntuaciones.', 'tenue')); return; }
      campoPuntos.value = String(motor.E.puntos);
      hoja.append(cajaEnvio);
      cajaEnvio.hidden = !ALOJADO;
      if (!ALOJADO) hoja.append(parrafo('Abierto fuera de Oasis: la puntuación no se envía a ningún sitio.', 'tenue'));
    },
    alReiniciar() {
      document.body.append(cajaEnvio);
      cajaEnvio.hidden = true;
    },
  };
}
