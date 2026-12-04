// deslinde.mjs — el motor del tercer tipo de pack: una mesa con cuatro zonas y un mazo de cartas.
//
// Es la tercera dinámica de una misma línea, no un motor aparte:
//   · una carta de hecho se juega como una ronda de motor.mjs: se responde hasta acertar, cada fallo
//     cuesta y lo fallado no se repite. No se carga motor.mjs: de él solo valdría la respuesta (su
//     marcador sube y el de aquí baja, baraja las opciones y aquí las zonas no se mueven);
//   · una carta en la niebla abre un recorrido, y lo anda recorrido.mjs tal cual, sin tocarlo;
//   · lo nuevo es la mesa (sacar una carta y llevarla a una zona) y la carta de decisión.
//
//   1 Inventario → 2 Deslinde (mesa → carta → sellada → niebla) → 3 La elección → 4 Papel → 5 Sello
//
// Reglas (decididas el 4 de diciembre de 2026):
//   · La niebla es una zona. Una carta cuya zona cierta es la niebla se acierta sellándola allí, y
//     entonces abre su recorrido, que acaba en una elección con motivo.
//   · Una carta de decisión sacada en el acto 2 no se rechaza ni cuesta: se aparta para el acto 3.
//     Queda en E.apartadas, a la vista, y no deja asiento: lo dejará cuando se elija.
//   · Sellar una carta de hecho en la zona que no es cuesta cobertura. Una de decisión, nunca.
//   · Marcar no sella. Gestos y voz marcan y luego sellan; el teclado responde de un golpe, como en
//     todo el kit.
//   · Una opción puede traer «clausula»: lo que su elección añade al papel. Viaja en la elección y
//     en el acuerdo, para que el papel se lea distinto según lo elegido. Si no la trae, no pasa nada.
//   · Toda decisión se guarda con su motivo. Límite: no hay intención de texto libre, así que el
//     motivo es el que trae la opción elegida.
// La cobertura es un número: empieza en C.cobertura.inicial y baja C.cobertura.fallo por fallo, sin
// pasar de cero. Qué mide no está decidido; por eso lo pone el pack.
//
// Sin DOM, sin reloj y sin azar. Por cada hecho que hay que dejar escrito avisa con
// { tipo: 'asiento', asiento: { clase, quien, sobre?, contenido } }. No escribe en el acta: quien lo
// monta le pone partida y fecha y lo da de alta (nucleo/acta.mjs). «quien» es un papel: «jugador», o
// el id de quien conduce. Las clases son cinco: «apertura», «hecho» (una carta sellada en su zona),
// «eleccion» (de qué carta sale, las opciones que había, la elegida y el motivo), «acuerdo» y «cierre».
// El acuerdo habla siempre de la misma pieza, «papel»: así el de otra partida reemplaza al anterior.

import { crearMotorRecorridos } from './recorrido.mjs';

export function crearMotorDeslinde(C) {
  const ACTO = { inventario: 1, mesa: 2, carta: 2, sellada: 2, niebla: 2, decision: 3, papel: 4, sello: 5, fin: 5 };
  const NUEVA = () => ({ vista: 'inventario', acto: 1, marcada: null, cobertura: C.cobertura.inicial, fallos: 0, carta: null, falladas: [], selladas: [], apartadas: [], elegidas: [], capa: 0 });
  const E = NUEVA();
  const oyentes = [];
  const avisa = (suceso) => { oyentes.forEach((f) => f(suceso)); return suceso; };
  const asienta = (clase, quien, contenido, sobre) => avisa({ tipo: 'asiento', asiento: sobre ? { clase, quien, sobre, contenido } : { clase, quien, contenido } });

  // Las nieblas del pack, como un pack de recorridos: una carta, un recorrido.
  const nieblas = C.cartas.filter((c) => c.niebla);
  const niebla = crearMotorRecorridos({ elenco: C.elenco, recorridos: nieblas.map((c) => ({ id: c.id, ...c.niebla })) });
  let ultima = null; // la última opción tomada en la niebla: si lleva a un fin, es la elección

  const carta = () => C.cartas.find((c) => c.id === E.carta) || null;
  // El mazo es lo que queda por sacar; la mano, las cuatro primeras: las que caben en las teclas.
  const mazo = () => C.cartas.filter((c) => !E.selladas.includes(c.id) && !E.apartadas.includes(c.id));
  const mano = () => mazo().slice(0, 4);

  // Lo que se puede elegir ahora: una carta de la mano, una zona, un camino de la niebla o una opción.
  function opciones() {
    if (E.vista === 'mesa') return mano();
    if (E.vista === 'carta') return C.zonas;
    if (E.vista === 'niebla') return niebla.opciones();
    if (E.vista === 'decision') return carta().opciones;
    return [];
  }
  const libre = (pos) => Number.isInteger(pos) && pos >= 0 && pos < opciones().length && !(E.vista === 'carta' && E.falladas.includes(pos));

  function ir(vista) {
    E.vista = vista; E.acto = ACTO[vista]; E.marcada = null;
    avisa({ tipo: 'vista', vista });
  }

  // Lo que toca tras una carta: otra de hecho si queda; si no, las de decisión, y luego el papel.
  function trasCarta() {
    E.carta = null;
    if (mazo().some((c) => c.clase === 'hecho')) return ir('mesa');
    const d = C.cartas.find((c) => c.clase === 'decision' && !E.elegidas.some((x) => x.carta === c.id));
    if (d) { E.carta = d.id; return ir('decision'); }
    E.capa = 1; ir('papel');
  }

  // Una elección, salga de una carta de decisión o de la niebla, deja la misma clase de asiento.
  function guarda(hecho) {
    E.elegidas.push(hecho);
    asienta('eleccion', 'jugador', hecho, hecho.carta);
    return avisa({ tipo: 'eleccion', ...hecho });
  }

  // La niebla habla por el motor de recorridos. Aquí se le escucha: sus sucesos pasan tal cual, sus
  // vistas se traducen, y al llegar a un fin la elección queda escrita.
  niebla.suscribir((s) => {
    if (E.vista !== 'niebla') return;
    E.marcada = niebla.E.marcada;
    if (s.tipo === 'eleccion') ultima = { opciones: niebla.paso().opciones.map((o) => o.texto), elegida: s.opcion.texto, motivo: s.opcion.motivo, clausula: s.opcion.clausula };
    if (s.tipo !== 'vista') avisa(s);
    else if (s.vista === 'paso') avisa({ tipo: 'paso', paso: niebla.paso() });
    else if (s.vista === 'fin') { guarda({ carta: E.carta, ...ultima }); avisa({ tipo: 'fin', fin: niebla.paso().fin }); } else trasCarta();
  });

  function responder(pos) {
    if (!libre(pos)) return null;
    if (E.vista === 'niebla') return niebla.responder(pos);
    E.marcada = null;
    if (E.vista === 'mesa') {
      const c = mano()[pos];
      if (c.clase === 'decision') { E.apartadas.push(c.id); const s = avisa({ tipo: 'apartada', carta: c }); trasCarta(); return s; }
      E.carta = c.id; E.falladas = [];
      const s = avisa({ tipo: 'saca', carta: c });
      ir('carta');
      return s;
    }
    const c = carta();
    if (E.vista === 'decision') {
      const o = c.opciones[pos];
      const s = guarda({ carta: c.id, opciones: c.opciones.map((x) => x.texto), elegida: o.texto, motivo: o.motivo, clausula: o.clausula });
      trasCarta();
      return s;
    }
    const zona = C.zonas[pos].id;
    if (zona !== c.zona) {
      E.fallos += 1; E.falladas.push(pos); E.cobertura = Math.max(0, E.cobertura - C.cobertura.fallo);
      return avisa({ tipo: 'fallo', pos, carta: c, zona, cobertura: E.cobertura });
    }
    E.selladas.push(c.id);
    asienta('hecho', 'jugador', { carta: c.id, zona, fallos: E.falladas.length }, c.id);
    const s = avisa({ tipo: 'acierto', pos, carta: c, zona, cobertura: E.cobertura });
    ir('sellada');
    return s;
  }

  function marcar(pos) {
    if (!libre(pos)) return false;
    if (E.vista === 'niebla') return niebla.marcar(pos);
    if (E.marcada !== pos) { E.marcada = pos; avisa({ tipo: 'marca', pos }); }
    return true;
  }
  function soltar() {
    if (E.vista === 'niebla') return niebla.soltar();
    if (E.marcada === null) return false;
    E.marcada = null; avisa({ tipo: 'marca', pos: null });
    return true;
  }
  function sellar() { return E.marcada === null ? null : responder(E.marcada); }

  const resumen = () => ({ cobertura: E.cobertura, selladas: E.selladas.length, fallos: E.fallos, elegidas: E.elegidas.length });

  function seguir() {
    switch (E.vista) {
      case 'inventario':
        asienta('apertura', C.conduce, { cartas: C.cartas.map((c) => c.id), cobertura: C.cobertura });
        trasCarta(); return true;
      case 'mesa': return Boolean(responder(0)); // sin elegir, la primera del mazo
      case 'sellada':
        if (!carta().niebla) { trasCarta(); return true; }
        // Entra en su recorrido sin pasar por la portada ni el elenco del otro motor.
        niebla.reiniciar(); niebla.responder(nieblas.indexOf(carta())); niebla.seguir();
        ir('niebla'); avisa({ tipo: 'paso', paso: niebla.paso() });
        return true;
      case 'niebla': return niebla.seguir();
      case 'papel':
        if (E.capa < 3) { E.capa += 1; avisa({ tipo: 'capa', i: E.capa }); return true; }
        asienta('acuerdo', C.conduce, { ...C.papel, elecciones: E.elegidas.map((x) => ({ carta: x.carta, elegida: x.elegida, motivo: x.motivo, clausula: x.clausula })) }, 'papel');
        ir('sello'); return true;
      case 'sello': asienta('cierre', C.conduce, resumen()); ir('fin'); return true;
      default: return false; // una carta o una decisión hay que responderlas; en el fin no hay más
    }
  }

  function reiniciar() { Object.assign(E, NUEVA()); ir('inventario'); }

  return {
    C, E, niebla, carta, mazo, mano, opciones, resumen,
    ir, responder, marcar, soltar, sellar, seguir, reiniciar,
    suscribir(f) { oyentes.push(f); },
  };
}
