// escenario.mjs — lo que se ve en un pack de recorridos. Escucha a recorrido.mjs y pinta.
//
// Es a los recorridos lo que pantallas.mjs es al juego de preguntas: no decide nada, y lo que se pulsa
// sale como intención. Pinta la conversación con el elenco línea a línea, las tres capas de un texto
// legal (icono, resumen, original) cuando un paso las trae, y el cuaderno de lo aprendido.

import { el, rico, parrafo, boton } from './dom.mjs';

const FIABILIDAD = {
  trained: 'Respuesta del guion, igual que tu pregunta.',
  closest: 'Respuesta del guion más parecida a tu pregunta.',
  model: 'Redactada por un modelo con las respuestas del guion. Nadie la ha comprobado.',
  none: 'Sin respuesta en el guion.',
};

export function crearEscenario({ motor, intenciones, anfitrion }) {
  const C = motor.C;
  const E = motor.E;
  const pantalla = document.getElementById('pantalla');
  const marcador = document.getElementById('marcador');
  let enPaso = null; // las piezas del paso que se está viendo
  let botones = [];  // lo que se puede elegir ahora, en orden
  let caja = null;   // la caja de preguntas al elenco, si está a la vista

  const seguir = () => intenciones.seguir();

  function pintaMarcador() {
    marcador.textContent = '';
    const trozos = E.vista === 'portada'
      ? ['recorridos hechos ', E.hechos.length + '/' + C.recorridos.length]
      : [motor.recorrido().perfil + ' ', '', '  paso ', String(Math.max(E.camino.length, 0)), '  cuaderno ', String(motor.cuaderno().length)];
    trozos.forEach((t, i) => { if (t) marcador.append(i % 2 ? el('b', null, t) : document.createTextNode(t)); });
  }

  function pinta(vista) {
    pantalla.textContent = '';
    enPaso = null; botones = []; caja = null;
    const hoja = el('div', { class: 'hoja' });
    pantalla.append(hoja);
    ({ portada: vistaPortada, elenco: vistaElenco, paso: vistaPaso, fin: vistaFin })[vista](hoja);
    pintaMarcador();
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
    const a = quien === 'tu' ? null : motor.agente(quien);
    const b = el('div', { class: 'burbuja' + (a ? '' : ' tu') }, avatar(a),
      el('div', null, el('p', { class: 'quien' }, a ? a.nombre + ' · ' + a.rol : 'Tú'), parrafo(dice, 'dice')));
    if (a) b.style.borderLeftColor = a.color;
    return b;
  }

  const fichas = (ids) => {
    const grupo = el('div', { class: 'elenco' });
    ids.forEach((id) => { const a = motor.agente(id); grupo.append(el('div', { class: 'ficha' }, avatar(a), el('div', null, el('b', null, a.nombre), ' · ' + a.rol, el('br'), el('span', { class: 'tenue' }, a.hace)))); });
    return grupo;
  };
  const glosario = (lista) => {
    const dl = el('dl', { class: 'aprendes' });
    lista.forEach((t) => { dl.append(el('dt', null, t.termino), el('dd', null, rico(t.es))); });
    return dl;
  };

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

  // ---------- portada: el elenco y los perfiles
  function vistaPortada(hoja) {
    hoja.append(el('h1', null, C.titulo), parrafo(C.lema, 'lema'));
    C.portada.forEach((t) => { hoja.append(parrafo(t)); });
    hoja.append(el('p', { class: 'pregunta' }, '¿Quién eres hoy?'));
    hoja.append(opcionesDe(C.recorridos, (r) => {
      const f = document.createDocumentFragment();
      f.append(el('b', null, r.perfil + (E.hechos.includes(C.recorridos.indexOf(r)) ? '  ✓' : '')), el('br'), r.persona.nombre + ', ' + r.persona.quien + '. ', el('span', { class: 'tenue' }, '«' + r.necesidad + '»'));
      return f;
    }));
    hoja.append(el('h3', { class: 'separado' }, 'El elenco'), fichas(C.elenco.map((a) => a.id)));
    hoja.append(parrafo(C.avisoGuion, 'tenue'), parrafo('Guion a fecha de ' + C.corte + '.', 'tenue'));
  }

  // ---------- el elenco de un recorrido, antes de empezar
  function vistaElenco(hoja) {
    const r = motor.recorrido();
    hoja.append(el('h2', null, r.perfil), parrafo(r.entradilla || '', 'caso'));
    const papel = el('section', { class: 'papel', 'aria-label': 'Tu papel' },
      el('p', { class: 'quien' }, 'En este recorrido eres'), parrafo(r.persona.nombre + ', ' + r.persona.quien + '.', 'dice'),
      el('p', { class: 'quien separado' }, 'Lo que necesitas'), parrafo('«' + r.necesidad + '»', 'dice'));
    hoja.append(papel, el('h3', null, 'Te acompañan'), fichas(r.elenco), boton('Empezar', 'accion', seguir));
  }

  // ---------- un paso: la conversación y, al acabar, lo que trae y qué hacer después
  function vistaPaso(hoja) {
    const p = motor.paso();
    hoja.append(el('h2', null, p.titulo));
    const charla = el('section', { class: 'charla', 'aria-label': 'Conversación', 'aria-live': 'polite' });
    if (E.dicho) charla.append(burbuja('tu', E.dicho));
    for (let i = 0; i < E.lineas; i++) charla.append(burbuja(p.lineas[i].quien, p.lineas[i].dice));
    const cola = el('div', { class: 'cola' });
    hoja.append(charla, cola);
    enPaso = { charla, cola };
    pintaCola();
  }

  function pintaCola() {
    const p = motor.paso();
    const { cola } = enPaso;
    cola.textContent = '';
    botones = [];
    if (!motor.entero()) {
      const fila = el('div', { class: 'acciones' }, boton('Sigue  [Enter]', 'accion', seguir), boton('Verlo todo', 'accion secundaria', () => motor.todo()));
      cola.append(fila);
      return;
    }
    if (p.capas) cola.append(capas(p.capas));
    if (p.aprendes && p.aprendes.length) cola.append(el('h3', { class: 'separado' }, 'Al cuaderno'), glosario(p.aprendes));
    if (p.fin) { cola.append(boton('Ver lo que te llevas', 'accion', seguir)); return; }
    cola.append(el('p', { class: 'pregunta separado' }, '¿Y ahora?'), opcionesDe(p.opciones, (o) => rico(o.texto)));
    if (botones[0]) botones[0].focus({ preventScroll: true });
    cola.scrollIntoView({ block: 'nearest' });
  }

  // Las tres capas de un texto legal: lo que se ve antes de leer, el resumen y el texto que vale.
  function capas(c) {
    const s = el('section', { class: 'capas', 'aria-label': 'El texto en tres capas' });
    s.append(el('div', { class: 'capa-icono' }, el('span', { class: 'simbolo' }, c.icono), el('span', null, c.rotulo)));
    s.append(el('p', { class: 'capa-resumen' }, rico(c.resumen)));
    const d = el('details', null, el('summary', null, 'Texto original'), el('p', { class: 'capa-original' }, rico(c.original)));
    s.append(d);
    return s;
  }

  function alLinea(s) {
    if (!enPaso) return;
    const p = motor.paso();
    const desde = s.todo ? enPaso.charla.querySelectorAll('.burbuja:not(.tu)').length : s.i;
    for (let i = desde; i <= s.i; i++) {
      const b = burbuja(p.lineas[i].quien, p.lineas[i].dice);
      enPaso.charla.append(b);
      b.scrollIntoView({ block: 'nearest' });
    }
    pintaCola();
    pintaMarcador();
  }

  function alMarcar(pos) {
    botones.forEach((b, i) => {
      b.classList.toggle('marcada', i === pos);
      if (i === pos) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    if (pos !== null && botones[pos]) botones[pos].scrollIntoView({ block: 'nearest' });
  }

  // ---------- fin: lo que te llevas, tu camino, el cuaderno y preguntas al elenco
  function vistaFin(hoja) {
    const r = motor.recorrido();
    const p = motor.paso();
    hoja.append(el('h2', null, p.fin.titulo), parrafo(p.fin.texto));
    const llevas = el('ul', { class: 'llevas' });
    p.fin.llevas.forEach((t) => { llevas.append(el('li', null, rico(t))); });
    hoja.append(el('h3', { class: 'separado' }, 'Te llevas'), llevas);
    if (p.fin.siguiente) hoja.append(parrafo('Siguiente paso: ' + p.fin.siguiente, 'nota'));

    const camino = el('ol', { class: 'camino' });
    E.camino.forEach((id) => { camino.append(el('li', null, r.pasos.find((x) => x.id === id).titulo)); });
    const hablaron = [...new Set(E.camino.flatMap((id) => r.pasos.find((x) => x.id === id).lineas.map((l) => l.quien)))].filter((q) => q !== 'tu').map((q) => motor.agente(q).nombre);
    hoja.append(el('div', { class: 'bloques' },
      el('div', { class: 'bloque' }, el('h3', null, 'Tu camino'), camino),
      el('div', { class: 'bloque' }, el('h3', null, 'Han intervenido'), parrafo(hablaron.join(', ') + '.'))));

    const cuaderno = motor.cuaderno();
    if (cuaderno.length) hoja.append(el('h3', { class: 'separado' }, 'Tu cuaderno: ' + cuaderno.length + ' palabras del mundo legal'), glosario(cuaderno));

    const fuentes = el('details', null, el('summary', null, 'Fuentes de este recorrido (a ' + C.corte + ')'));
    const ul = el('ul');
    r.fuentes.forEach((f) => { ul.append(el('li', null, el('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, f.nombre), el('br'), el('span', null, 'Sostiene: ' + f.sostiene + '.'))); });
    fuentes.append(ul);
    hoja.append(fuentes);

    if (anfitrion.voces && anfitrion.voces.length) hoja.append(cajaElenco(r));
    hoja.append(parrafo(C.avisoGuion, 'tenue'));
    hoja.append(el('div', { class: 'acciones' }, boton('Otro perfil', 'accion', seguir),
      boton('Repetir este recorrido', 'accion secundaria', () => { const k = E.k; motor.reiniciar(); intenciones.elegir(k + 1); })));
  }

  // Preguntas al elenco: responde la primera voz del anfitrión, y se dice qué agente contesta.
  function cajaElenco(r) {
    const voces = anfitrion.voces;
    const seccion = el('section', { class: 'caja42', 'aria-label': 'Preguntar al elenco' }, el('h3', null, '¿Te queda algo? Pregunta al elenco'));
    const campo = el('input', { type: 'text', name: 'input', maxlength: '300', 'aria-label': 'Tu pregunta al elenco', autocomplete: 'off' });
    const form = el('form', null, campo, el('button', { type: 'submit', class: 'accion secundaria' }, 'Preguntar'));
    const salida = el('div', { class: 'respuesta42', role: 'status', 'aria-live': 'polite' });
    const pregunta = (texto, i) => preguntar(texto, voces[i || 0], salida);
    voces.slice(1).forEach((voz, i) => { form.append(boton(voz.rotulo, 'accion secundaria', () => { if (campo.value.trim()) pregunta(campo.value.trim(), i + 1); })); });
    const sugerencias = el('div', { class: 'sugerencias' });
    (r.sugerencias || []).forEach((s) => { sugerencias.append(boton(s, 'sugerencia', () => { campo.value = s; pregunta(s, 0); })); });
    form.addEventListener('submit', (ev) => { ev.preventDefault(); if (campo.value.trim()) pregunta(campo.value.trim(), 0); });
    seccion.append(form, sugerencias, salida);
    caja = { campo, pregunta, seccion };
    return seccion;
  }

  function preguntar(texto, voz, salida) {
    salida.textContent = '';
    salida.append(el('p', { class: 'fuente' }, 'El elenco está pensando…'));
    voz.preguntar(texto).then((d) => {
      salida.textContent = '';
      const a = d.quien ? motor.agente(d.quien) : motor.agente('42');
      salida.append(burbuja(a ? a.id : '42', d.answer));
      const nota = d.nota != null ? d.nota : (voz.nota || '');
      salida.append(el('p', { class: 'fuente' }, [FIABILIDAD[d.source] || '', nota].filter(Boolean).join(' ')));
    }).catch(() => {
      salida.textContent = '';
      salida.append(parrafo('El elenco no ha podido responder ahora.', 'texto'));
    });
  }

  motor.suscribir((s) => {
    if (s.tipo === 'vista') pinta(s.vista);
    else if (s.tipo === 'linea') alLinea(s);
    else if (s.tipo === 'marca') alMarcar(s.pos);
  });

  intenciones.recibePreguntas((texto) => {
    if (!caja) return false;
    caja.campo.value = texto;
    caja.pregunta(texto, 0);
    caja.seccion.scrollIntoView({ block: 'nearest' });
    return true;
  });
}
