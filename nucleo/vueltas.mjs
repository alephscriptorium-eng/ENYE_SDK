// vueltas.mjs — el motor del quinto tipo de pack: un debate que se juega dos veces, con una visita en medio.
//
//   portada → v1 (una vista por nudo) → visita (un recorrido con el elenco) → visto → v2 (los mismos
//   nudos) → ficha (dónde te moviste y «¿vale la pena?») → paraque (texto) → fin → portada
//
// En la vuelta 1 cada nudo trae sus citas, lo que hay que saber y cuatro posiciones: un titular y su razón,
// sin decir de quién sale cada una. Entre vuelta y vuelta se visita la herramienta de la que se habla.
// En la vuelta 2 vuelven los mismos nudos con lo visto y, bajo cada posición, la cita de la que viene. La
// ficha cuenta dónde te moviste y de quién son las frases de las que salen tus posiciones finales. No hay
// aciertos ni puntos.
//
// La visita es un recorrido de los de siempre, y la anda recorrido.mjs sin tocarlo: es la técnica con la
// que el deslinde aloja su niebla (nucleo/deslinde.mjs) y los tramos sus recorridos (nucleo/tramos.mjs).
// Se entra sin portada ni elenco, directo al primer paso; mientras dura, las intenciones van a ese motor
// y sus avisos se reenvían; su fin lleva a la vista «visto».
//
// Habla el contrato de las intenciones (responder, marcar, soltar, sellar, seguir, E.marcada, E.vista,
// suscribir, reiniciar, ir), así que entradas y voces no notan la diferencia. Nunca hay más de cuatro
// cosas que elegir.
//
//   · E.v1 y E.v2: la posición elegida en cada nudo (0–3), o null si aún no. E.n: el nudo que toca.
//   · E.camino: los pasos de la visita, cuando ha acabado. E.vale: la opción elegida en «¿vale la pena?»
//     (0–3) o null. E.paraque: el texto.
//   · El texto entra por escribir(texto), solo en la vista «paraque». No sale de aquí: va al estado y al acta.
//
// Sin DOM, sin reloj y sin azar. Avisa como recorrido.mjs ('vista', 'eleccion', 'marca'; en la visita,
// además, 'paso' y 'linea'), con { tipo: 'paraque' } al escribir, y con { tipo: 'asiento', asiento } para
// el acta, como el deslinde: «apertura» y «cierre» los firma quien conduce; cada elección, «jugador». Los
// asientos no llevan «sobre»: dos partidas pueden contestar el mismo nudo. Las cuentas de la ficha son
// funciones puras, aparte, para probarlas solas.

import { crearMotorRecorridos } from './recorrido.mjs';

// Dónde se movió alguien: los nudos con elección en las dos vueltas y distinta, [{ n, a, b }].
export const movidas = (v1, v2) => v2.map((b, n) => ({ n, a: v1[n], b })).filter((m) => m.a != null && m.b != null && m.a !== m.b);
// El autor de la cita de la que sale la posición «pos» del nudo «n», o null.
export function autorDe(C, n, pos) {
  const o = C.nudos[n] && C.nudos[n].posiciones[pos];
  const x = o && C.piezas.find((p) => p.id === o.pieza);
  return x ? x.autor : null;
}
// De quién son las frases de las que salen unas posiciones: [{ autor, n }], de más a menos veces y, si
// empatan, por orden de aparición.
export function cerca(C, v) {
  const r = [];
  v.forEach((pos, n) => {
    const autor = pos == null ? null : autorDe(C, n, pos);
    if (!autor) return;
    const x = r.find((y) => y.autor === autor);
    if (x) x.n += 1; else r.push({ autor, n: 1 });
  });
  return r.sort((a, b) => b.n - a.n);
}

export function crearMotorVueltas(C) {
  const conduce = C.conduce || '42';
  const nada = () => C.nudos.map(() => null);
  const NUEVA = () => ({ vista: 'portada', n: 0, marcada: null, v1: nada(), v2: nada(), camino: [], vale: null, paraque: '' });
  const E = NUEVA();
  const oyentes = [];
  const avisa = (suceso) => { oyentes.forEach((f) => f(suceso)); return suceso; };
  const asienta = (clase, quien, contenido) => avisa({ tipo: 'asiento', asiento: { clase, quien, contenido } });

  // La visita, como un pack de recorridos de un solo recorrido. Sus fuentes son las del pack.
  const sub = crearMotorRecorridos({ ...C, recorridos: [{ fuentes: C.fuentes, ...C.visita }] });

  const agente = (id) => C.elenco.find((a) => a.id === id) || null;
  const pieza = (id) => C.piezas.find((x) => x.id === id) || null;
  const nudo = () => C.nudos[E.n];
  const vuelta = () => (E.vista === 'v1' ? 1 : E.vista === 'v2' ? 2 : 0);

  function opciones() {
    if (vuelta()) return nudo().posiciones;
    if (E.vista === 'visita') return sub.opciones();
    if (E.vista === 'ficha') return C.cierre.vale.opciones;
    return [];
  }
  const libre = (pos) => Number.isInteger(pos) && pos >= 0 && pos < opciones().length;

  function ir(vista) {
    E.vista = vista; E.marcada = null;
    avisa({ tipo: 'vista', vista });
  }

  // La visita se oye solo mientras dura. Sus pasos llegan como { tipo: 'paso' }; sus líneas, marcas y
  // elecciones, tal cual; su fin lleva a «visto». Su portada y su elenco no se ven nunca.
  sub.suscribir((s) => {
    if (E.vista !== 'visita') return;
    E.marcada = sub.E.marcada;
    if (s.tipo !== 'vista') avisa(s);
    else if (s.vista === 'paso') avisa({ tipo: 'paso', paso: sub.paso() });
    else if (s.vista === 'fin') { E.camino = [...sub.E.camino]; ir('visto'); }
  });
  function entrarEnVisita() {
    sub.reiniciar(); sub.responder(0);
    ir('visita'); sub.seguir();
  }

  const resumen = () => ({ v1: [...E.v1], v2: [...E.v2], camino: [...E.camino], movidas: movidas(E.v1, E.v2), cerca: cerca(C, E.v2), vale: E.vale, paraque: E.paraque });

  // Una elección deja su asiento y avisa; después se pasa de vista.
  function guarda(pos, opcion, contenido) {
    asienta('eleccion', 'jugador', contenido);
    return avisa({ tipo: 'eleccion', pos, opcion, ...contenido });
  }

  function responder(pos) {
    if (!libre(pos)) return null;
    if (E.vista === 'visita') return sub.responder(pos);
    E.marcada = null;
    const o = opciones()[pos];
    if (E.vista === 'ficha') {
      E.vale = pos;
      const s = guarda(pos, o, { pregunta: 'vale', pos, texto: o.texto });
      ir('paraque'); return s;
    }
    const v = vuelta();
    E['v' + v][E.n] = pos;
    const s = guarda(pos, o, { vuelta: v, nudo: nudo().id, pos, texto: o.titular, de: autorDe(C, E.n, pos) });
    if (E.n + 1 < C.nudos.length) { E.n += 1; ir(E.vista); } else if (v === 1) entrarEnVisita(); else ir('ficha');
    return s;
  }

  function marcar(pos) {
    if (!libre(pos)) return false;
    if (E.vista === 'visita') return sub.marcar(pos);
    if (E.marcada !== pos) { E.marcada = pos; avisa({ tipo: 'marca', pos }); }
    return true;
  }
  function soltar() {
    if (E.vista === 'visita') return sub.soltar();
    if (E.marcada === null) return false;
    E.marcada = null; avisa({ tipo: 'marca', pos: null });
    return true;
  }
  function sellar() { return E.marcada === null ? null : responder(E.marcada); }

  // La respuesta de texto: solo en su vista, recortada a 300 caracteres (por puntos de código: un emoji
  // no se parte por la mitad).
  function escribir(texto) {
    if (E.vista !== 'paraque') return false;
    E.paraque = Array.from(String(texto == null ? '' : texto).trim()).slice(0, 300).join('');
    avisa({ tipo: 'paraque', texto: E.paraque });
    return true;
  }

  // La acción principal. Donde hay que elegir (un nudo, la ficha) no hace nada; en la visita, la suya.
  function seguir() {
    switch (E.vista) {
      case 'portada':
        Object.assign(E, NUEVA());
        asienta('apertura', conduce, { pack: C.id, nudos: C.nudos.map((q) => q.id) });
        ir('v1'); return true;
      case 'visita': return sub.seguir();
      case 'visto': E.n = 0; ir('v2'); return true;
      case 'paraque': asienta('cierre', conduce, resumen()); ir('fin'); return true;
      case 'fin': reiniciar(); return true;
      default: return false;
    }
  }

  function reiniciar() { Object.assign(E, NUEVA()); ir('portada'); }

  return {
    C, E, visita: sub, agente, pieza, nudo, opciones, resumen,
    ir, responder, marcar, soltar, sellar, seguir, escribir, reiniciar,
    suscribir(f) { oyentes.push(f); },
  };
}
