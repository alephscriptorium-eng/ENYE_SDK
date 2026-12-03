// voz.mjs — manejar el juego hablando.
//
//   «uno», «dos», «tres», «cuatro»       marca esa opción
//   «sello»                              la sella (responde)
//   «suelta»                             la suelta
//   «siguiente»                          seguir
//   «pregunta» y lo que venga detrás     se lo manda a 42
//
// Usa el reconocimiento de voz del navegador. Dónde se reconoce lo decide el navegador: si puede
// hacerlo en el propio equipo se le pide así; si no, el audio sale a un servicio externo, y entonces
// la entrada no se enciende sin un sí expreso. La voz, como los gestos, marca y luego sella.
// Decir números y «siguiente» viene de un tutorial de «Fun With Computer Vision»; el código es propio.

import { el, boton } from '../nucleo/dom.mjs';
import { normalizar } from '../ia/guion.mjs';

export const VOZ = { idioma: 'es-ES', maxPalabras: 4 };

const NUMEROS = {
  uno: 1, una: 1, primera: 1, primero: 1, 1: 1, dos: 2, segunda: 2, segundo: 2, 2: 2,
  tres: 3, tercera: 3, tercero: 3, 3: 3, cuatro: 4, cuarta: 4, cuarto: 4, 4: 4,
};
const ORDENES = {
  sello: 'sellar', sella: 'sellar', sellar: 'sellar', confirmo: 'sellar', confirmar: 'sellar',
  suelta: 'soltar', soltar: 'soltar', cancela: 'soltar', cancelar: 'soltar',
  siguiente: 'seguir', sigue: 'seguir', seguir: 'seguir', continua: 'seguir', continuar: 'seguir', adelante: 'seguir',
};
const RELLENO = new Set(['la', 'el', 'opcion', 'numero', 'y', 'por', 'favor', 'respuesta', 'marca', 'marcar']);
const PALABRAS_DE_ORDEN = ['uno', 'dos', 'tres', 'cuatro', 'sello', 'suelta', 'siguiente', 'pregunta'];

// De una frase reconocida a una lista de pasos. Una frase larga, o con una palabra que no es de
// aquí, no es una orden: alguien hablando en la habitación no mueve el juego.
export function interpretar(frase) {
  const dicho = String(frase || '').trim();
  const pregunta = dicho.match(/^preg[uú]nta(?:r|le)?(?:\s+a\s+(?:42|cuarenta\s+y\s+dos))?[\s,:]+(.+)$/i);
  if (pregunta) return [{ tipo: 'preguntar', texto: pregunta[1].trim() }];
  const palabras = normalizar(dicho).split(' ').filter(Boolean);
  if (!palabras.length || palabras.length > VOZ.maxPalabras) return [];
  const pasos = [];
  for (const p of palabras) {
    if (NUMEROS[p]) pasos.push({ tipo: 'marcar', n: NUMEROS[p] });
    else if (ORDENES[p]) pasos.push({ tipo: ORDENES[p] });
    else if (!RELLENO.has(p)) return [];
  }
  return pasos;
}

const FALLO_DE_VOZ = {
  'not-allowed': 'No hay permiso para usar el micrófono.',
  'service-not-allowed': 'El navegador no deja usar el reconocimiento de voz aquí.',
  'audio-capture': 'No hay ningún micrófono conectado.',
  network: 'No se llega al servicio de voz.',
  'language-not-supported': 'Este navegador no reconoce el castellano.',
};

// La parte que toca el navegador: el interruptor, el permiso, el reconocedor y su caja.
export function conectarVoz(intenciones, contexto) {
  const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Reconocedor) return null; // el navegador no reconoce voz: no se ofrece
  let rec = null; let caja = null; let escuchando = false; let fase = 'apagada'; let local = null;

  const interruptor = contexto.interruptor('voz', 'Voz', 'Manejar el juego hablando', () => { if (caja) apagar(); else encender(); });

  // ¿Puede este navegador reconocer la voz sin sacarla del equipo?
  async function sabeEnLocal() {
    if (typeof Reconocedor.available !== 'function') return 'no';
    try {
      const r = await Reconocedor.available({ langs: [VOZ.idioma], processLocally: true });
      return r === 'available' ? 'si' : (r === 'downloadable' || r === 'downloading') ? 'descargable' : 'no';
    } catch (_) { return 'no'; }
  }

  function monta() {
    const estado = el('p', { class: 'oido-estado', role: 'status' }, 'Preparando la voz…');
    const frase = el('p', { class: 'oido-frase' });
    const acciones = el('div', { class: 'oido-acciones' });
    const raiz = el('aside', { class: 'oido', 'aria-label': 'Voz' }, estado, frase, acciones,
      el('p', { class: 'oido-ordenes' }, 'Di «uno» a «cuatro» para marcar, «sello», «suelta», «siguiente» o «pregunta» y tu pregunta.'));
    document.getElementById('pantalla').after(raiz); // una franja bajo el juego
    return { raiz, estado, frase, acciones };
  }

  function ejecuta(dicho) {
    const pasos = interpretar(dicho);
    const hecho = pasos.map((p) => {
      if (p.tipo === 'marcar') return intenciones.marcar(p.n) ? 'marcada la ' + p.n : 'la ' + p.n + ' no se puede marcar ahora';
      if (p.tipo === 'preguntar') return intenciones.preguntar(p.texto) ? 'preguntado a 42' : '42 solo escucha al cerrar cada nivel';
      return intenciones[p.tipo]() ? p.tipo : 'nada que ' + p.tipo;
    });
    caja.frase.textContent = 'He oído «' + dicho + '»: ' + (hecho.length ? hecho.join(', ') + '.' : 'no es una orden.');
  }

  function para(porque) {
    escuchando = false;
    if (rec) { rec.onend = null; rec.onerror = null; rec.onresult = null; try { rec.abort(); } catch (_) { /* ya estaba parado */ } }
    rec = null;
    if (porque && caja) { fase = 'no-se-puede'; caja.raiz.className = 'oido fase-fallo'; caja.estado.textContent = porque + ' El juego sigue con el teclado.'; }
  }

  function escucha(enLocal) {
    caja.acciones.textContent = '';
    rec = new Reconocedor();
    rec.lang = VOZ.idioma; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    if (enLocal) rec.processLocally = true;
    // Unas pocas palabras con peso, para que «sello» no acabe en «cielo». No todos los navegadores lo tienen.
    try { if (window.SpeechRecognitionPhrase) rec.phrases = PALABRAS_DE_ORDEN.map((p) => new window.SpeechRecognitionPhrase(p, 5)); } catch (_) { /* sin refuerzo */ }
    const donde = enLocal ? 'La voz se reconoce en este equipo.' : 'La voz se reconoce en un servicio externo.';
    rec.onstart = () => { fase = 'escuchando'; caja.raiz.className = 'oido fase-escuchando'; caja.estado.textContent = 'Escuchando. ' + donde; };
    rec.onresult = (ev) => {
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const dicho = ev.results[i][0].transcript.trim();
        if (ev.results[i].isFinal) ejecuta(dicho); else caja.frase.textContent = '… ' + dicho;
      }
    };
    rec.onerror = (ev) => { if (FALLO_DE_VOZ[ev.error]) para(FALLO_DE_VOZ[ev.error]); }; // «no-speech» y «aborted» no son fallos
    // El navegador corta la escucha cada poco: se vuelve a arrancar mientras siga encendida.
    rec.onend = () => { if (escuchando) setTimeout(() => { if (escuchando && rec) { try { rec.start(); } catch (_) { /* ya está en marcha */ } } }, 250); };
    escuchando = true;
    try { rec.start(); } catch (_) { para('No se ha podido arrancar el reconocimiento de voz.'); }
  }

  async function encender() {
    if (caja) return false;
    const mia = monta();
    caja = mia;
    interruptor.setAttribute('aria-pressed', 'true');
    local = await sabeEnLocal();
    if (caja !== mia) return false; // se apagó mientras tanto
    if (local === 'si') { escucha(true); return true; }
    // El audio saldría del equipo: no se enciende sin un sí.
    fase = 'pidiendo';
    caja.estado.textContent = 'En este navegador, para reconocer la voz el audio se manda a un servicio externo.'
      + (local === 'descargable' ? ' Puede hacerlo en el equipo si se descarga el idioma en los ajustes del navegador.' : '');
    caja.acciones.append(boton('Encender así', 'oido-boton', () => escucha(false)), boton('No', 'oido-boton', apagar));
    return true;
  }

  function apagar() {
    para(null);
    fase = 'apagada';
    if (caja) caja.raiz.remove();
    caja = null;
    interruptor.setAttribute('aria-pressed', 'false');
  }

  return { encender, apagar, estado: () => ({ encendida: escuchando, fase, local }) };
}
