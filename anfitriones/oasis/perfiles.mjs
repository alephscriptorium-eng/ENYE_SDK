// perfiles.mjs — qué ve un juego según la versión de Oasis que lo sirve.
//
// Todo lo que hay aquí está leído del código, no supuesto:
//   upstream  · epsylon/oasis 1.4.3, commit 407d897, 20 nov 2026
//               (src/client/middleware.js, src/backend/request_guards.js)
//               Y O_SDK, el vendor de Oasis en el ecosistema, con Oasis 1.3.8 (main en 22a965f7,
//               25 oct 2026): los mismos dos ficheros dan la misma política de juegos, la misma
//               de páginas y el mismo control de peticiones. Comparado el 3 dic 2026.
//   propuesta · lo anterior más los cambios que pediríamos en un PR
//
// Hubo un tercer perfil, «fork», leído en una copia de O_SDK con Oasis 1.2.3: servía los juegos
// sin política propia y se conformaba con un Referer. Se retiró el 3 dic 2026: O_SDK ya no es así.
//
// Si upstream cambia sus cabeceras, este es el único fichero que hay que tocar.

// Política que upstream 1.4.3 pone a todo lo que sirve bajo /game-assets.
const CSP_JUEGO_143 = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob: mediastream:",
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'self'",
].join('; ');

// Lo que cambiaría la propuesta: dos directivas, nada más.
const CAMBIOS_PROPUESTA = [
  { directiva: 'form-action', antes: "'none'", despues: "'self'", para: 'que el formulario de puntuación del juego pueda enviarse' },
  { directiva: 'connect-src', antes: "'none'", despues: "'self'", para: 'que el juego pueda llamar a la ruta de IA del propio nodo' },
];
const CSP_JUEGO_PROPUESTA = CAMBIOS_PROPUESTA.reduce(
  (csp, c) => csp.replace(`${c.directiva} ${c.antes}`, `${c.directiva} ${c.despues}`), CSP_JUEGO_143);

const CABECERAS_JUEGO_143 = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'same-origin',
};

// Política de las páginas de Oasis (no clearnet). `marcos` vale true solo en GET /games/<id>.
const cspPagina143 = (marcos) => [
  "default-src 'self'",
  "script-src 'none'",
  "style-src 'self'",
  "img-src 'self'",
  "media-src 'self' blob:",
  marcos ? "frame-src 'self'" : "frame-src 'none'",
  "form-action 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ');

export const CABECERAS_PAGINA = {
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'speaker=(self)',
};

// La ruta de un juego: solo minúsculas y cifras. Fuera de este patrón, Oasis no deja incrustar el iframe.
export const RUTA_DE_JUEGO = /^\/games\/[a-z0-9]+\/?$/;
export const ID_DE_JUEGO = /^[a-z0-9]+$/;

export const PERFILES = {
  upstream: {
    id: 'upstream',
    nombre: 'O_SDK y upstream',
    base: 'Oasis 1.3.8 a 1.4.3',
    resumen: 'Los juegos van sellados: no pueden llamar a la red (connect-src) ni enviar formularios (form-action). No hay ruta de IA para juegos.',
    cspJuego: CSP_JUEGO_143,
    cabecerasJuego: CABECERAS_JUEGO_143,
    cspPagina: cspPagina143,
    guardia: 'origen',
    rutaIA: false,
  },
  propuesta: {
    id: 'propuesta',
    nombre: 'propuesta',
    base: 'Oasis 1.4.3 + PR',
    resumen: 'Lo de hoy con dos directivas abiertas al propio nodo y una ruta nueva, POST /games/ai, que pregunta a 42.',
    cspJuego: CSP_JUEGO_PROPUESTA,
    cabecerasJuego: CABECERAS_JUEGO_143,
    cspPagina: cspPagina143,
    guardia: 'origen',
    rutaIA: true,
    cambios: CAMBIOS_PROPUESTA,
  },
};

export const PERFIL_INICIAL = 'propuesta';

const MENSAJE_GUARDIA = {
  origen: () => 'Request must be addressed to this node and non-GET requests must come from its own pages.',
};

// ¿Acepta Oasis esta petición? Devuelve null si sí, o el texto del error 400 si no.
// `peticion` = { method, hostname, host, origin, referer }.
export function guardia(perfil, peticion, hostsValidos) {
  const rechazo = MENSAJE_GUARDIA[perfil.guardia](hostsValidos);
  if (!hostsValidos.includes(peticion.hostname)) return rechazo;
  if (peticion.method === 'GET' || peticion.method === 'HEAD') return null;

  // Manda Origin si existe y no es "null"; si no, Referer. Y el host debe ser exactamente el del nodo.
  const origen = peticion.origin && peticion.origin !== 'null' ? peticion.origin : peticion.referer;
  if (origen == null) return rechazo;
  try {
    const u = new URL(origen);
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') || !hostsValidos.includes(u.hostname)) return rechazo;
    if (u.host !== String(peticion.host || '')) return rechazo;
    if (u.pathname.startsWith('/blob/')) return rechazo;
  } catch { return rechazo; }
  return null;
}
