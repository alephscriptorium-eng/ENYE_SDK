// escenario.mjs — lo que se ve en un pack de recorridos. Escucha a recorrido.mjs y pinta.
//
// Es a los recorridos lo que pantallas.mjs es al juego de preguntas: no decide nada, y lo que se pulsa
// sale como intención. La conversación con el elenco línea a línea, las opciones y la caja de
// preguntas las pinta charla.mjs, que comparte con el deslinde; aquí quedan la portada con los
// perfiles, el elenco de cada recorrido, las tres capas de un texto legal (icono, resumen, original)
// y el fin, con el cuaderno de lo aprendido.

import { el, rico, parrafo, boton } from './dom.mjs';
import { crearCharla } from './charla.mjs';

export function crearEscenario({ motor, intenciones, anfitrion }) {
  const C = motor.C;
  const E = motor.E;
  const marcador = document.getElementById('marcador');
  // La conversación, las opciones y la caja de preguntas las pinta charla.mjs, que también usa el deslinde.
  const charla = crearCharla({ R: motor, intenciones, trae });
  const { avatar, opcionesDe } = charla;
  const VISTAS = { portada: vistaPortada, elenco: vistaElenco, paso: charla.vistaPaso, fin: vistaFin };

  const seguir = () => intenciones.seguir();

  function pintaMarcador() {
    marcador.textContent = '';
    const trozos = E.vista === 'portada'
      ? ['recorridos hechos ', E.hechos.length + '/' + C.recorridos.length]
      : [motor.recorrido().perfil + ' ', '', '  paso ', String(Math.max(E.camino.length, 0)), '  cuaderno ', String(motor.cuaderno().length)];
    trozos.forEach((t, i) => { if (t) marcador.append(i % 2 ? el('b', null, t) : document.createTextNode(t)); });
  }

  function pinta(vista) {
    charla.hojaNueva(VISTAS[vista]);
    pintaMarcador();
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

  // Las tres capas de un texto legal: lo que se ve antes de leer, el resumen y el texto que vale.
  function capas(c) {
    const s = el('section', { class: 'capas', 'aria-label': 'El texto en tres capas' });
    s.append(el('div', { class: 'capa-icono' }, el('span', { class: 'simbolo' }, c.icono), el('span', null, c.rotulo)));
    s.append(el('p', { class: 'capa-resumen' }, rico(c.resumen)));
    const d = el('details', null, el('summary', null, 'Texto original'), el('p', { class: 'capa-original' }, rico(c.original)));
    s.append(d);
    return s;
  }

  // Lo que un paso trae cuando ya se ha dicho entero: el texto en capas y lo que va al cuaderno.
  function trae(p) {
    return [p.capas ? capas(p.capas) : null, ...(p.aprendes && p.aprendes.length ? [el('h3', { class: 'separado' }, 'Al cuaderno'), glosario(p.aprendes)] : [])].filter(Boolean);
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

    hoja.append(charla.fuentesDe(r.fuentes, 'Fuentes de este recorrido (a ' + C.corte + ')'));

    if (anfitrion.voces && anfitrion.voces.length) hoja.append(charla.cajaElenco(anfitrion.voces, r.sugerencias));
    hoja.append(parrafo(C.avisoGuion, 'tenue'));
    // En un pack de tramos (trae su gran final en C.final), seguir tras el fin lleva allí, no a otro perfil.
    hoja.append(el('div', { class: 'acciones' }, boton(C.final ? 'Ver el gran final' : 'Otro perfil', 'accion', seguir),
      boton('Repetir este recorrido', 'accion secundaria', () => { const k = E.k; motor.reiniciar(); intenciones.elegir(k + 1); })));
  }

  motor.suscribir((s) => {
    if (s.tipo === 'vista') pinta(s.vista);
    else if (s.tipo === 'linea') { charla.alLinea(s); pintaMarcador(); }
    else if (s.tipo === 'marca') charla.alMarcar(s.pos);
  });
}
