// tramos.mjs — el motor del cuarto tipo de pack: varios tramos en una partida, cada uno de un tipo
// que ya existe. El primer uso es un juego de preguntas y, detrás, un recorrido:
//
//   portada → nivel → rondas → cierre (el recuento) → elenco → pasos → fin → final (el gran final)
//
// No juega nada por sí mismo. Crea el motor de cada tramo (motor.mjs o recorrido.mjs, sin tocarlos)
// con lo común del pack y lo del tramo, le pasa las intenciones al que toca y reenvía sus avisos
// mientras es el que toca: la técnica con la que el deslinde aloja su niebla. Lo que cambia es cómo
// acaba cada uno: el juego se queda en su vista «final» y el recorrido vuelve a su «portada». Esas
// dos vistas no se reenvían: el motor pasa al tramo siguiente o, tras el último, a su vista «final».
//
//   · Un tramo de recorridos entra directo en su primer recorrido, por la vista «elenco».
//   · E.tramo es el tramo activo; E.vista, E.marcada y E.puntos son espejo del motor activo (los
//     puntos, la suma de los tramos que los tienen): los anfitriones leen E.puntos y E.vista.
//   · E.ruta son las opciones elegidas en el recorrido; E.fin, el paso donde acabó.
//   · El pronóstico de una opción (0–100) se pinta dentro de su texto, «… · 97 %»: así la pantalla
//     de los recorridos lo enseña sin saber que existe. Lo dicho (la burbuja de «Tú», opcion.dicho) va sin él.
//   · R es el motor del último tramo de recorridos: el gran final pinta sus finales.
//   · fachadas[i] es el motor del tramo i para su pantalla: no le llegan las vistas que no se pintan
//     («final» en un juego, «portada» en un recorrido), y en un recorrido «reiniciar» no acaba el tramo.

import { crearMotor } from './motor.mjs';
import { crearMotorRecorridos } from './recorrido.mjs';

export function crearMotorTramos(C, opciones) {
  const { tramos, ...comun } = C;
  const juego = tramos.map((t) => t.tipo === 'juego');
  const conPronostico = (o) => (o.pronostico == null ? o : { ...o, dicho: o.texto, texto: o.texto + ' · ' + o.pronostico + ' %' });
  const deRecorridos = (t) => ({ ...t, recorridos: t.recorridos.map((r) => ({ ...r, pasos: r.pasos.map((p) => ({ ...p, opciones: p.opciones && p.opciones.map(conPronostico) })) })) });
  const subs = tramos.map((t, i) => (juego[i] ? crearMotor({ ...comun, ...t }, opciones) : crearMotorRecorridos({ ...comun, ...deRecorridos(t) })));
  const acaba = (i) => (juego[i] ? 'final' : 'portada');
  const k = juego.lastIndexOf(false); // el último tramo de recorridos: al que vuelve «probar otro camino»
  let fin = false; let entrando = false;
  const oyentes = [];
  const avisa = (suceso) => { oyentes.forEach((f) => f(suceso)); return suceso; };
  const activo = () => subs[E.tramo];
  const E = {
    tramo: 0, ruta: [], fin: null,
    get vista() { return fin ? 'final' : activo().E.vista; },
    get marcada() { return fin ? null : activo().E.marcada; },
    get puntos() { return subs.reduce((n, m) => n + (m.E.puntos || 0), 0); },
  };
  const calla = (m) => { entrando = true; m.reiniciar(); entrando = false; E.ruta = []; };

  function entrar(i) {
    E.tramo = i; fin = false;
    if (juego[i]) return subs[i].reiniciar();
    calla(subs[i]); subs[i].responder(0);
  }

  function ir(vista) {
    if (vista === 'portada') return entrar(0);
    if (vista !== 'final') return activo().ir(vista);
    fin = true;
    avisa({ tipo: 'vista', vista });
  }

  subs.forEach((m, i) => m.suscribir((s) => {
    if (i !== E.tramo || fin || entrando) return;
    if (s.tipo === 'vista' && s.vista === acaba(i)) {
      E.fin = m.E.paso;
      return i + 1 < subs.length ? entrar(i + 1) : ir('final');
    }
    if (!juego[i] && s.opcion) E.ruta.push(s.opcion);
    avisa(s);
  }));

  const fachadas = subs.map((m, i) => ({
    ...m,
    suscribir(f) { m.suscribir((s) => { if (s.vista !== acaba(i)) f(s); }); },
    reiniciar: juego[i] ? m.reiniciar : () => calla(m),
  }));

  const delega = (q, nada) => (...a) => (fin ? nada : activo()[q](...a));

  return {
    C, E, subs, fachadas, R: subs[k],
    ir,
    responder: delega('responder', null), marcar: delega('marcar', false), soltar: delega('soltar', false), sellar: delega('sellar', null),
    seguir: () => !fin && activo().seguir(),
    // «Probar otro camino»: vuelve a entrar en el último tramo de recorridos, con los puntos que hay.
    otroCamino: () => entrar(k),
    reiniciar() { subs.forEach((m, i) => { if (i) calla(m); }); entrar(0); },
    suscribir(f) { oyentes.push(f); },
  };
}
