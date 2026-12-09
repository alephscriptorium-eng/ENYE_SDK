// vueltas.mjs — el motor del quinto tipo de pack: un debate que se juega dos veces.
//
//   portada → v1 (una vista por pregunta) → creencia (una hoja o más) → taller → v2 (otra vez las
//   mismas preguntas) → ficha (con la pregunta de «¿vale la pena?») → paraque (texto) → fin → portada
//
// En la vuelta 1 las cuatro frases de cada pregunta van sin firma. Después dices con quién crees que
// has estado. En la vuelta 2 cada frase va firmada por su paradigma y la máquina te dice qué sería lo
// coherente con tu patrón: mantienes o te mueves. La ficha cuenta lo que ha pasado. No hay aciertos
// ni puntos.
//
// No envuelve recorrido.mjs: aquí no hay líneas que decir una a una ni caminos que se ramifican, y
// fabricarle un recorrido por pregunta pesaría más que hacerlo. Habla el mismo contrato con las
// intenciones (responder, marcar, soltar, sellar, seguir, E.marcada, E.vista, suscribir, reiniciar,
// ir), así que entradas y voces no notan la diferencia. Nunca hay más de cuatro cosas que elegir.
//
//   · E.v1 y E.v2: la posición elegida en cada pregunta (0–3), o null si aún no.
//   · E.p: la pregunta que toca; E.hoja: la hoja de la creencia (de tres en tres paradigmas, y detrás
//     «Otro» si quedan más o «No lo sé» en la última).
//   · E.creencia: el id del paradigma, o null; E.creida dice si ya se ha contestado (null puede ser
//     «No lo sé»). E.vale: la opción elegida en la pregunta del cierre (0–3) o null. E.paraque: el texto.
//   · El texto entra por escribir(texto), solo en la vista «paraque». No sale de aquí: va al estado y
//     al acta.
//
// Sin DOM, sin reloj y sin azar. Avisa como recorrido.mjs ('vista', 'eleccion', 'marca'), con
// { tipo: 'paraque' } al escribir, y con { tipo: 'asiento', asiento } para el acta, como el deslinde:
// «apertura» y «cierre» los firma quien conduce; cada elección, «jugador». Los asientos no llevan
// «sobre»: dos partidas pueden contestar la misma pregunta.
//
// Los paradigmas son el elenco menos quien conduce (C.conduce, «42» si no se dice). Los cálculos de la
// ficha son funciones puras, aparte, para probarlas solas.

// Los ids de los paradigmas, en el orden del elenco.
export const paradigmasDe = (C) => C.elenco.map((a) => a.id).filter((id) => id !== (C.conduce || '42'));
// De qué paradigma es la opción «pos» de la pregunta «p».
const deOpcion = (C, p, pos) => C.preguntas[p].opciones[pos].de;
// Cuántas veces sale cada paradigma en unas elecciones: [{ de, n }] en el orden del elenco.
export const recuento = (C, v) => paradigmasDe(C).map((de) => ({ de, n: v.filter((pos, p) => pos != null && deOpcion(C, p, pos) === de).length }));
// Los más elegidos (los empatados en cabeza, todos); nadie si no se ha elegido nada.
export function cabeza(C, v) {
  const r = recuento(C, v); const m = Math.max(0, ...r.map((x) => x.n));
  return m ? r.filter((x) => x.n === m).map((x) => x.de) : [];
}
// El paradigma más elegido y cuántas veces; con empate, el primero del elenco.
export const patron = (C, v1) => recuento(C, v1).reduce((a, x) => (x.n > a.n ? x : a), { de: null, n: 0 });
// Lo coherente contigo en la pregunta p: la opción del paradigma que más elegiste en la vuelta 1.
// Con empate, tu elección de p si está entre las empatadas; si no, la de posición más baja.
export function sugerencia(C, v1, p) {
  const r = recuento(C, v1);
  const veces = C.preguntas[p].opciones.map((o) => (r.find((x) => x.de === o.de) || { n: 0 }).n);
  const m = Math.max(...veces);
  return veces[v1[p]] === m ? v1[p] : veces.indexOf(m);
}
export const desvios = (v1, v2) => v2.filter((b, p) => b != null && v1[p] != null && b !== v1[p]).length;
export const sincronia = (C, v1, v2) => v2.filter((b, p) => b != null && b === sugerencia(C, v1, p)).length;
// ¿Creías estar con quien no estabas? null si dijiste «No lo sé».
export const malaLectura = (C, v1, creencia) => (creencia == null ? null : !cabeza(C, v1).includes(creencia));
// En quién te apoyas en la vuelta 2, y a quién criticas por ello (los «contra» de esos paradigmas).
export const apoya = (C, v2) => recuento(C, v2).filter((x) => x.n);
export function critica(C, v2) {
  const contra = (de) => [].concat(C.elenco.find((a) => a.id === de).contra || []);
  return paradigmasDe(C).map((de) => ({ de, n: v2.filter((pos, p) => pos != null && contra(deOpcion(C, p, pos)).includes(de)).length })).filter((x) => x.n);
}

export function crearMotorVueltas(C) {
  const conduce = C.conduce || '42';
  const ids = paradigmasDe(C);
  const hojas = Math.ceil(ids.length / 3);
  const nada = () => C.preguntas.map(() => null);
  const NUEVA = () => ({ vista: 'portada', p: 0, hoja: 0, marcada: null, v1: nada(), v2: nada(), creencia: null, creida: false, vale: null, paraque: '' });
  const E = NUEVA();
  const oyentes = [];
  const avisa = (suceso) => { oyentes.forEach((f) => f(suceso)); return suceso; };
  const asienta = (clase, quien, contenido) => avisa({ tipo: 'asiento', asiento: { clase, quien, contenido } });

  const agente = (id) => C.elenco.find((a) => a.id === id) || null;
  const pieza = (id) => C.piezas.find((x) => x.id === id) || null;
  const pregunta = () => C.preguntas[E.p];
  const vuelta = () => (E.vista === 'v1' ? 1 : E.vista === 'v2' ? 2 : 0);

  // La hoja de la creencia: hasta tres paradigmas y, detrás, «Otro» (si quedan) o «No lo sé».
  function creencias() {
    const ultima = E.hoja >= hojas - 1;
    return [...ids.slice(E.hoja * 3, E.hoja * 3 + 3).map(agente), ultima ? { id: null, nombre: C.creencia.nose } : { otro: true, nombre: C.creencia.otro }];
  }
  function opciones() {
    if (vuelta()) return pregunta().opciones;
    if (E.vista === 'creencia') return creencias();
    if (E.vista === 'ficha') return C.cierre.vale.opciones;
    return [];
  }
  const libre = (pos) => Number.isInteger(pos) && pos >= 0 && pos < opciones().length;

  function ir(vista) {
    E.vista = vista; E.marcada = null;
    avisa({ tipo: 'vista', vista });
  }

  // Lo que cuenta la ficha, con lo elegido hasta ahora.
  function ficha() {
    const { v1, v2 } = E;
    return {
      patron: patron(C, v1), cabeza: cabeza(C, v1), desvios: desvios(v1, v2), sincronia: sincronia(C, v1, v2),
      malaLectura: E.creida ? malaLectura(C, v1, E.creencia) : null, apoya: apoya(C, v2), critica: critica(C, v2),
      movidas: v2.map((b, p) => ({ p, a: v1[p], b })).filter((m) => m.a != null && m.b != null && m.a !== m.b),
    };
  }

  // Una elección deja su asiento y avisa; después se pasa de vista.
  function guarda(pos, opcion, contenido) {
    asienta('eleccion', 'jugador', contenido);
    return avisa({ tipo: 'eleccion', pos, opcion, ...contenido });
  }

  function responder(pos) {
    if (!libre(pos)) return null;
    E.marcada = null;
    const o = opciones()[pos];
    if (E.vista === 'creencia') {
      if (o.otro) { const s = avisa({ tipo: 'eleccion', pos, opcion: o }); E.hoja += 1; ir('creencia'); return s; }
      E.creencia = o.id; E.creida = true;
      const s = guarda(pos, o, { pregunta: 'creencia', de: o.id });
      ir('taller'); return s;
    }
    if (E.vista === 'ficha') {
      E.vale = pos;
      const s = guarda(pos, o, { pregunta: C.cierre.vale.pieza, pos, texto: o });
      ir('paraque'); return s;
    }
    const v = vuelta();
    E['v' + v][E.p] = pos;
    const s = guarda(pos, o, { vuelta: v, pregunta: pregunta().id, pos, texto: o.texto, de: o.de, ...(v === 2 ? { sugerida: sugerencia(C, E.v1, E.p) } : {}) });
    if (E.p + 1 < C.preguntas.length) { E.p += 1; ir(E.vista); } else ir(v === 1 ? 'creencia' : 'ficha');
    return s;
  }

  function marcar(pos) {
    if (!libre(pos)) return false;
    if (E.marcada !== pos) { E.marcada = pos; avisa({ tipo: 'marca', pos }); }
    return true;
  }
  function soltar() {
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

  const resumen = () => ({ v1: [...E.v1], v2: [...E.v2], creencia: E.creencia, ...ficha(), vale: E.vale, paraque: E.paraque });

  // La acción principal. Donde hay que elegir (una pregunta, la creencia, la ficha) no hace nada.
  function seguir() {
    switch (E.vista) {
      case 'portada':
        Object.assign(E, NUEVA());
        asienta('apertura', conduce, { pack: C.id, preguntas: C.preguntas.map((q) => q.id) });
        ir('v1'); return true;
      case 'taller': E.p = 0; ir('v2'); return true;
      case 'paraque': asienta('cierre', conduce, resumen()); ir('fin'); return true;
      case 'fin': reiniciar(); return true;
      default: return false;
    }
  }

  function reiniciar() { Object.assign(E, NUEVA()); ir('portada'); }

  return {
    C, E, agente, pieza, pregunta, opciones, creencias, ficha, resumen,
    sugerencia: () => sugerencia(C, E.v1, E.p),
    ir, responder, marcar, soltar, sellar, seguir, escribir, reiniciar,
    suscribir(f) { oyentes.push(f); },
  };
}
