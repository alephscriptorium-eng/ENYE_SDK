// vueltas-pantalla.mjs — lo que se ve en un pack de vueltas. Escucha a vueltas.mjs y pinta.
//
// Hermana de mesa.mjs: no decide nada, y lo que se pulsa sale como intención. Las burbujas, las opciones,
// las fuentes y la caja de preguntas a 42 son de charla.mjs, con dos charlas: la de las vueltas (su «R»
// es el motor de vueltas) y la de la visita (su «R» es el motor de recorridos que el de vueltas aloja, y
// trae lo que va al cuaderno). Un solo oyente del motor reparte vistas, pasos, líneas y marcas a la que
// toque. Una vista por cada una del motor:
//   portada    título, lema, portada, el aviso de que es un guion y quién escribió qué (autoria), si el
//              destino ha cambiado el aviso
//   v1         el nudo: sus citas, «En llano», «Lo que hay que saber», lo que dice 42 y cuatro posiciones
//              (titular y razón), sin decir de quién sale cada una
//   visita     el recorrido con el elenco, paso a paso, línea a línea; al acabar cada paso, «Al cuaderno»
//   visto      lo que te llevas de la visita, tu camino y tu cuaderno
//   v2         el nudo otra vez, con «Lo que viste en la visita», tu elección de la vuelta 1 marcada y,
//              bajo cada posición, la cita de la que viene y su autor
//   ficha      dónde te moviste, de quién son tus posiciones finales y la pregunta de si vale la pena
//   paraque    la última pregunta, con un campo de texto que no sale de la página
//   fin        la ficha entera, el acta para descargar, las fuentes, la caja de 42 y otra partida
// El acta la lleva el libro (nucleo/libro.mjs), como en el deslinde. Nada sale a la red.

import { el, rico, parrafo, boton } from './dom.mjs';
import { crearCharla } from './charla.mjs';

const VUELTAS_EN_MEMORIA = 'Lo que eliges y escribes se queda en esta página: al recargar se pierde. No se envía a ningún sitio.';

export function crearPantallasVueltas({ motor, intenciones, anfitrion, libro }) {
  const { C, E } = motor;
  const V = motor.visita;
  const conduce = C.conduce || '42';
  const marcador = document.getElementById('marcador');
  const n = C.nudos.length;
  let aLaCaja = () => false; // la caja de 42 que haya a la vista (la pone charla.mjs)
  let campo = null;   // el campo del «¿para qué?», mientras está a la vista
  let acta = null;    // dónde se enseña el acta, al final
  let fichero = null; // la dirección del acta para descargar
  const charla = crearCharla({ R: motor, intenciones: { ...intenciones, recibePreguntas: (f) => { aLaCaja = f; } }, conduce });
  const { burbuja, opcionesDe } = charla;
  const glosario = (l) => { const dl = el('dl', { class: 'aprendes' }); l.forEach((t) => { dl.append(el('dt', null, t.termino), el('dd', null, rico(t.es))); }); return dl; };
  const cuaderno = (l) => (l && l.length ? [el('h3', { class: 'separado' }, 'Al cuaderno'), glosario(l)] : []);
  // La visita: sin caja de preguntas propia.
  const visita = crearCharla({ R: V, intenciones: { ...intenciones, recibePreguntas: () => {} }, conduce, trae: (p) => cuaderno(p.aprendes) });
  // En el «¿para qué?», lo que llegue por la intención preguntar (voz, dictado) es la respuesta.
  intenciones.recibePreguntas((t) => {
    if (E.vista !== 'paraque') return aLaCaja(t);
    motor.escribir(t); campo.value = E.paraque;
    return true;
  });

  const seguir = () => intenciones.seguir();
  const pon = (hoja, ...cosas) => hoja.append(...cosas.filter(Boolean));
  const vuelta = (i) => 'Vuelta ' + (i + 1) + (C.rotulos ? ' · ' + C.rotulos[i] : '');
  const dice = (t) => t && el('section', { class: 'charla', 'aria-label': 'Lo que dice ' + conduce }, burbuja(conduce, t));
  const pregunta = (t) => el('p', { class: 'pregunta separado' }, t);
  const lista = (l) => { const ul = el('ul', { class: 'llevas' }); l.forEach((t) => { ul.append(el('li', null, rico(t))); }); return ul; };
  const titular = (k, pos) => C.nudos[k].posiciones[pos].titular;
  // Una pieza, tal cual: su texto, su autor y su enlace.
  const cita = (id) => {
    const x = motor.pieza(id);
    return el('div', { class: 'cita' }, el('q', null, x.texto), el('cite', null, x.autor + ' · ', el('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, 'fuente')));
  };
  const papel = (...ids) => el('section', { class: 'papel', 'aria-label': 'Cita' }, ...ids.map(cita));
  const caja = () => anfitrion.voces && anfitrion.voces.length && charla.cajaElenco(anfitrion.voces, C.sugerencias);

  function pintaMarcador() {
    marcador.textContent = '';
    if (E.vista === 'visita') marcador.append('visita · parada ', el('b', null, String(V.E.camino.length)));
    const v = { v1: 1, v2: 2 }[E.vista];
    if (v) marcador.append('vuelta ', el('b', null, String(v)), '  nudo ', el('b', null, E.n + 1 + '/' + n));
  }

  // ---------- portada
  function vistaPortada(h) {
    pon(h, el('h1', null, C.titulo), parrafo(C.lema, 'lema'), ...C.portada.map((t) => parrafo(t)),
      parrafo(C.avisoGuion + ' Guion a fecha de ' + C.corte + '.', 'tenue'), C.autoria && !C.avisoGuion.includes(C.autoria) && parrafo(C.autoria, 'tenue'), parrafo(VUELTAS_EN_MEMORIA, 'tenue'), boton('Empezar  [Enter]', 'accion', seguir));
  }

  // ---------- un nudo, en las dos vueltas
  function vistaNudo(h) {
    const q = motor.nudo(); const dos = E.vista === 'v2'; const antes = E.v1[E.n];
    // Una posición: su titular en negrita y su razón; en la vuelta 2, además, de qué cita viene.
    const posicion = (o) => {
      const f = document.createDocumentFragment();
      f.append(el('b', null, rico(o.titular)));
      if (dos && q.posiciones.indexOf(o) === antes) f.append(el('span', { class: 'tuya' }, ' · tu vuelta 1'));
      f.append(el('br'), el('span', { class: 'tenue' }, rico(o.razon)));
      if (dos) { const x = motor.pieza(o.pieza); f.append(el('span', { class: 'viene' }, 'viene de ', el('q', null, x.texto), ' · ' + x.autor)); }
      return f;
    };
    pon(h, parrafo(vuelta(dos ? 1 : 0) + ' · nudo ' + (E.n + 1) + ' de ' + n, 'caso'), el('h2', null, q.titulo), papel(...q.piezas),
      el('h3', { class: 'separado' }, 'En llano'), parrafo(q.llano), el('h3', { class: 'separado' }, 'Lo que hay que saber'), parrafo(q.saber),
      dos && el('section', { class: 'bloque visto', 'aria-label': 'Lo que viste en la visita' }, el('h3', null, 'Lo que viste en la visita'), lista(q.viste)),
      !dos && dice(q.dice), pregunta(dos ? '¿Te quedas o te mueves?' : '¿Con cuál te quedas?'), opcionesDe(q.posiciones, posicion));
    if (dos && antes != null) charla.botones()[antes].classList.add('estabas');
  }

  // ---------- la visita acabada: lo que te llevas
  function vistaVisto(h) {
    const f = V.paso().fin; const cu = V.cuaderno();
    pon(h, parrafo('Después de la visita', 'caso'), el('h2', null, f.titulo), parrafo(f.texto), el('h3', { class: 'separado' }, 'Te llevas'), lista(f.llevas),
      parrafo('Tu camino: ' + E.camino.map((id) => V.recorrido().pasos.find((x) => x.id === id).titulo).join(' → '), 'tenue'),
      cu.length && el('h3', { class: 'separado' }, 'Tu cuaderno'), cu.length && glosario(cu), boton(vuelta(1) + '  [Enter]', 'accion', seguir));
  }

  // ---------- la ficha: dónde te moviste
  function expediente(entero) {
    const r = motor.resumen(); const vale = C.cierre.vale.opciones[E.vale];
    const filas = ['Te moviste en ' + r.movidas.length + ' de ' + n,
      ...r.movidas.map((m) => C.nudos[m.n].titulo + ' · de «' + titular(m.n, m.a) + '» a «' + titular(m.n, m.b) + '»'),
      'Tus posiciones finales salen de frases de: ' + (r.cerca.map((x) => x.autor + ' ' + x.n).join(' · ') || 'nadie')];
    if (entero) filas.push('¿vale la pena?: ' + (vale ? vale.texto : '—'), '¿para qué?: ' + (E.paraque ? '«' + E.paraque + '»' : '—'));
    return el('section', { class: 'expediente', 'aria-label': 'Tu ficha' }, ...filas.map((t) => el('p', null, t)));
  }

  function vistaFicha(h) {
    const P = C.cierre.vale;
    pon(h, el('h2', null, 'Dónde te moviste'), dice(C.cierre.dice), expediente(false), papel(P.pieza), pregunta(P.pregunta),
      opcionesDe(P.opciones, (o) => { const f = document.createDocumentFragment(); f.append(el('b', null, rico(o.texto)), el('br'), el('span', { class: 'tenue' }, rico(o.razon))); return f; }));
  }

  // ---------- la última pregunta: una línea escrita
  function vistaParaque(h) {
    campo = el('input', { type: 'text', name: 'paraque', maxlength: '300', 'aria-label': 'Tu respuesta', autocomplete: 'off' });
    campo.value = E.paraque;
    campo.addEventListener('input', () => motor.escribir(campo.value));
    const form = el('form', null, campo, el('button', { type: 'submit', class: 'accion' }, 'Cerrar la ficha'));
    form.addEventListener('submit', (ev) => { ev.preventDefault(); motor.escribir(campo.value); seguir(); });
    const P = C.cierre.paraque;
    pon(h, el('h2', null, P.pregunta), papel(P.pieza), el('section', { class: 'caja42', 'aria-label': 'Tu respuesta' }, form, P.nota && parrafo(P.nota, 'tenue')));
  }

  // ---------- fin: la ficha entera, el acta, las fuentes
  function vistaFin(h) {
    acta = el('section', { class: 'acta', 'aria-label': 'El acta' });
    pon(h, el('h2', null, 'Tu ficha, entera'), expediente(true), acta, charla.fuentesDe(C.fuentes, 'Fuentes (a ' + C.corte + ')'), caja(),
      boton('Otra partida', 'accion secundaria', () => { anfitrion.alReiniciar(); motor.reiniciar(); }));
    pintaActa();
  }

  // El acta, tal como está: las huellas tardan un instante, así que se repinta cuando cambia.
  function pintaActa() {
    if (!acta) return;
    if (fichero) URL.revokeObjectURL(fichero);
    fichero = URL.createObjectURL(new Blob([JSON.stringify(libro.exportar(), null, 1)], { type: 'application/json' }));
    acta.textContent = '';
    acta.append(el('h3', { class: 'separado' }, 'El acta: ' + libro.registro().asientos.length + ' asientos'),
      ...libro.fallos.map((f) => parrafo('No ha entrado en el acta: ' + f, 'aviso')), parrafo(VUELTAS_EN_MEMORIA, 'tenue'),
      el('a', { class: 'accion secundaria', href: fichero, download: 'acta-' + C.id + '.json' }, 'Descargar el acta'));
  }

  const VISTAS = { portada: vistaPortada, v1: vistaNudo, visto: vistaVisto, v2: vistaNudo, ficha: vistaFicha, paraque: vistaParaque, fin: vistaFin };

  // Al entrar en la visita el motor avisa de la vista y, enseguida, del paso: se pinta con el paso.
  motor.suscribir((s) => {
    if (s.tipo === 'vista' || s.tipo === 'paso') {
      if (fichero) URL.revokeObjectURL(fichero);
      fichero = null; acta = null; campo = null;
      if (s.tipo === 'paso') visita.hojaNueva((h) => { h.append(parrafo('La visita', 'caso')); visita.vistaPaso(h); });
      else if (s.vista !== 'visita') charla.hojaNueva(VISTAS[s.vista]);
      pintaMarcador();
    } else if (s.tipo === 'linea') visita.alLinea(s);
    else if (s.tipo === 'marca') (E.vista === 'visita' ? visita : charla).alMarcar(s.pos);
  });
  libro.suscribir(pintaActa);
}
