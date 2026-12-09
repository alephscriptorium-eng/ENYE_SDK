// vueltas-pantalla.mjs — lo que se ve en un pack de vueltas. Escucha a vueltas.mjs y pinta.
//
// Hermana de escenario.mjs y mesa.mjs: no decide nada, y lo que se pulsa sale como intención. Las
// burbujas, las opciones, las fuentes y la caja de preguntas a 42 son de charla.mjs. Una vista por
// cada una del motor:
//   portada    título, lema, portada, el aviso de que es un guion y quién escribió qué (autoria), si el
//              destino ha cambiado el aviso
//   v1         la pregunta (una cita, con su autora), lo que dice 42 y cuatro frases sin firma
//   creencia   con quién crees que has estado: cada paradigma con su frase, y «Otro» o «No lo sé»
//   taller     la entrada a la vuelta 2 y «Dónde se movió»: las piezas que dice el pack, tal cual
//   v2         cuatro zonas a la vista sin pulsar nada: la ficha (cada frase firmada y de qué cita
//              sale), dónde estabas, la máquina (tu patrón y lo coherente contigo) y la caja de 42
//   ficha      el expediente, a la manera de una ficha de autor, y la pregunta de si vale la pena
//   paraque    la última pregunta, con un campo de texto que no sale de la página
//   fin        el expediente entero, el acta para descargar, las fuentes y otra partida
// El acta la lleva el libro (nucleo/libro.mjs), como en el deslinde. Nada sale a la red.

import { el, rico, parrafo, boton } from './dom.mjs';
import { crearCharla } from './charla.mjs';

const VUELTAS_EN_MEMORIA = 'Lo que eliges y escribes se queda en esta página: al recargar se pierde. No se envía a ningún sitio.';

export function crearPantallasVueltas({ motor, intenciones, anfitrion, libro }) {
  const { C, E } = motor;
  const conduce = C.conduce || '42';
  const marcador = document.getElementById('marcador');
  const n = C.preguntas.length;
  let aLaCaja = () => false; // la caja de 42 que haya a la vista (la pone charla.mjs)
  let campo = null;   // el campo del «¿para qué?», mientras está a la vista
  let acta = null;    // dónde se enseña el acta, al final
  let fichero = null; // la dirección del acta para descargar
  const charla = crearCharla({ R: motor, intenciones: { ...intenciones, recibePreguntas: (f) => { aLaCaja = f; } }, conduce });
  const { burbuja, opcionesDe } = charla;
  // En el «¿para qué?», lo que llegue por la intención preguntar (voz, dictado) es la respuesta.
  intenciones.recibePreguntas((t) => {
    if (E.vista !== 'paraque') return aLaCaja(t);
    motor.escribir(t); campo.value = E.paraque;
    return true;
  });

  const seguir = () => intenciones.seguir();
  const pon = (hoja, ...cosas) => hoja.append(...cosas.filter(Boolean));
  const vuelta = (i) => 'Vuelta ' + (i + 1) + (C.rotulos ? ' · ' + C.rotulos[i] : '');
  const nombre = (id) => (id == null ? C.creencia.nose : motor.agente(id).nombre);
  const deDe = (p, pos) => C.preguntas[p].opciones[pos].de;
  const dice = (t) => t && el('section', { class: 'charla', 'aria-label': 'Lo que dice ' + conduce }, burbuja(conduce, t));
  const pregunta = (t) => el('p', { class: 'pregunta separado' }, t);
  // Una pieza, tal cual: su texto, su autor y su enlace.
  const cita = (id) => {
    const x = motor.pieza(id);
    return el('div', { class: 'cita' }, el('q', null, x.texto), el('cite', null, x.autor + ' · ', el('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, 'fuente')));
  };
  const papel = (...ids) => el('section', { class: 'papel', 'aria-label': 'Cita' }, ...ids.map(cita));
  const dos = (a, b) => { const f = document.createDocumentFragment(); f.append(el('b', null, rico(a))); if (b) f.append(el('br'), el('span', { class: 'tenue' }, rico(b))); return f; };
  const caja = () => anfitrion.voces && anfitrion.voces.length && charla.cajaElenco(anfitrion.voces, C.sugerencias);

  function pintaMarcador() {
    marcador.textContent = '';
    const v = { v1: 1, v2: 2 }[E.vista];
    if (v) marcador.append('vuelta ', el('b', null, String(v)), '  pregunta ', el('b', null, E.p + 1 + '/' + n));
  }

  // ---------- portada
  function vistaPortada(h) {
    pon(h, el('h1', null, C.titulo), parrafo(C.lema, 'lema'), ...C.portada.map((t) => parrafo(t)),
      parrafo(C.avisoGuion + ' Guion a fecha de ' + C.corte + '.', 'tenue'), C.autoria && !C.avisoGuion.includes(C.autoria) && parrafo(C.autoria, 'tenue'), parrafo(VUELTAS_EN_MEMORIA, 'tenue'), boton('Empezar  [Enter]', 'accion', seguir));
  }

  // ---------- las dos vueltas
  function vistaPregunta(h) {
    const q = motor.pregunta();
    pon(h, parrafo(vuelta(E.vista === 'v2' ? 1 : 0) + ' · pregunta ' + (E.p + 1) + ' de ' + n, 'caso'), el('h2', null, q.disputa), papel(q.pieza));
    if (E.vista === 'v1') { pon(h, dice(q.dice), pregunta('¿Cuál se parece más a lo que piensas?'), opcionesDe(q.opciones, (o) => rico(o.texto))); return; }
    const antes = E.v1[E.p]; const k = motor.sugerencia(); const pt = motor.ficha().patron;
    // 1 · la ficha: cada frase firmada; debajo, la cita de la que sale cada una y lo que hace su paradigma.
    const firmada = (o) => {
      const a = motor.agente(o.de); const pos = q.opciones.indexOf(o);
      const firma = el('b', null, a.nombre); firma.style.color = a.color;
      const f = document.createDocumentFragment();
      f.append(rico(o.texto), el('br'), firma, el('span', { class: 'tenue' }, ' · ' + a.rol + (pos === antes ? ' · tu vuelta 1' : '') + (pos === k ? ' · la máquina' : '')));
      return f;
    };
    const ops = opcionesDe(q.opciones, firmada);
    const b = charla.botones(); b[antes].classList.add('estabas'); b[k].classList.add('sugerida');
    const origen = el('dl', { class: 'firmas' });
    q.opciones.forEach((o, pos) => { origen.append(el('dt', null, '[' + (pos + 1) + '] ' + motor.agente(o.de).nombre + ' sale de'), el('dd', null, cita(o.pieza || motor.agente(o.de).origen[0])), el('dd', { class: 'tenue' }, motor.agente(o.de).hace)); });
    pon(h, pregunta('¿Mantienes o te mueves?'), ops, el('h3', { class: 'separado' }, 'De dónde sale cada frase'), origen,
      el('div', { class: 'bloques' },
        el('section', { class: 'bloque', 'aria-label': 'Dónde estabas' }, el('h3', null, 'Dónde estabas'), parrafo('En la vuelta 1 elegiste la ' + (antes + 1) + ': ' + C.preguntas[E.p].opciones[antes].texto)),
        el('section', { class: 'bloque maquina', 'aria-label': 'La máquina' }, el('h3', null, 'La máquina'), parrafo('Tu patrón: ' + nombre(pt.de) + ', ' + pt.n + ' de ' + n + '. Lo coherente contigo aquí es la ' + (k + 1) + '.'))),
      caja());
  }

  // ---------- con quién crees que has estado
  function vistaCreencia(h) {
    pon(h, el('h2', null, '¿Con quién has estado?'), E.hoja === 0 && dice(C.creencia.dice), opcionesDe(motor.creencias(), (a) => dos(a.nombre, a.sostiene)));
  }

  // ---------- la entrada al taller
  function vistaTaller(h) {
    pon(h, el('h2', null, vuelta(1)), dice(C.taller.dice), el('h3', { class: 'separado' }, 'Dónde se movió'), parrafo(C.taller.movio.rotulo),
      papel(...C.taller.movio.piezas), boton('Empezar la vuelta 2  [Enter]', 'accion', seguir));
  }

  // ---------- la ficha: el expediente, como el de un autor
  function expediente(entero) {
    const f = motor.ficha();
    const cuenta = (l) => l.map((x) => nombre(x.de) + ' ' + x.n).join(' · ') || 'nadie';
    const ml = f.malaLectura === null ? 'no lo sabías' : f.malaLectura ? 'sí' : 'no';
    const filas = [
      n + ' posiciones · ' + f.desvios + (f.desvios === 1 ? ' desvío' : ' desvíos') + ' · sincronía ' + f.sincronia + ' de ' + n + ' · mala lectura ' + ml,
      'se apoya en: ' + cuenta(f.apoya),
      'critica: ' + cuenta(f.critica),
      'dónde se movió: ' + (f.movidas.map((m) => 'pregunta ' + (m.p + 1) + ' (' + nombre(deDe(m.p, m.a)) + ' → ' + nombre(deDe(m.p, m.b)) + ')').join(' · ') || 'en ninguna'),
      (E.creencia == null ? 'no sabía con quién estaba' : 'creía estar con ' + nombre(E.creencia)) + '; estuvo con ' + f.cabeza.map(nombre).join(' y '),
      'Universo: a quién cita este debate: ' + C.citados.map((x) => x.nombre).join(' · '),
    ];
    if (entero) filas.push('¿vale la pena?: ' + (E.vale == null ? '—' : C.cierre.vale.opciones[E.vale]), '¿para qué?: ' + (E.paraque ? '«' + E.paraque + '»' : '—'));
    return el('section', { class: 'expediente', 'aria-label': 'Tu ficha' }, ...filas.map((t) => el('p', null, t)));
  }

  function vistaFicha(h) {
    pon(h, el('h2', null, 'Tu ficha'), dice(C.cierre.dice || 'Esto es lo que una herramienta así diría de ti.'), expediente(false),
      papel(C.cierre.vale.pieza), opcionesDe(C.cierre.vale.opciones, (t) => rico(t)));
  }

  // ---------- la última pregunta: una línea escrita
  function vistaParaque(h) {
    campo = el('input', { type: 'text', name: 'paraque', maxlength: '300', 'aria-label': 'Tu respuesta', autocomplete: 'off' });
    campo.value = E.paraque;
    campo.addEventListener('input', () => motor.escribir(campo.value));
    const form = el('form', null, campo, el('button', { type: 'submit', class: 'accion' }, 'Cerrar la ficha'));
    form.addEventListener('submit', (ev) => { ev.preventDefault(); motor.escribir(campo.value); seguir(); });
    const P = C.cierre.paraque;
    pon(h, el('h2', null, 'Al final, ¿para qué?'), papel(P.pieza), el('section', { class: 'caja42', 'aria-label': 'Tu respuesta' }, form, P.nota && parrafo(P.nota, 'tenue')));
  }

  // ---------- fin: el expediente entero, el acta, las fuentes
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

  const VISTAS = { portada: vistaPortada, v1: vistaPregunta, creencia: vistaCreencia, taller: vistaTaller, v2: vistaPregunta, ficha: vistaFicha, paraque: vistaParaque, fin: vistaFin };

  motor.suscribir((s) => {
    if (s.tipo === 'vista') {
      if (fichero) URL.revokeObjectURL(fichero);
      fichero = null; acta = null; campo = null;
      charla.hojaNueva(VISTAS[s.vista]);
      pintaMarcador();
    } else if (s.tipo === 'marca') charla.alMarcar(s.pos);
  });
  libro.suscribir(pintaActa);
}
