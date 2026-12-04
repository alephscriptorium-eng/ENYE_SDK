// pantallas.mjs — lo que se ve. Escucha al motor y pinta; lo que se pulsa sale como intención.
//
// No decide nada del juego: no suma puntos ni sabe qué opción es la buena. Tampoco sabe dónde corre:
// lo que depende del sitio (a dónde van los puntos, qué voces tiene 42) se lo pide al anfitrión.

import { el, rico, parrafo, boton } from './dom.mjs';

const ROTULO = {
  trained: 'Respuesta aprobada, igual que tu pregunta.',
  closest: 'Respuesta aprobada más parecida a tu pregunta.',
  model: 'Redactada por un modelo con las respuestas aprobadas.',
  none: 'Sin respuesta aprobada.',
};

export function crearPantallas({ motor, intenciones, anfitrion }) {
  const C = motor.C;
  const E = motor.E;
  const pantalla = document.getElementById('pantalla');
  const marcador = document.getElementById('marcador');
  let enRonda = null; // las piezas de la ronda que se está viendo
  let caja = null;    // la caja de 42 que hay a la vista, si la hay

  function pintaMarcador() {
    marcador.textContent = '';
    if (E.vista === 'portada') return;
    const trozos = ['nivel ', (E.n + 1) + '/' + C.niveles.length];
    if (E.vista === 'ronda') trozos.push('  ronda ', (E.r + 1) + '/' + motor.nivel().rondas.length);
    trozos.push('  puntos ', String(E.puntos), '  racha ', String(E.racha));
    trozos.forEach((t, i) => { marcador.append(i % 2 ? el('b', null, t) : document.createTextNode(t)); });
  }

  function marcas() {
    const fila = el('p', { class: 'marcas', 'aria-hidden': 'true' });
    let k = 0;
    C.niveles.forEach((nivel, ni) => {
      nivel.rondas.forEach((_, ri) => {
        const estado = E.marcas[k];
        const actual = E.vista === 'ronda' && k === motor.indiceGlobal();
        const clase = (estado === 'primera' ? 'primera' : estado === 'fallos' ? 'conFallos' : actual ? 'actual' : '') +
          (ri === nivel.rondas.length - 1 && ni < C.niveles.length - 1 ? ' corte' : '');
        fila.append(el('span', { class: clase.trim() }, estado === 'primera' ? '■' : estado === 'fallos' ? '◧' : '□'));
        k++;
      });
    });
    return fila;
  }

  function pinta(vista) {
    pantalla.textContent = '';
    enRonda = null; caja = null;
    const hoja = el('div', { class: 'hoja' });
    pantalla.append(hoja);
    ({ portada: vistaPortada, nivel: vistaNivel, ronda: vistaRonda, cierre: vistaCierre, final: vistaFinal })[vista](hoja);
    pintaMarcador();
    pantalla.scrollTop = 0;
    const titulo = hoja.querySelector('h1, h2');
    if (titulo) { titulo.setAttribute('tabindex', '-1'); titulo.focus({ preventScroll: true }); }
  }

  const seguir = () => intenciones.seguir();

  // ---------- portada
  function vistaPortada(hoja) {
    hoja.append(el('h1', null, C.titulo), parrafo(C.lema, 'lema'));
    C.portada.forEach((t) => { hoja.append(parrafo(t)); });
    const lista = el('ol', { class: 'niveles' });
    C.niveles.forEach((nivel, i) => {
      lista.append(el('li', null, el('b', null, 'Nivel ' + (i + 1) + '. ' + nivel.nombre), el('br'), 'Caso: ' + nivel.caso + '. ' + nivel.rondas.length + ' rondas.'));
    });
    hoja.append(lista, parrafo(C.reglas), parrafo(C.avisoGuion, 'tenue'), parrafo('Datos a fecha de ' + C.corte + '.', 'tenue'));
    hoja.append(boton('Empezar el nivel 1', 'accion', seguir));
  }

  // ---------- entrada de nivel
  function vistaNivel(hoja) {
    const nivel = motor.nivel();
    hoja.append(marcas(), el('h2', null, 'Nivel ' + (E.n + 1) + '. ' + nivel.nombre), parrafo('Caso: ' + nivel.caso, 'caso'));
    nivel.entradilla.forEach((t) => { hoja.append(parrafo(t)); });
    if (nivel.equivalencias) {
      const tabla = el('table', { class: 'equivalencias' }, el('tr', null, el('th', { scope: 'col' }, 'En Lean'), el('th', { scope: 'col' }, 'En una ley')));
      nivel.equivalencias.forEach((q) => { tabla.append(el('tr', null, el('td', null, rico(q.lean)), el('td', null, rico(q.ley)))); });
      hoja.append(tabla);
    }
    hoja.append(boton('Empezar la ronda 1', 'accion', seguir));
  }

  // ---------- una ronda
  function vistaRonda(hoja) {
    const ronda = motor.ronda();
    hoja.append(marcas(), el('h2', null, ronda.titulo));

    const papel = el('section', { class: 'papel', 'aria-label': 'Lo que afirma 42' });
    if (ronda.contexto) papel.append(parrafo(ronda.contexto, 'contexto'));
    papel.append(el('p', { class: 'quien' }, '42 dice (guion):'), parrafo(ronda.dice, 'dice'));
    if (ronda.codigo) papel.append(el('pre', { class: 'codigo' }, ronda.codigo));
    if (ronda.cita) papel.append(el('div', { class: 'cita' }, el('q', null, ronda.cita.texto), el('cite', null, 'Cita literal. ' + ronda.cita.ref)));
    if (ronda.dato) papel.append(parrafo(ronda.dato, 'dato'));
    hoja.append(papel);

    const zona = el('section', { 'aria-label': 'Tu comprobación' });
    zona.append(parrafo(ronda.pregunta, 'pregunta'));
    const lista = el('ol', { class: 'opciones' });
    const botones = [];
    E.orden.forEach((idx, pos) => {
      const b = el('button', { type: 'button', class: 'opcion', 'data-pos': String(pos) },
        el('span', { class: 'tecla' }, '[' + (pos + 1) + ']'), el('span', null, rico(ronda.opciones[idx].texto)));
      b.addEventListener('click', () => { intenciones.elegir(pos + 1); });
      botones.push(b);
      lista.append(el('li', null, b));
    });
    const veredicto = el('div', { class: 'veredicto', role: 'status', 'aria-live': 'polite' });
    zona.append(lista, veredicto);
    hoja.append(zona);
    enRonda = { papel, veredicto, botones };
  }

  function alFallar(s) {
    if (!enRonda) return;
    const b = enRonda.botones[s.pos];
    b.disabled = true; b.classList.add('fallada'); b.classList.remove('marcada');
    b.querySelector('.tecla').textContent = '[✕]';
    enRonda.veredicto.textContent = '';
    enRonda.veredicto.append(el('p', { class: 'linea mal' }, '✕ No se sostiene.'), parrafo(s.opcion.porque));
    pintaMarcador();
  }

  function alAcertar(s) {
    if (!enRonda) return;
    const ronda = motor.ronda();
    const b = enRonda.botones[s.pos];
    enRonda.botones.forEach((x) => { x.disabled = true; x.classList.remove('marcada'); });
    b.classList.add('acertada');
    b.querySelector('.tecla').textContent = '[✓]';
    enRonda.papel.append(el('span', { class: 'sello ' + ronda.sello.tono }, ronda.sello.texto));

    const suma = '+' + s.base + (s.extra ? ' y +' + s.extra + ' por la racha' : '');
    enRonda.veredicto.textContent = '';
    enRonda.veredicto.append(el('p', { class: 'linea bien' }, '✓ Se sostiene. ' + suma + '.'), parrafo(s.opcion.porque), parrafo(ronda.leccion, 'leccion'));
    if (ronda.replica) enRonda.veredicto.append(parrafo('42: ' + ronda.replica, 'replica'));
    const sig = boton(s.ultima ? 'Ver el resumen del nivel' : 'Siguiente ronda', 'accion', seguir);
    enRonda.veredicto.append(sig);
    pintaMarcador();
    const viejas = pantalla.querySelector('.marcas');
    if (viejas) viejas.replaceWith(marcas());
    sig.focus({ preventScroll: true });
    sig.scrollIntoView({ block: 'nearest' });
  }

  // La marca es el primer tiempo de un gesto: se ve, pero todavía no se ha respondido.
  function alMarcar(pos) {
    if (!enRonda) return;
    enRonda.botones.forEach((b, i) => {
      b.classList.toggle('marcada', i === pos);
      if (i === pos) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    if (pos !== null && enRonda.botones[pos]) enRonda.botones[pos].scrollIntoView({ block: 'nearest' });
  }

  // ---------- cierre de nivel
  function vistaCierre(hoja) {
    const nivel = motor.nivel();
    const cierre = nivel.cierre;
    hoja.append(marcas(), el('h2', null, cierre.titulo));
    const tres = el('ol', { class: 'tres' });
    cierre.preguntas.forEach((q) => { tres.append(el('li', null, rico(q))); });
    hoja.append(tres);
    const bloques = el('div', { class: 'bloques' });
    cierre.bloques.forEach((bl) => { bloques.append(el('div', { class: 'bloque' }, el('h3', null, bl.rotulo), parrafo(bl.texto))); });
    hoja.append(bloques);
    if (cierre.nota) hoja.append(parrafo(cierre.nota, 'nota'));

    const fuentes = el('details', null, el('summary', null, 'Fuentes de este nivel (datos a ' + C.corte + ')'));
    const ul = el('ul');
    nivel.fuentes.forEach((f) => {
      ul.append(el('li', null, el('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, f.nombre), el('br'), el('span', null, 'Sostiene: ' + f.sostiene + '.')));
    });
    fuentes.append(ul);
    hoja.append(fuentes);

    if (anfitrion.voces && anfitrion.voces.length) hoja.append(caja42(nivel));

    const hayMas = E.n + 1 < C.niveles.length;
    hoja.append(boton(hayMas ? 'Empezar el nivel ' + (E.n + 2) : 'Ver mi puntuación', 'accion', seguir));
  }

  // ---------- 42 en directo. La primera voz del anfitrión es la que responde al formulario.
  function caja42(nivel) {
    const voces = anfitrion.voces;
    const seccion = el('section', { class: 'caja42', 'aria-label': 'Preguntar a 42' }, el('h3', null, '¿Dudas? Pregunta a 42'));
    const campo = el('input', { type: 'text', name: 'input', maxlength: '300', 'aria-label': 'Tu pregunta a 42', autocomplete: 'off' });
    const form = el('form', null, campo, el('button', { type: 'submit', class: 'accion secundaria' }, voces[0].rotulo));
    const salida = el('div', { class: 'respuesta42', role: 'status', 'aria-live': 'polite' });
    const pregunta = (texto, i) => preguntar(texto, voces[i || 0], salida);
    voces.slice(1).forEach((voz, i) => {
      form.append(boton(voz.rotulo, 'accion secundaria', () => { if (campo.value.trim()) pregunta(campo.value.trim(), i + 1); }));
    });
    const sugerencias = el('div', { class: 'sugerencias' });
    nivel.sugerencias.forEach((s) => {
      sugerencias.append(boton(s, 'sugerencia', () => { campo.value = s; pregunta(s, 0); }));
    });
    form.addEventListener('submit', (ev) => { ev.preventDefault(); if (campo.value.trim()) pregunta(campo.value.trim(), 0); });
    seccion.append(form, sugerencias, salida);
    caja = { campo, pregunta, seccion };
    return seccion;
  }

  function preguntar(texto, voz, salida) {
    salida.textContent = '';
    salida.append(el('p', { class: 'fuente' }, '42 está pensando…'));
    voz.preguntar(texto).then((d) => {
      salida.textContent = '';
      salida.append(parrafo(d.answer, 'texto'));
      const nota = d.nota != null ? d.nota : (voz.nota || '');
      const pie = el('p', { class: 'fuente' }, [ROTULO[d.source] || '', nota].filter(Boolean).join(' '));
      if (d.enlace) pie.append(' ', el('a', { href: d.enlace.href, target: '_top' }, d.enlace.texto));
      salida.append(pie);
    }).catch(() => {
      salida.textContent = '';
      salida.append(parrafo('42 no ha podido responder ahora.', 'texto'));
    });
  }

  // ---------- final
  function vistaFinal(hoja) {
    hoja.append(marcas(), el('h2', null, C.final.titulo), el('p', { class: 'puntuacion' }, String(E.puntos)), parrafo('puntos', 'tenue'));
    const primeras = E.marcas.filter((m) => m === 'primera').length;
    hoja.append(el('ul', { class: 'resumen' },
      el('li', null, 'A la primera: ' + primeras + ' de ' + motor.total + ' rondas.'),
      el('li', null, 'Mejor racha: ' + E.mejorRacha + '.')));
    hoja.append(parrafo(C.final.texto));
    const tres = el('ol', { class: 'tres' });
    C.preguntas.forEach((q) => { tres.append(el('li', null, q)); });
    hoja.append(tres);

    anfitrion.pintaFinal(hoja);

    hoja.append(boton('Volver a jugar', 'accion secundaria', () => { anfitrion.alReiniciar(); motor.reiniciar(); }));
  }

  motor.suscribir((s) => {
    if (s.tipo === 'vista') pinta(s.vista);
    else if (s.tipo === 'fallo') alFallar(s);
    else if (s.tipo === 'acierto') alAcertar(s);
    else if (s.tipo === 'marca') alMarcar(s.pos);
  });

  // Una pregunta que llegue por una intención (voz, dictado) va a la caja de 42 que haya a la vista.
  intenciones.recibePreguntas((texto) => {
    if (!caja) return false;
    caja.campo.value = texto;
    caja.pregunta(texto, 0);
    caja.seccion.scrollIntoView({ block: 'nearest' });
    return true;
  });
}
