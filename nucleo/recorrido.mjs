// recorrido.mjs — el motor del otro tipo de pack: recorridos guionizados con un elenco de agentes.
//
// No hay aciertos ni puntos. Quien juega elige un perfil (hasta cuatro, uno por tecla), conoce al
// elenco que le acompaña y avanza por pasos: en cada paso hablan los agentes, línea a línea, y al
// final eliges qué quieres hacer después (hasta cuatro opciones). Cada opción lleva a otro paso; el
// recorrido acaba en un paso con «fin», que resume lo que te llevas.
//
//   portada → elenco → paso → paso → … → fin → portada
//
// Habla el mismo contrato que motor.mjs con las intenciones (responder, marcar, soltar, sellar,
// seguir y E.marcada), así que teclado, gestos y voz funcionan sin tocarlos. Aquí elegir no cuesta
// nada: los gestos siguen marcando y sellando porque así lo hacen todas las entradas.

export function crearMotorRecorridos(C) {
  const NUEVO = () => ({ vista: 'portada', k: null, paso: null, lineas: 0, camino: [], dicho: null, marcada: null, hechos: [] });
  const E = NUEVO();
  const oyentes = [];
  const avisa = (suceso) => { oyentes.forEach((f) => f(suceso)); return suceso; };

  const recorrido = () => C.recorridos[E.k];
  const paso = () => recorrido().pasos.find((p) => p.id === E.paso);
  const agente = (id) => C.elenco.find((a) => a.id === id) || null;
  // Un paso está entero cuando ya se han dicho todas sus líneas: entonces se puede elegir.
  const entero = () => E.vista === 'paso' && E.lineas >= paso().lineas.length;

  // Lo que se puede elegir ahora: los recorridos en la portada, o las opciones de un paso entero.
  function opciones() {
    if (E.vista === 'portada') return C.recorridos;
    if (entero()) return paso().opciones || [];
    return [];
  }
  const libre = (pos) => Number.isInteger(pos) && pos >= 0 && pos < opciones().length;

  function ir(vista) {
    E.vista = vista; E.marcada = null;
    avisa({ tipo: 'vista', vista });
  }

  function entrarEn(id, dicho) {
    E.paso = id; E.dicho = dicho || null; E.camino.push(id);
    E.lineas = Math.min(1, paso().lineas.length);
    ir('paso');
  }

  function responder(pos) {
    if (!libre(pos)) return null;
    E.marcada = null;
    if (E.vista === 'portada') {
      E.k = pos; E.camino = []; E.paso = null; E.dicho = null;
      const s = avisa({ tipo: 'eleccion', pos, recorrido: recorrido() });
      ir('elenco');
      return s;
    }
    const opcion = paso().opciones[pos];
    const s = avisa({ tipo: 'eleccion', pos, opcion });
    entrarEn(opcion.va, opcion.dicho || opcion.texto); // «dicho»: lo que dices al elegirla, si no es su texto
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

  // La acción principal: en un paso, decir la línea siguiente; al acabar uno final, ver el fin.
  function seguir() {
    switch (E.vista) {
      case 'portada': {
        // Sin elegir, el primer recorrido que falte por hacer (o el primero).
        const k = C.recorridos.findIndex((_, i) => !E.hechos.includes(i));
        return Boolean(responder(k < 0 ? 0 : k));
      }
      case 'elenco': entrarEn(recorrido().inicio, null); return true;
      case 'paso':
        if (!entero()) { E.lineas += 1; avisa({ tipo: 'linea', i: E.lineas - 1, entero: entero() }); return true; }
        if (paso().fin) { if (!E.hechos.includes(E.k)) E.hechos.push(E.k); ir('fin'); return true; }
        return false; // hay que elegir una opción
      case 'fin': ir('portada'); return true;
      default: return false;
    }
  }

  // Decir de golpe lo que falte del paso (el botón «verlo todo»).
  function todo() {
    if (E.vista !== 'paso' || entero()) return false;
    E.lineas = paso().lineas.length;
    avisa({ tipo: 'linea', i: E.lineas - 1, entero: true, todo: true });
    return true;
  }

  // Lo aprendido por el camino, sin repetir término.
  function cuaderno() {
    const vistos = new Map();
    if (E.k === null) return [];
    E.camino.forEach((id) => {
      const p = recorrido().pasos.find((x) => x.id === id);
      (p && p.aprendes || []).forEach((t) => { if (!vistos.has(t.termino)) vistos.set(t.termino, t); });
    });
    return [...vistos.values()];
  }

  function reiniciar() { const hechos = E.hechos; Object.assign(E, NUEVO(), { hechos }); ir('portada'); }

  return {
    C, E, recorrido, paso, agente, entero, opciones, cuaderno,
    ir, responder, marcar, soltar, sellar, seguir, todo, reiniciar,
    suscribir(f) { oyentes.push(f); },
  };
}
