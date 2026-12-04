// mesa.mjs — lo que se ve en un pack de deslinde. Escucha a deslinde.mjs y pinta.
//
// Hermana de pantallas.mjs y escenario.mjs: no decide nada, y lo que se pulsa sale como intención.
// Una vista por cada una del motor:
//   inventario   la portada: qué se trae (las cartas) y a dónde puede ir (las cuatro zonas)
//   mesa         las zonas con lo ya sellado, las cartas apartadas para la elección y la mano
//   carta        la carta sacada y las cuatro zonas; lo fallado queda tachado
//   sellada      el acierto y lo que dice el elenco
//   niebla       el recorrido alojado: lo pinta charla.mjs, como en un pack de recorridos (sin las
//                capas ni el cuaderno, que aquí no se usan)
//   decision     las consecuencias que enseña el elenco y las opciones, cada una con su motivo
//   papel        las tres capas, una a una, y debajo lo elegido, con su motivo y su cláusula
//   sello, fin   el resumen, la cobertura y el acta
// El marcador de cobertura está siempre a la vista, en la barra.
//
// Quien conduce habla con lo que trae el pack: sus frases al sellar cada carta y en la niebla. Lo
// demás que se lee (títulos, avisos, botones) son rótulos de la pantalla y no se le atribuyen.
//
// El acta no la escribe la pantalla: la lleva el libro (nucleo/libro.mjs), y aquí se enseña y se da
// a guardar como fichero. Nada sale a la red.

import { el, rico, parrafo, boton } from './dom.mjs';
import { crearCharla } from './charla.mjs';

const ACTOS = ['Inventario', 'Deslinde', 'La elección', 'Papel', 'Sello'];
const EN_MEMORIA = 'El acta vive solo en la memoria de esta página: al recargar se pierde. No se envía a ningún sitio.';

export function crearMesa({ motor, intenciones, anfitrion, libro }) {
  const C = motor.C;
  const E = motor.E;
  const N = motor.niebla;
  const marcador = document.getElementById('marcador');
  const hechos = C.cartas.filter((c) => c.clase === 'hecho').length;
  let veredicto = null; // dónde se dice un fallo, ante una carta
  let acta = null;      // dónde se enseña el acta, al final
  let apartada = null;  // la carta que se acaba de apartar: se dice una vez
  let fichero = null;   // la dirección del acta para descargar, mientras está a la vista

  const seguir = () => intenciones.seguir();
  // Dos renglones: lo que es y, más tenue, lo que hay que saber de ello.
  const dos = (a, b, rotulo = '') => {
    const f = document.createDocumentFragment();
    f.append(el('b', null, rico(a)));
    if (b) f.append(el('br'), el('span', { class: 'tenue' }, rotulo, rico(b)));
    return f;
  };
  // Una opción se lee con su motivo: elegirla es elegir también el porqué.
  const conMotivo = (o) => dos(o.texto, o.motivo, 'Motivo: ');
  const charla = crearCharla({ R: N, intenciones, deOpcion: conMotivo, conduce: C.conduce });
  const { burbuja, opcionesDe } = charla;

  const titulo = (c) => (c.n ? 'Carta ' + c.n + ' · ' : '') + c.titulo;
  const zonaDe = (c) => C.zonas.find((z) => z.id === c.zona);
  const hablan = (lineas) => el('section', { class: 'charla', 'aria-label': 'Lo que dice el elenco' }, ...lineas.map((l) => burbuja(l.quien, l.dice)));
  const pregunta = (t) => el('p', { class: 'pregunta separado' }, t);

  function pintaMarcador() {
    marcador.textContent = '';
    ['acto ', E.acto + '/5 ' + ACTOS[E.acto - 1], '  selladas ', E.selladas.length + '/' + hechos, '  cobertura ', String(E.cobertura)]
      .forEach((t, i) => { marcador.append(i % 2 ? el('b', null, t) : document.createTextNode(t)); });
  }

  // Las cuatro zonas, cada una con lo que ya tiene sellado.
  const zonas = () => el('div', { class: 'bloques mesa' }, ...C.zonas.map((z) => el('div', { class: 'bloque' }, el('h3', null, z.nombre), parrafo(z.es, 'tenue'),
    ...C.cartas.filter((c) => c.zona === z.id && E.selladas.includes(c.id)).map((c) => parrafo('■ ' + titulo(c))))));

  // La carta, en papel: de dónde sale y, si ya está sellada, el sello de su zona.
  const naipe = (c, sellada) => el('section', { class: 'papel', 'aria-label': 'La carta' },
    parrafo('Sale de', 'quien'), parrafo(c.origen, 'dice'), sellada ? el('span', { class: 'sello ok' }, zonaDe(c).nombre) : null);

  // Lo que queda escrito de una elección: de qué carta, qué, por qué y lo que añade al papel.
  const escrito = (x) => el('div', { class: 'leccion' }, dos(x.elegida, x.motivo, titulo(C.cartas.find((c) => c.id === x.carta)) + '. Motivo: '),
    x.clausula ? parrafo('Añade al papel: ' + x.clausula) : null);

  function pinta() {
    veredicto = null; acta = null;
    if (fichero) URL.revokeObjectURL(fichero);
    fichero = null;
    charla.hojaNueva(VISTAS[E.vista]);
    apartada = null;
    pintaMarcador();
  }

  // ---------- 1 · inventario
  function vistaInventario(hoja) {
    hoja.append(el('h1', null, C.titulo), parrafo(C.lema, 'lema'));
    [].concat(C.portada || []).forEach((t) => { hoja.append(parrafo(t)); });
    const lista = el('ul', { class: 'niveles' });
    C.cartas.forEach((c) => { lista.append(el('li', null, dos(titulo(c), c.origen))); });
    hoja.append(el('h3', { class: 'separado' }, 'Traes ' + C.cartas.length + ' cartas'), lista, el('h3', null, 'Cuatro zonas'), zonas());
    if (C.avisoGuion) hoja.append(parrafo(C.avisoGuion + (C.corte ? ' Guion a fecha de ' + C.corte + '.' : ''), 'tenue'));
    hoja.append(parrafo(EN_MEMORIA, 'tenue'), boton('Empezar el deslinde', 'accion', seguir));
  }

  // ---------- 2 · deslinde
  function vistaMesa(hoja) {
    hoja.append(el('h2', null, 'La mesa'));
    if (apartada) hoja.append(parrafo('«' + titulo(apartada) + '» es de decisión: no tiene zona. Queda apartada para la elección. No cuesta cobertura.', 'aviso'));
    hoja.append(zonas());
    if (E.apartadas.length) hoja.append(parrafo('Apartadas para la elección: ' + E.apartadas.map((id) => titulo(C.cartas.find((c) => c.id === id))).join(' · ') + '.', 'nota'));
    hoja.append(pregunta('¿Qué carta sacas?'), opcionesDe(motor.mano(), (c) => dos(titulo(c), c.origen)));
    const resto = motor.mazo().length - motor.mano().length;
    if (resto) hoja.append(parrafo('Quedan ' + resto + ' más en el mazo.', 'tenue'));
    if (anfitrion.voces && anfitrion.voces.length) hoja.append(charla.cajaElenco(anfitrion.voces, C.sugerencias));
  }

  function vistaCarta(hoja) {
    const c = motor.carta();
    veredicto = el('div', { class: 'veredicto', role: 'status', 'aria-live': 'polite' });
    hoja.append(el('h2', null, titulo(c)), naipe(c), pregunta('¿En qué zona cae?'), opcionesDe(C.zonas, (z) => dos(z.nombre, z.es)), veredicto);
    E.falladas.forEach(tacha);
  }
  function tacha(pos) {
    const b = charla.botones()[pos];
    b.disabled = true; b.classList.add('fallada'); b.classList.remove('marcada');
    b.querySelector('.tecla').textContent = '[✕]';
  }
  function alFallar(s) {
    if (!veredicto) return;
    tacha(s.pos);
    veredicto.textContent = '';
    veredicto.append(el('p', { class: 'linea mal' }, '✕ No es «' + C.zonas[s.pos].nombre + '». Cobertura: −' + C.cobertura.fallo + ', queda ' + s.cobertura + '.'));
    pintaMarcador();
  }

  function vistaSellada(hoja) {
    const c = motor.carta();
    const n = E.falladas.length;
    hoja.append(el('h2', null, titulo(c)), naipe(c, true),
      el('p', { class: 'linea bien' }, '✓ Sellada en «' + zonaDe(c).nombre + '»' + (n ? ', con ' + n + (n > 1 ? ' fallos' : ' fallo') : ', a la primera') + '. Queda escrito en el acta.'),
      hablan(c.frases), boton(c.niebla ? 'Entrar en la niebla' : 'Seguir', 'accion', seguir));
  }

  // La niebla es un recorrido: sus pasos los pinta charla.mjs. Aquí, de qué carta es y su final.
  function vistaNiebla(hoja) {
    hoja.append(parrafo('En la niebla · ' + titulo(motor.carta()), 'caso'));
    if (N.E.vista !== 'fin') { charla.vistaPaso(hoja); return; }
    const fin = N.paso().fin;
    const llevas = el('ul', { class: 'llevas' });
    fin.llevas.forEach((t) => { llevas.append(el('li', null, rico(t))); });
    hoja.append(el('h2', null, fin.titulo), parrafo(fin.texto), llevas, el('h3', { class: 'separado' }, 'Queda escrito en el acta'), escrito(E.elegidas[E.elegidas.length - 1]), boton('Seguir', 'accion', seguir));
  }

  // ---------- 3 · la elección
  function vistaDecision(hoja) {
    const c = motor.carta();
    hoja.append(el('h2', null, titulo(c)), naipe(c),
      parrafo('Aquí no hay acierto ni fallo. Cada cual enseña una consecuencia; eliges tú, y queda escrito con su motivo.', 'nota'),
      hablan(c.consecuencias), pregunta(c.pregunta), opcionesDe(c.opciones, conMotivo));
  }

  // ---------- 4 · papel
  function vistaPapel(hoja) {
    const P = C.papel;
    const capas = el('section', { class: 'capas', 'aria-label': 'El papel, en tres capas' },
      el('div', { class: 'capa-icono' }, el('span', { class: 'simbolo' }, P.icono), el('span', null, 'Capa ' + E.capa + ' de 3')));
    if (E.capa > 1) capas.append(el('p', { class: 'capa-resumen' }, rico(P.resumen)));
    if (E.capa > 2) capas.append(el('p', { class: 'capa-original' }, rico(P.original)));
    hoja.append(el('h2', null, 'El papel'), capas, el('h3', { class: 'separado' }, 'Lo que has elegido'), ...E.elegidas.map(escrito),
      boton(E.capa < 3 ? 'Siguiente capa  [Enter]' : 'Sellar el acuerdo', 'accion', seguir));
  }

  // ---------- 5 · sello y fin
  function vistaCierre(hoja) {
    const r = motor.resumen();
    const fin = E.vista === 'fin';
    hoja.append(el('h2', null, fin ? 'Partida cerrada' : 'El sello'), el('p', { class: 'puntuacion' }, String(r.cobertura)), parrafo('de cobertura, sobre ' + C.cobertura.inicial, 'tenue'),
      el('ul', { class: 'resumen' }, el('li', null, 'Cartas selladas: ' + r.selladas + ' de ' + hechos + '.'), el('li', null, 'Fallos: ' + r.fallos + '.'), el('li', null, 'Elecciones con su motivo: ' + r.elegidas + '.')));
    acta = el('section', { class: 'acta', 'aria-label': 'El acta' });
    hoja.append(acta);
    pintaActa();
    if (!fin) { hoja.append(boton('Cerrar la partida', 'accion', seguir)); return; }
    hoja.append(charla.fuentesDe(C.fuentes, 'Fuentes' + (C.corte ? ' (a ' + C.corte + ')' : '')));
    if (anfitrion.voces && anfitrion.voces.length) hoja.append(charla.cajaElenco(anfitrion.voces, C.sugerencias));
    hoja.append(boton('Otra partida', 'accion secundaria', () => { anfitrion.alReiniciar(); motor.reiniciar(); }));
  }

  // El acta, tal como está ahora: las huellas tardan un instante, así que se repinta cuando cambia.
  function pintaActa() {
    if (!acta) return;
    const r = libro.registro();
    const lista = el('ol', { class: 'camino' });
    const valen = libro.vigentes();
    r.asientos.forEach((a) => { lista.append(el('li', valen.includes(a) ? null : { class: 'tenue' }, el('b', null, a.clase), ' · ' + a.quien + (a.sobre ? ' · ' + a.sobre : '') + ' · ', el('code', null, a.huella.slice(7, 19) + '…'), valen.includes(a) ? '' : ' · ya no vale')); });
    if (fichero) URL.revokeObjectURL(fichero);
    fichero = URL.createObjectURL(new Blob([JSON.stringify(libro.exportar(), null, 1)], { type: 'application/json' }));
    acta.textContent = '';
    acta.append(el('h3', { class: 'separado' }, 'El acta de «' + r.obra + '»: ' + r.asientos.length + ' asientos'), lista,
      ...libro.fallos.map((f) => parrafo('No ha entrado en el acta: ' + f, 'aviso')), parrafo(EN_MEMORIA, 'tenue'),
      el('a', { class: 'accion secundaria', href: fichero, download: 'acta-' + r.obra.replace(/[^\w.-]+/g, '-') + '.json' }, 'Descargar el acta'));
  }

  const VISTAS = { inventario: vistaInventario, mesa: vistaMesa, carta: vistaCarta, sellada: vistaSellada, niebla: vistaNiebla, decision: vistaDecision, papel: vistaPapel, sello: vistaCierre, fin: vistaCierre };

  // Al entrar en la niebla el motor avisa de la vista y, enseguida, del paso: se pinta con el paso.
  motor.suscribir((s) => {
    if (s.tipo === 'vista' ? s.vista !== 'niebla' : ['paso', 'fin', 'capa'].includes(s.tipo)) pinta();
    else if (s.tipo === 'linea') charla.alLinea(s);
    else if (s.tipo === 'marca') charla.alMarcar(s.pos);
    else if (s.tipo === 'fallo') alFallar(s);
    else if (s.tipo === 'apartada') apartada = s.carta;
  });
  libro.suscribir(pintaActa);
}
