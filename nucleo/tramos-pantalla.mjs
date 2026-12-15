// tramos-pantalla.mjs — lo que se ve en un pack de tramos. Escucha a tramos.mjs y pinta poco.
//
// Las pantallas de cada tramo son las de siempre: pantallas.mjs para el juego y escenario.mjs para
// los recorridos, cada una con la fachada de su motor (nucleo/tramos.mjs), así que solo pinta cuando
// avisa el suyo y nunca la vista con la que su tramo acaba. Aquí quedan tres cosas:
//   · la rejilla de una ronda que la traiga (casillas, una señalada y un cartel que sale al acertar);
//   · los puntos en el marcador mientras se anda el recorrido;
//   · el gran final: la apuesta, tu ruta, las barras de los finales con su pronóstico, el
//     calendario y la lección, con lo del anfitrión (pintaFinal) y dos salidas: otro camino o volver.
// La pregunta que llega por una intención va a la caja del tramo activo.

import { el, parrafo, boton } from './dom.mjs';
import { crearPantallas } from './pantallas.mjs';
import { crearEscenario } from './escenario.mjs';

export function crearPantallasTramos({ motor, intenciones, anfitrion }) {
  const { C, E } = motor;
  const pantalla = document.getElementById('pantalla');
  const marcador = document.getElementById('marcador');
  const destinos = [];
  // Un párrafo si hay texto; si no, nada (el() se salta lo vacío).
  const p = (t, clase) => t && parrafo(t, clase);
  const puntos = () => el('b', null, String(E.puntos));

  motor.fachadas.forEach((m, i) => {
    const juego = C.tramos[i].tipo === 'juego';
    (juego ? crearPantallas : crearEscenario)({ motor: m, intenciones: { ...intenciones, recibePreguntas: (f) => { destinos[i] = f; } }, anfitrion });
    // Se oye después de su pantalla: lo de aquí se pinta encima de lo que ella acaba de pintar.
    m.suscribir((s) => {
      if (!juego) { if (s.tipo === 'vista' || s.tipo === 'linea') marcador.append('  puntos ', puntos()); return; }
      const r = E.vista === 'ronda' && m.ronda().rejilla;
      if (r && s.tipo === 'vista') {
        const fila = el('div', { class: 'casillas' });
        r.casillas.forEach((t, k) => { fila.append(el('span', { class: k === r.senalada ? 'casilla senalada' : 'casilla' }, t)); });
        pantalla.querySelector('.papel').append(el('div', { class: 'rejilla' }, p(r.placa, 'placa'), fila, p(r.nota, 'tenue')));
      } else if (r && s.tipo === 'acierto') pantalla.querySelector('.rejilla').append(parrafo(r.cartel, 'cartel'));
    });
  });

  intenciones.recibePreguntas((t) => E.vista !== 'final' && Boolean(destinos[E.tramo]) && destinos[E.tramo](t));

  // ---------- el gran final
  function granFinal() {
    const F = C.final;
    const ruta = el('ol', { class: 'camino' });
    E.ruta.forEach((o) => { ruta.append(el('li', null, o.corto || o.texto)); });
    const barras = el('div', { class: 'barras' });
    motor.R.recorrido().pasos.forEach((x) => {
      const n = x.fin && x.fin.pronostico;
      if (n == null) return;
      const b = el('i'); b.style.width = n + '%';
      barras.append(el('p', { class: x.id === E.fin ? 'barra elegida' : 'barra' }, el('span', null, x.fin.titulo), el('span', { class: 'pista' }, b), el('b', null, n + ' %')));
    });
    const cal = el('ul', { class: 'calendario' });
    F.calendario.forEach((c) => { cal.append(el('li', null, el('b', null, c.cuando), ' ' + c.que)); });
    const h = el('h2', { tabindex: '-1' }, F.titulo);
    const hoja = el('div', { class: 'hoja' }, p(F.antetitulo, 'caso'), h, p(F.lema, 'lema'),
      el('section', { class: 'papel' }, parrafo(F.apuesta, 'dice'), p(F.dato, 'dato'), F.sello && el('span', { class: 'sello ' + F.sello.tono }, F.sello.texto)),
      el('p', { class: 'puntuacion' }, String(E.puntos)), parrafo('puntos', 'tenue'),
      el('h3', { class: 'separado' }, 'Tu ruta'), ruta, barras.firstChild && el('h3', null, F.barras), barras, el('h3', null, F.calendarioTitulo), cal, parrafo(F.leccion, 'leccion'), p(F.nota, 'nota'));
    pantalla.textContent = '';
    pantalla.append(hoja);
    anfitrion.pintaFinal(hoja);
    hoja.append(el('div', { class: 'acciones' }, boton('Probar otro camino', 'accion', motor.otroCamino),
      boton('Volver a jugar', 'accion secundaria', () => { anfitrion.alReiniciar(); motor.reiniciar(); })));
    marcador.textContent = '';
    marcador.append('puntos ', puntos());
    pantalla.scrollTop = 0;
    h.focus({ preventScroll: true });
  }

  motor.suscribir((s) => { if (s.vista === 'final') granFinal(); });
}
