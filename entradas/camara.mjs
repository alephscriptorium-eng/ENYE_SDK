// camara.mjs — lo que comparten las entradas que miran por la cámara: abrirla, decir por qué no se
// puede cuando no se puede, el visor y el registro del modo de ajuste.
//
// Que no haya cámara es un caso normal, no un fallo: el juego lo dice y sigue con el teclado.

import { el, boton } from '../nucleo/dom.mjs';

export const SIN_CAMARA = {
  'sin-api': 'Este sitio no deja usar la cámara.',
  'sin-camara': 'No hay ninguna cámara conectada.',
  'sin-permiso': 'No hay permiso para usar la cámara. Se cambia en los permisos del navegador para esta página.',
  ocupada: 'La cámara no responde. Puede que la esté usando otro programa.',
  perdida: 'La cámara se ha desconectado.',
  otro: 'No se ha podido abrir la cámara.',
};

// De un error del navegador a uno de los motivos de arriba.
export function motivoDeCamara(error) {
  const nombre = (error && error.name) || '';
  if (/^(NotFoundError|DevicesNotFoundError|OverconstrainedError)$/.test(nombre)) return 'sin-camara';
  if (/^(NotAllowedError|PermissionDeniedError|SecurityError)$/.test(nombre)) return 'sin-permiso';
  if (/^(NotReadableError|TrackStartError|AbortError)$/.test(nombre)) return 'ocupada';
  return 'otro';
}

export const hayApiDeCamara = () => typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

// Cuántas cámaras ve el navegador. null si no lo sabe decir.
export async function camarasALaVista() {
  try {
    const aparatos = await navigator.mediaDevices.enumerateDevices();
    return aparatos.filter((a) => a.kind === 'videoinput').length;
  } catch (_) { return null; }
}

// Abre la cámara o falla con un error que lleva su motivo.
export async function abrirCamara() {
  const falla = (motivo) => Object.assign(new Error(SIN_CAMARA[motivo]), { motivo });
  if (!hayApiDeCamara()) throw falla('sin-api');
  if ((await camarasALaVista()) === 0) throw falla('sin-camara');
  try {
    return await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false });
  } catch (e) { throw falla(motivoDeCamara(e)); }
}

// Lo último que ha pasado, para poder copiarlo y contarlo. Solo se guarda en memoria.
export function crearRegistro(tope = 400) {
  const lineas = [];
  const t0 = Date.now();
  return {
    apunta(que, datos) {
      lineas.push({ t: Date.now() - t0, que, ...datos });
      if (lineas.length > tope) lineas.shift();
    },
    texto: () => lineas.map((l) => JSON.stringify(l)).join('\n'),
  };
}

// El visor: la imagen en espejo, una capa encima para lo que cada entrada pinte, una barra de
// progreso y una línea de estado. En modo de ajuste enseña además los números y deja copiar el registro.
export function crearVisor({ ajuste = false, registro = null, nota = 'La imagen no sale de esta página.' } = {}) {
  const video = el('video', { playsinline: '' });
  video.muted = true;
  const capa = el('div', { class: 'visor-capa' });
  const relleno = el('span');
  const estado = el('p', { class: 'visor-estado', role: 'status' });
  const numeros = ajuste ? el('pre', { class: 'visor-datos' }) : null;
  const copia = ajuste && registro ? el('textarea', { class: 'visor-copia', readonly: '', rows: '3', 'aria-label': 'Registro para copiar', hidden: '' }) : null;
  const copiar = copia ? boton('Copiar registro', 'visor-boton', () => {
    copia.value = registro.texto();
    copia.hidden = false;
    copia.select();
    const hecho = () => { copiar.textContent = 'Copiado'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copia.value).then(hecho, () => {});
  }) : null;
  const raiz = el('aside', { class: 'visor' + (ajuste ? ' con-ajuste' : ''), 'aria-label': 'Cámara' },
    el('div', { class: 'visor-imagen' }, video, capa), el('div', { class: 'visor-progreso' }, relleno),
    estado, numeros, copiar, copia, nota ? el('p', { class: 'visor-nota' }, nota) : null);
  document.body.append(raiz);
  document.body.classList.add('con-camara');
  const base = raiz.className;
  return {
    raiz, video, capa,
    dice(texto) { estado.textContent = texto; },
    fase(nombre) { raiz.className = base + ' fase-' + nombre; },
    progreso(p) { relleno.style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + '%'; },
    numeros(texto) { if (numeros) numeros.textContent = texto; },
    cerrar() { raiz.remove(); document.body.classList.remove('con-camara'); },
  };
}

// Enciende la cámara dentro de un visor. Devuelve el flujo, o null si no se pudo: el visor dice por qué.
export async function encenderCamara(visor, alPerderla) {
  visor.fase('pidiendo');
  visor.dice('Pidiendo permiso para la cámara…');
  let flujo;
  try { flujo = await abrirCamara(); } catch (e) {
    visor.fase('sin-camara');
    visor.dice((SIN_CAMARA[e.motivo] || SIN_CAMARA.otro) + ' El juego sigue con el teclado.');
    return null;
  }
  // Si la desenchufan a media partida, el navegador da la pista por acabada.
  flujo.getVideoTracks().forEach((pista) => { pista.addEventListener('ended', alPerderla); });
  visor.video.srcObject = flujo;
  try { await visor.video.play(); } catch (_) { /* el navegador ya lo reproducirá */ }
  return flujo;
}

export function apagarCamara(flujo, alPerderla) {
  if (!flujo) return;
  flujo.getTracks().forEach((pista) => { pista.removeEventListener('ended', alPerderla); pista.stop(); });
}
