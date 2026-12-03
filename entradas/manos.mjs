// manos.mjs — manejar el juego con los dedos, con el reconocedor de gestos de MediaPipe.
//
//   de uno a cuatro dedos en alto, medio segundo   marca esa opción (el pulgar no cuenta)
//   cerrar el puño                                 la sella (responde)
//   quitar la mano                                 la suelta
//   pulgar arriba                                  seguir
//
// Tras cada acción hay una pausa y hay que deshacer el gesto antes de la siguiente.
//
// El motor (15 MB) y el modelo no van dentro de la página: se piden al encender, de la carpeta
// terceros/mediapipe/ que acompaña a la página, nunca de fuera. Por eso esta entrada pide que la
// página esté servida (no vale el doble clic) y que el sitio deje usar WebAssembly (hay anfitriones que lo cortan).
// La idea de contar dedos y de leer el puño viene de los tutoriales de «Fun With Computer Vision», de collidingScopes;
// el código es propio y usa una versión del motor dos años posterior.

import { el } from '../nucleo/dom.mjs';
import { hayApiDeCamara, crearVisor, crearRegistro, encenderCamara, apagarCamara, SIN_CAMARA } from './camara.mjs';

export const MANOS = {
  margen: 1.15,      // un dedo está en alto si su punta queda este tanto más lejos de la muñeca que su nudillo medio
  confianza: 0.5,    // puntuación mínima para creerse un gesto del clasificador
  tMarca: 500,       // ms con la misma cuenta de dedos para marcar
  tGesto: 350,       // ms con el puño o el pulgar para que cuenten
  tSuelta: 600,      // ms sin mano para soltar la marca
  pausa: 1200,       // ms sin hacer caso a nada tras una acción
  rearme: 300,       // ms sin puño ni pulgar que hacen falta antes de la siguiente
  cadaMs: 66,        // cada cuánto se mira un fotograma
};

export const MOTOR_DE_MANOS = { carpeta: 'terceros/mediapipe/', biblioteca: 'vision_bundle.mjs', cargador: 'wasm/vision_wasm_internal.js', binario: 'wasm/vision_wasm_internal.wasm', modelo: 'gesture_recognizer.task' };

// Punta y nudillo medio de índice, corazón, anular y meñique, en la numeración de 21 puntos de MediaPipe.
const DEDOS = [[8, 6], [12, 10], [16, 14], [20, 18]];

// Cuántos dedos hay en alto, de 0 a 4, sin contar el pulgar. Se mide contra la muñeca, no contra
// «arriba», para que valga con la mano ladeada. null si no hay mano.
export function dedosEnAlto(puntos, margen = MANOS.margen, aspecto = 1) {
  if (!puntos || puntos.length < 21) return null;
  const m = puntos[0];
  const lejos = (p) => Math.hypot((p.x - m.x) * aspecto, p.y - m.y, (p.z || 0) - (m.z || 0));
  return DEDOS.filter(([punta, nudillo]) => lejos(puntos[punta]) > lejos(puntos[nudillo]) * margen).length;
}

// De lo que devuelve el reconocedor a lo que entiende el lector: dedos, gesto y su puntuación.
export function leerMano(resultado, margen = MANOS.margen) {
  const mundo = resultado && resultado.worldLandmarks && resultado.worldLandmarks[0];
  const imagen = resultado && resultado.landmarks && resultado.landmarks[0];
  // Los puntos «de mundo» van en metros y no dependen de la forma de la imagen; los de imagen sí (4:3).
  const dedos = mundo ? dedosEnAlto(mundo, margen) : dedosEnAlto(imagen, margen, 4 / 3);
  const mejor = resultado && resultado.gestures && resultado.gestures[0] && resultado.gestures[0][0];
  return { dedos, gesto: mejor ? mejor.categoryName : null, puntuacion: mejor ? mejor.score : 0, puntos: imagen || null };
}

// El lector: recibe, fotograma a fotograma, lo que se ve de la mano, y decide qué intención emitir.
// No sabe nada de cámaras ni de modelos; el tiempo se le da desde fuera.
export function crearLectorDeManos(intenciones, ajustes = MANOS) {
  let cuenta = null; let desdeCuenta = 0;   // dedos que se ven y desde cuándo
  let rechazada = null;                     // cuenta que el juego no quiso marcar: no se insiste
  let orden = null; let desdeOrden = 0;     // 'sellar' (puño) o 'seguir' (pulgar) y desde cuándo
  let sinManoDesde = null; let libreDesde = null; let pausaHasta = 0; let armado = true;

  const informe = (fase, progreso = 0) => ({ fase, progreso: Math.max(0, Math.min(1, progreso)), dedos: cuenta });
  const descansa = (t) => { pausaHasta = t + ajustes.pausa; armado = false; libreDesde = null; orden = null; cuenta = null; rechazada = null; };

  return {
    alimentar({ dedos, gesto, puntuacion }, t) {
      const hayMano = dedos !== null && dedos !== undefined;
      const creo = hayMano && puntuacion >= ajustes.confianza ? gesto : null;
      const ahora = creo === 'Thumb_Up' ? 'seguir' : (creo === 'Closed_Fist' && dedos === 0 ? 'sellar' : null);
      if (t < pausaHasta) return informe('pausa');
      if (!armado) {
        if (ahora === null) { if (libreDesde === null) libreDesde = t; if (t - libreDesde >= ajustes.rearme) armado = true; } else libreDesde = null;
        if (!armado) return informe('rearmando');
      }

      if (!hayMano) {
        cuenta = null; orden = null; rechazada = null;
        if (sinManoDesde === null) sinManoDesde = t;
        if (intenciones.marcada() !== null) {
          if (t - sinManoDesde < ajustes.tSuelta) return informe('marcada');
          intenciones.soltar();
        }
        return informe('sin-mano');
      }
      sinManoDesde = null;

      // Las órdenes: puño para sellar, pulgar arriba para seguir.
      if (ahora !== orden) { orden = ahora; desdeOrden = t; }
      if (orden === 'sellar' && intenciones.marcada() === null) return informe('viendo');
      if (orden) {
        const llevo = t - desdeOrden;
        if (llevo < ajustes.tGesto) return informe(orden === 'sellar' ? 'sellando' : 'siguiendo', llevo / ajustes.tGesto);
        if (orden === 'sellar') intenciones.sellar(); else intenciones.seguir();
        descansa(t);
        return informe('pausa', 1);
      }

      // Los dedos: la misma cuenta, de 1 a 4, un momento seguido. Al cerrar el puño la cuenta pasa
      // por 3, 2 y 1, pero ninguna dura lo bastante para mover la marca.
      if (dedos !== cuenta) { cuenta = dedos; desdeCuenta = t; rechazada = null; }
      const marcada = intenciones.marcada();
      if (dedos >= 1 && dedos <= 4 && dedos !== marcada && dedos !== rechazada) {
        const llevo = t - desdeCuenta;
        if (llevo < ajustes.tMarca) return informe('apuntando', llevo / ajustes.tMarca);
        if (!intenciones.marcar(dedos)) rechazada = dedos;
      }
      return informe(intenciones.marcada() !== null ? 'marcada' : 'viendo');
    },
  };
}

const TEXTO_MANOS = {
  'sin-mano': 'Enseña la mano a la cámara.',
  viendo: 'Te veo. De uno a cuatro dedos para marcar; pulgar arriba para seguir.',
  apuntando: 'Aguanta…',
  marcada: 'Marcada. Cierra el puño para sellar; quita la mano y se suelta.',
  sellando: 'Puño: sellando…',
  siguiendo: 'Pulgar arriba: siguiendo…',
  pausa: 'Hecho.',
  rearmando: 'Abre la mano un momento.',
};

// Por qué no se pueden usar las manos aquí, o null si se puede intentar.
export function pegaDeManos() {
  if (location.protocol === 'file:') return 'Con doble clic no se pueden usar las manos: el motor hay que servirlo. Arranca «node servir.mjs» y abre la dirección que dice.';
  try { new WebAssembly.Module(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])); } catch (_) { return 'Este sitio no deja usar WebAssembly, y el motor de manos lo necesita.'; }
  return null;
}

// La parte que toca el navegador: el interruptor, la cámara, el motor y el visor.
export function conectarManos(intenciones, contexto) {
  if (!hayApiDeCamara()) return null;
  const ajustes = contexto.ajustes(MANOS);
  const base = new URL(MOTOR_DE_MANOS.carpeta, location.href).href;
  let visor = null; let flujo = null; let reloj = null; let reconocedor = null; let lector = null;
  let fase = 'apagada'; let motivo = null; let lienzo = null; let cifra = null; let registro = null; let ultimaMuestra = 0;

  const salida = { marcada: () => intenciones.marcada() };
  ['marcar', 'sellar', 'soltar', 'seguir'].forEach((nombre) => {
    salida[nombre] = (...a) => { const r = intenciones[nombre](...a); if (registro) registro.apunta(nombre, { n: a[0], vale: Boolean(r) }); return r; };
  });

  const interruptor = contexto.interruptor('manos', 'Dedos', 'Manejar el juego con los dedos ante la cámara (MediaPipe)',
    () => { if (visor) apagar(); else encender(); });

  function nopuede(porque) {
    fase = 'no-se-puede'; motivo = porque;
    if (visor) { visor.fase('sin-camara'); visor.dice(porque + ' El juego sigue con el teclado.'); }
    return false;
  }

  // Carga el motor y el modelo de la carpeta que acompaña a la página. Nada sale de este sitio.
  async function cargaMotor() {
    const hay = async (fichero) => { try { return (await fetch(base + fichero, { method: 'HEAD' })).ok; } catch (_) { return false; } };
    if (!(await hay(MOTOR_DE_MANOS.biblioteca)) || !(await hay(MOTOR_DE_MANOS.binario))) throw new Error('Falta el motor de manos (terceros/mediapipe/).');
    if (!(await hay(MOTOR_DE_MANOS.modelo))) throw new Error('Falta el modelo de gestos. En la carpeta del repo: «node terceros/traer-modelo.mjs».');
    const mp = await import(base + MOTOR_DE_MANOS.biblioteca);
    const ficheros = { wasmLoaderPath: base + MOTOR_DE_MANOS.cargador, wasmBinaryPath: base + MOTOR_DE_MANOS.binario };
    const crea = (delegado) => mp.GestureRecognizer.createFromOptions(ficheros, {
      baseOptions: { modelAssetPath: base + MOTOR_DE_MANOS.modelo, delegate: delegado }, runningMode: 'VIDEO', numHands: 1,
    });
    try { return await crea('GPU'); } catch (_) { return crea('CPU'); } // sin tarjeta gráfica que valga, a mano
  }

  function dibuja(puntos) {
    const c = lienzo.getContext('2d');
    c.clearRect(0, 0, lienzo.width, lienzo.height);
    if (!puntos) return;
    c.fillStyle = '#FFA500';
    puntos.forEach((p) => { c.beginPath(); c.arc((1 - p.x) * lienzo.width, p.y * lienzo.height, 3, 0, 6.3); c.fill(); }); // en espejo
  }

  function paso() {
    const video = visor && visor.video;
    if (!video || video.readyState < 2 || !reconocedor) return;
    let mano;
    try { mano = leerMano(reconocedor.recognizeForVideo(video, performance.now()), ajustes.margen); } catch (e) {
      para(); nopuede('El motor de manos ha fallado: ' + String((e && e.message) || e).slice(0, 80) + '.'); return;
    }
    const info = lector.alimentar(mano, performance.now());
    fase = info.fase;
    visor.fase(info.fase);
    visor.dice(TEXTO_MANOS[info.fase] || '');
    visor.progreso(info.progreso);
    cifra.textContent = mano.dedos === null ? '' : String(mano.dedos);
    dibuja(mano.puntos);
    if (!registro) return;
    visor.numeros('dedos ' + (mano.dedos === null ? '—' : mano.dedos) + '  ' + (mano.gesto || '—') + ' ' + mano.puntuacion.toFixed(2) + '\n' + info.fase);
    const t = performance.now();
    if (t - ultimaMuestra > 500) { ultimaMuestra = t; registro.apunta('muestra', { dedos: mano.dedos, gesto: mano.gesto, p: Number(mano.puntuacion.toFixed(2)), fase: info.fase }); }
  }

  async function encender() {
    if (visor) return false;
    registro = contexto.ajuste ? crearRegistro() : null;
    if (registro) registro.apunta('ajustes', ajustes);
    const mio = crearVisor({ ajuste: contexto.ajuste, registro });
    visor = mio;
    lienzo = el('canvas', { class: 'visor-puntos', width: '320', height: '240', 'aria-hidden': 'true' });
    cifra = el('span', { class: 'visor-cifra', 'aria-hidden': 'true' });
    visor.capa.append(lienzo, cifra);
    interruptor.setAttribute('aria-pressed', 'true');
    contexto.toma('camara', apagar);
    motivo = null;

    // Primero lo que no necesita permiso: si aquí no puede funcionar, no se pide la cámara.
    const pega = pegaDeManos();
    if (pega) return nopuede(pega);
    visor.fase('pidiendo');
    visor.dice('Cargando el motor de manos (15 MB)…');
    let motor;
    try { motor = await cargaMotor(); } catch (e) { if (visor !== mio) return false; return nopuede(String((e && e.message) || e)); }
    if (visor !== mio) { motor.close(); return false; }
    reconocedor = motor;

    const abierto = await encenderCamara(mio, pierde);
    if (visor !== mio) { apagarCamara(abierto, pierde); return false; }
    if (!abierto) { fase = 'sin-camara'; motivo = 'sin cámara'; return false; }
    flujo = abierto;
    lector = crearLectorDeManos(salida, ajustes);
    reloj = setInterval(paso, ajustes.cadaMs);
    return true;
  }

  function para() {
    if (reloj) clearInterval(reloj);
    reloj = null;
    apagarCamara(flujo, pierde);
    flujo = null; lector = null;
    if (reconocedor) { try { reconocedor.close(); } catch (_) { /* ya estaba cerrado */ } }
    reconocedor = null;
    if (visor) visor.video.srcObject = null;
    intenciones.soltar();
  }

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

  return { encender, apagar, estado: () => ({ encendida: Boolean(flujo), fase, motivo }) };
}
