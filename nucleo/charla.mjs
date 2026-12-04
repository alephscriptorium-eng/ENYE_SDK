// charla.mjs — lo que comparten las pantallas con elenco: quién habla, qué se elige y qué se pregunta.
//
// Salió de escenario.mjs cuando el deslinde necesitó lo mismo para su niebla, que es un recorrido
// alojado. Pinta un paso de un motor de recorridos (la conversación línea a línea y, al acabar,
// qué hacer después), la lista de hasta cuatro cosas que elegir, las fuentes y la caja de preguntas
// al elenco. Como las pantallas, no decide nada: lo que se pulsa sale como intención.
//
// «R» es un motor de recorridos (nucleo/recorrido.mjs): el del pack, o el que el deslinde aloja.

import { el, rico, parrafo, boton } from './dom.mjs';

const FIABILIDAD = {
  trained: 'Respuesta del guion, igual que tu pregunta.',
  closest: 'Respuesta del guion más parecida a tu pregunta.',
  model: 'Redactada por un modelo con las respuestas del guion. Nadie la ha comprobado.',
  none: 'Sin respuesta en el guion.',
};

// «deOpcion» dice cómo se lee una opción de un paso; por defecto, su texto. «conduce» es quien
// responde cuando la respuesta no dice de quién es. «trae» pinta lo que un paso entero lleva además
// de la conversación (en un pack de recorridos, las tres capas y el cuaderno): devuelve nodos.
export function crearCharla({ R, intenciones, deOpcion = (o) => rico(o.texto), conduce = '42', trae = () => [] }) {
  let enPaso = null; // las piezas del paso que se está viendo
  let botones = [];  // lo que se puede elegir ahora, en orden
  let caja = null;   // la caja de preguntas al elenco, si está a la vista

  const seguir = () => intenciones.seguir();

  // Pasar de pantalla: una hoja limpia, lo que pinte «vista» en ella, y el foco en su título.
  function hojaNueva(vista) {
    const pantalla = document.getElementById('pantalla');
    pantalla.textContent = '';
    enPaso = null; botones = []; caja = null;
    const hoja = el('div', { class: 'hoja' });
    pantalla.append(hoja);
    vista(hoja);
    pantalla.scrollTop = 0;
    const titulo = hoja.querySelector('h1, h2');
    if (titulo) { titulo.setAttribute('tabindex', '-1'); titulo.focus({ preventScroll: true }); }
  }

  // La ficha de un agente: su inicial en un cuadro de su color.
  function avatar(a) {
    const n = el('span', { class: 'avatar', 'aria-hidden': 'true' }, a ? (a.inicial || a.nombre[0]) : 'tú');
    if (a) n.style.borderColor = a.color;
    return n;
  }
  function burbuja(quien, dice) {
    const a = quien === 'tu' ? null : R.agente(quien);
    const b = el('div', { class: 'burbuja' + (a ? '' : ' tu') }, avatar(a),
      el('div', null, el('p', { class: 'quien' }, a ? a.nombre + ' · ' + a.rol : 'Tú'), parrafo(dice, 'dice')));
    if (a) b.style.borderLeftColor = a.color;
    return b;
  }

  function opcionesDe(lista, texto) {
    const ol = el('ol', { class: 'opciones' });
    botones = lista.map((x, pos) => {
      const b = el('button', { type: 'button', class: 'opcion', 'data-pos': String(pos) },
        el('span', { class: 'tecla' }, '[' + (pos + 1) + ']'), el('span', null, texto(x)));
      b.addEventListener('click', () => { intenciones.elegir(pos + 1); });
      ol.append(el('li', null, b));
      return b;
    });
    return ol;
  }

  // ---------- un paso: la conversación y, al acabar, lo que trae y qué hacer después
  function vistaPaso(hoja) {
    const p = R.paso();
    hoja.append(el('h2', null, p.titulo));
    const charla = el('section', { class: 'charla', 'aria-label': 'Conversación', 'aria-live': 'polite' });
    if (R.E.dicho) charla.append(burbuja('tu', R.E.dicho));
    for (let i = 0; i < R.E.lineas; i++) charla.append(burbuja(p.lineas[i].quien, p.lineas[i].dice));
    const cola = el('div', { class: 'cola' });
    hoja.append(charla, cola);
    enPaso = { charla, cola };
    pintaCola();
  }

  function pintaCola() {
    const p = R.paso();
    const { cola } = enPaso;
    cola.textContent = '';
    botones = [];
    if (!R.entero()) {
      const fila = el('div', { class: 'acciones' }, boton('Sigue  [Enter]', 'accion', seguir), boton('Verlo todo', 'accion secundaria', () => R.todo()));
      cola.append(fila);
      return;
    }
    cola.append(...trae(p));
    if (p.fin) { cola.append(boton('Ver lo que te llevas', 'accion', seguir)); return; }
    cola.append(el('p', { class: 'pregunta separado' }, '¿Y ahora?'), opcionesDe(p.opciones, deOpcion));
    if (botones[0]) botones[0].focus({ preventScroll: true });
    cola.scrollIntoView({ block: 'nearest' });
  }

  function alLinea(s) {
    if (!enPaso) return;
    const p = R.paso();
    const desde = s.todo ? enPaso.charla.querySelectorAll('.burbuja:not(.tu)').length : s.i;
    for (let i = desde; i <= s.i; i++) {
      const b = burbuja(p.lineas[i].quien, p.lineas[i].dice);
      enPaso.charla.append(b);
      b.scrollIntoView({ block: 'nearest' });
    }
    pintaCola();
  }

  function alMarcar(pos) {
    botones.forEach((b, i) => {
      b.classList.toggle('marcada', i === pos);
      if (i === pos) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    if (pos !== null && botones[pos]) botones[pos].scrollIntoView({ block: 'nearest' });
  }

  // Las fuentes, plegadas: cada una con su enlace y lo que sostiene.
  function fuentesDe(lista, rotulo) {
    const fuentes = el('details', null, el('summary', null, rotulo));
    const ul = el('ul');
    lista.forEach((f) => { ul.append(el('li', null, el('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, f.nombre), el('br'), el('span', null, 'Sostiene: ' + f.sostiene + '.'))); });
    fuentes.append(ul);
    return fuentes;
  }

  // Preguntas al elenco: responde la primera voz del anfitrión, y se dice qué agente contesta.
  function cajaElenco(voces, sugerencias) {
    const seccion = el('section', { class: 'caja42', 'aria-label': 'Preguntar al elenco' }, el('h3', null, '¿Te queda algo? Pregunta al elenco'));
    const campo = el('input', { type: 'text', name: 'input', maxlength: '300', 'aria-label': 'Tu pregunta al elenco', autocomplete: 'off' });
    const form = el('form', null, campo, el('button', { type: 'submit', class: 'accion secundaria' }, 'Preguntar'));
    const salida = el('div', { class: 'respuesta42', role: 'status', 'aria-live': 'polite' });
    const pregunta = (texto, i) => preguntar(texto, voces[i || 0], salida);
    voces.slice(1).forEach((voz, i) => { form.append(boton(voz.rotulo, 'accion secundaria', () => { if (campo.value.trim()) pregunta(campo.value.trim(), i + 1); })); });
    const lista = el('div', { class: 'sugerencias' });
    (sugerencias || []).forEach((s) => { lista.append(boton(s, 'sugerencia', () => { campo.value = s; pregunta(s, 0); })); });
    form.addEventListener('submit', (ev) => { ev.preventDefault(); if (campo.value.trim()) pregunta(campo.value.trim(), 0); });
    seccion.append(form, lista, salida);
    caja = { campo, pregunta, seccion };
    return seccion;
  }

  function preguntar(texto, voz, salida) {
    salida.textContent = '';
    salida.append(el('p', { class: 'fuente' }, 'El elenco está pensando…'));
    voz.preguntar(texto).then((d) => {
      salida.textContent = '';
      const a = R.agente(d.quien || conduce);
      salida.append(burbuja(a ? a.id : conduce, d.answer));
      const nota = d.nota != null ? d.nota : (voz.nota || '');
      salida.append(el('p', { class: 'fuente' }, [FIABILIDAD[d.source] || '', nota].filter(Boolean).join(' ')));
    }).catch(() => {
      salida.textContent = '';
      salida.append(parrafo('El elenco no ha podido responder ahora.', 'texto'));
    });
  }

  // Una pregunta que llegue por una intención (voz, dictado) va a la caja que haya a la vista.
  intenciones.recibePreguntas((texto) => {
    if (!caja) return false;
    caja.campo.value = texto;
    caja.pregunta(texto, 0);
    caja.seccion.scrollIntoView({ block: 'nearest' });
    return true;
  });

  return { hojaNueva, avatar, burbuja, opcionesDe, vistaPaso, alLinea, alMarcar, fuentesDe, cajaElenco, botones: () => botones };
}
