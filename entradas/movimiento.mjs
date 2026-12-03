// movimiento.mjs — manejar el juego agitando la mano ante la cámara, sin modelo ni librería.
//
// La técnica es la más vieja que hay: comparar cada fotograma con el anterior y mirar dónde cambia.
// Cuatro zonas en las esquinas de la imagen, una por opción. El centro no cuenta: ahí está la cara.
//
//   agitar la mano en una esquina un momento     marca esa opción (no cuesta nada)
//   seguir agitando                              la sella (responde)
//   parar                                        la suelta
//   con la ronda resuelta, o fuera de una ronda  agitar en cualquier esquina es «seguir»
//
// Tras cada acción hay una pausa y hay que bajar la mano antes de la siguiente: una mano que no para
// no encadena respuestas. Detecta movimiento, no presencia: una mano quieta no hace nada.
//
// No usa red ni WebAssembly, así que funciona con doble clic y dentro de un anfitrión que selle
// la página con su política. La imagen se mira y se tira: no se guarda ni sale de la página.
// La idea de tocar zonas en pantalla viene de un tutorial de «Fun With Computer Vision», de collidingScopes; el código es propio.

import { el } from '../nucleo/dom.mjs';
import { hayApiDeCamara, crearVisor, crearRegistro, encenderCamara, apagarCamara, SIN_CAMARA } from './camara.mjs';

export const MOVIMIENTO = {
  ancho: 64, alto: 48,     // la imagen se mira en pequeño: sobra para saber dónde se mueve algo
  umbralPixel: 24,         // cuánto tiene que cambiar un píxel (de 0 a 255) para contar
  activa: 0.08,            // fracción de la zona que tiene que cambiar para darla por activa
  dominio: 2,              // y tiene que cambiar al menos el doble que cualquier otra
  global: 0.5,             // si cambia media imagen es la luz o la cámara, no una mano
  alfa: 0.4,               // suavizado exponencial
  hueco: 250,              // ms que una zona aguanta sin movimiento: al agitar, la mano se para al dar la vuelta
  tMarca: 500,             // ms agitando para marcar
  tSello: 1000,            // ms más para sellar
  tSeguir: 1000,           // ms agitando para seguir, cuando no hay nada que marcar
  tSuelta: 600,            // ms sin movimiento para soltar la marca
  pausa: 1200,             // ms sin hacer caso a nada tras una acción
  rearme: 300,             // ms de quietud que hacen falta antes de la siguiente
  calentamiento: 1000,     // ms al encender, mientras la cámara ajusta la luz
};

// Las zonas, en fracciones de la imagen ya puesta en espejo: 1 arriba a la izquierda, 2 arriba a la
// derecha, 3 abajo a la izquierda, 4 abajo a la derecha, tal como se ven en el visor.
export const ZONAS = [
  { x: 0, y: 0, w: 0.3, h: 0.36 }, { x: 0.7, y: 0, w: 0.3, h: 0.36 },
  { x: 0, y: 0.64, w: 0.3, h: 0.36 }, { x: 0.7, y: 0.64, w: 0.3, h: 0.36 },
];

// De un fotograma RGBA a su luminancia, un byte por píxel.
export function luminancia(rgba) {
  const n = rgba.length >> 2;
  const y = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) y[i] = (rgba[j] * 3 + rgba[j + 1] * 6 + rgba[j + 2]) / 10;
  return y;
}

// Cuánto cambia cada zona entre dos fotogramas: la fracción de sus píxeles que varía más que el umbral.
export function cambioPorZona(antes, ahora, ancho, alto, umbral = MOVIMIENTO.umbralPixel) {
  const cambia = (i) => Math.abs(ahora[i] - antes[i]) > umbral;
  let total = 0;
  for (let i = 0; i < ahora.length; i++) if (cambia(i)) total += 1;
  const zonas = ZONAS.map((z) => {
    const x0 = Math.round(z.x * ancho); const x1 = Math.round((z.x + z.w) * ancho);
    const y0 = Math.round(z.y * alto); const y1 = Math.round((z.y + z.h) * alto);
    let n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (cambia(y * ancho + x)) n += 1;
    return n / ((x1 - x0) * (y1 - y0));
  });
  return { zonas, global: total / ahora.length };
}

// El lector: recibe, fotograma a fotograma, cuánto cambia cada zona, y decide qué intención emitir.
// No sabe nada de cámaras ni de pantallas; el tiempo se le da desde fuera.
export function crearLector(intenciones, ajustes = MOVIMIENTO) {
  const suave = [0, 0, 0, 0];
  let inicio = null;       // cuándo llegó el primer fotograma
  let zona = null;         // la zona que se está agitando
  let desde = 0;           // desde cuándo
  let vista = 0;           // última vez que se vio movimiento en ella
  let modo = null;         // null: aún no ha pasado nada · 'sellar': está marcada · 'seguir': no había nada que marcar
  let quietaDesde = null;  // desde cuándo no se mueve nada
  let pausaHasta = 0;
  let armado = true;

  function zonaActiva(fracciones, global) {
    let mejor = 0; let otra = 0;
    for (let i = 0; i < 4; i++) {
      suave[i] = ajustes.alfa * fracciones[i] + (1 - ajustes.alfa) * suave[i];
      if (suave[i] > suave[mejor]) mejor = i;
    }
    for (let i = 0; i < 4; i++) if (i !== mejor && suave[i] > otra) otra = suave[i];
    if (global > ajustes.global) return null;
    return suave[mejor] >= ajustes.activa && suave[mejor] >= ajustes.dominio * otra ? mejor : null;
  }

  const informe = (fase, progreso = 0) => ({ fase, zona, progreso: Math.max(0, Math.min(1, progreso)), niveles: suave.slice() });
  const descansa = (t) => { pausaHasta = t + ajustes.pausa; armado = false; zona = null; modo = null; quietaDesde = null; };

  return {
    alimentar(fracciones, global, t) {
      if (inicio === null) inicio = t;
      const z = zonaActiva(fracciones, global);
      if (t - inicio < ajustes.calentamiento) return informe('calentando');
      if (t < pausaHasta) return informe('pausa');

      if (z === null) {
        if (quietaDesde === null) quietaDesde = t;
        const quieta = t - quietaDesde;
        if (!armado) { if (quieta >= ajustes.rearme) armado = true; return informe(armado ? 'quieta' : 'rearmando'); }
        if (zona !== null && t - vista <= ajustes.hueco) return informe(modo === 'sellar' ? 'marcada' : modo === 'seguir' ? 'siguiendo' : 'apuntando');
        if (modo === 'sellar') {
          if (quieta < ajustes.tSuelta) return informe('marcada');
          intenciones.soltar();
        }
        zona = null; modo = null;
        return informe('quieta');
      }

      quietaDesde = null;
      if (!armado) return informe('rearmando');
      if (z !== zona) {
        // Zona nueva: el reloj vuelve a empezar. Una mano que cruza la imagen no llega a marcar nada.
        if (modo === 'sellar') intenciones.soltar();
        zona = z; desde = t; modo = null;
      }
      vista = t;
      const llevo = t - desde;

      if (modo === null) {
        if (llevo < ajustes.tMarca) return informe('apuntando', llevo / ajustes.tMarca);
        modo = intenciones.marcar(zona + 1) ? 'sellar' : 'seguir';
      }
      if (modo === 'sellar') {
        const resto = llevo - ajustes.tMarca;
        if (resto < ajustes.tSello) return informe('marcada', resto / ajustes.tSello);
        intenciones.sellar();
        descansa(t);
        return informe('pausa', 1);
      }
      if (llevo < ajustes.tSeguir) return informe('siguiendo', llevo / ajustes.tSeguir);
      intenciones.seguir();
      descansa(t);
      return informe('pausa', 1);
    },
  };
}

const TEXTO_MOVIMIENTO = {
  calentando: 'Preparando la cámara…',
  quieta: 'Agita la mano en una esquina.',
  apuntando: 'Te veo. Sigue…',
  marcada: 'Marcada. Sigue agitando para sellar; para y se suelta.',
  siguiendo: 'Sigue agitando para continuar…',
  pausa: 'Hecho.',
  rearmando: 'Baja la mano un momento.',
};

// La parte que toca el navegador: el interruptor, la cámara y el visor.
export function conectarMovimiento(intenciones, contexto) {
  if (!hayApiDeCamara()) return null; // donde no hay cámara posible, no se ofrece
  const ajustes = contexto.ajustes(MOVIMIENTO);
  let flujo = null; let reloj = null; let visor = null; let lector = null; let antes = null;
  let fase = 'apagada'; let zonas = []; let registro = null; let ultimaMuestra = 0;
  const lienzo = document.createElement('canvas');
  lienzo.width = ajustes.ancho; lienzo.height = ajustes.alto;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true });

  // Las intenciones pasan por aquí para que el registro del modo de ajuste sepa cuándo salió cada una.
  const salida = {};
  ['marcar', 'sellar', 'soltar', 'seguir'].forEach((nombre) => {
    salida[nombre] = (...a) => { const r = intenciones[nombre](...a); if (registro) registro.apunta(nombre, { n: a[0], vale: Boolean(r) }); return r; };
  });

  const interruptor = contexto.interruptor('movimiento', 'Agitar', 'Manejar el juego agitando la mano ante la cámara, sin modelo',
    () => { if (visor) apagar(); else encender(); });

  function pinta(info, cambio) {
    fase = info.fase;
    visor.fase(info.fase);
    visor.dice(TEXTO_MOVIMIENTO[info.fase] || '');
    visor.progreso(info.progreso);
    zonas.forEach((z, i) => { z.classList.toggle('activa', info.zona === i); });
    if (!registro) return;
    visor.numeros('zonas  ' + info.niveles.map((v) => v.toFixed(2)).join(' ') + '\nglobal ' + cambio.global.toFixed(2) + '  ' + info.fase);
    const t = performance.now();
    if (t - ultimaMuestra > 500) {
      ultimaMuestra = t;
      registro.apunta('muestra', { zonas: info.niveles.map((v) => Number(v.toFixed(3))), global: Number(cambio.global.toFixed(3)), fase: info.fase });
    }
  }

  function paso() {
    const video = visor && visor.video;
    if (!video || video.readyState < 2) return;
    ctx.save();
    ctx.setTransform(-1, 0, 0, 1, ajustes.ancho, 0); // en espejo, como se ve uno
    ctx.drawImage(video, 0, 0, ajustes.ancho, ajustes.alto);
    ctx.restore();
    const ahora = luminancia(ctx.getImageData(0, 0, ajustes.ancho, ajustes.alto).data);
    if (antes) {
      const cambio = cambioPorZona(antes, ahora, ajustes.ancho, ajustes.alto, ajustes.umbralPixel);
      pinta(lector.alimentar(cambio.zonas, cambio.global, performance.now()), cambio);
    }
    antes = ahora;
  }

  async function encender() {
    if (visor) return false;
    registro = contexto.ajuste ? crearRegistro() : null;
    if (registro) registro.apunta('ajustes', ajustes);
    const mio = crearVisor({ ajuste: contexto.ajuste, registro });
    visor = mio;
    zonas = ZONAS.map((_, i) => el('span', { class: 'zona z' + (i + 1), 'aria-hidden': 'true' }, String(i + 1)));
    visor.capa.append(...zonas);
    interruptor.setAttribute('aria-pressed', 'true');
    contexto.toma('camara', apagar);
    const abierto = await encenderCamara(mio, pierde);
    if (visor !== mio) { apagarCamara(abierto, pierde); return false; } // se apagó mientras se pedía permiso
    if (!abierto) { fase = 'sin-camara'; return false; }
    flujo = abierto;
    lector = crearLector(salida, ajustes);
    antes = null;
    reloj = setInterval(paso, 66);
    return true;
  }

  function para() {
    if (reloj) clearInterval(reloj);
    reloj = null;
    apagarCamara(flujo, pierde);
    flujo = null; lector = null; antes = null;
    if (visor) visor.video.srcObject = null;
    intenciones.soltar();
  }

  // La cámara se ha ido sola (la han desenchufado): se dice y se deja el juego como estaba.
  function pierde() {
    para();
    fase = 'sin-camara';
    if (visor) { visor.fase('sin-camara'); visor.dice(SIN_CAMARA.perdida + ' El juego sigue con el teclado.'); }
  }

  function apagar() {
    para();
    fase = 'apagada';
    if (visor) visor.cerrar();
    visor = null;
    interruptor.setAttribute('aria-pressed', 'false');
    contexto.deja('camara', apagar);
  }

  return {
    encender, apagar,
    estado: () => ({ encendida: Boolean(flujo), fase, pistasVivas: flujo ? flujo.getTracks().filter((p) => p.readyState === 'live').length : 0 }),
  };
}
