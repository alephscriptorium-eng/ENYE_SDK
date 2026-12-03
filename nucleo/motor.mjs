// motor.mjs — el estado del juego y sus puntos. No sabe nada de pantallas, teclas ni anfitriones.
//
// Una partida recorre: portada → nivel → ronda (tantas como tenga el nivel) → cierre → siguiente
// nivel o final. En una ronda se responde hasta acertar; cada fallo abarata el acierto y rompe la racha.
// Quien quiera enterarse de lo que pasa se suscribe: el motor avisa, no pinta.

export function crearMotor(C, { azar = Math.random } = {}) {
  const total = C.niveles.reduce((n, nivel) => n + nivel.rondas.length, 0);
  const NUEVA = () => ({ vista: 'portada', n: 0, r: 0, puntos: 0, racha: 0, mejorRacha: 0, fallos: 0, orden: [], falladas: [], resuelta: false, marcas: [], marcada: null });
  const E = NUEVA();
  const oyentes = [];
  const avisa = (suceso) => { oyentes.forEach((f) => f(suceso)); return suceso; };

  const nivel = () => C.niveles[E.n];
  const ronda = () => nivel().rondas[E.r];

  function mezcla(n) {
    const a = []; for (let i = 0; i < n; i++) a.push(i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // La posición de la ronda actual contando todas las del juego.
  function indiceGlobal() {
    let k = E.r;
    for (let i = 0; i < E.n; i++) k += C.niveles[i].rondas.length;
    return k;
  }

  function ir(vista) {
    E.vista = vista; E.marcada = null;
    avisa({ tipo: 'vista', vista });
  }

  function nuevaRonda() {
    E.fallos = 0; E.resuelta = false; E.falladas = [];
    E.orden = mezcla(ronda().opciones.length);
    ir('ronda');
  }

  const libre = (pos) => E.vista === 'ronda' && !E.resuelta && E.orden[pos] !== undefined && !E.falladas.includes(pos);

  // Responder con la opción que ocupa la posición pos (0 es la primera en pantalla).
  function responder(pos) {
    if (!libre(pos)) return null;
    const opcion = ronda().opciones[E.orden[pos]];
    E.marcada = null;
    if (!opcion.correcta) {
      E.fallos += 1; E.racha = 0; E.falladas.push(pos);
      return avisa({ tipo: 'fallo', pos, opcion });
    }
    E.resuelta = true;
    const escala = C.puntos.intentos;
    const base = escala[Math.min(E.fallos, escala.length - 1)];
    let extra = 0;
    if (E.fallos === 0) { E.racha += 1; extra = C.puntos.racha * (E.racha - 1); } else { E.racha = 0; }
    E.mejorRacha = Math.max(E.mejorRacha, E.racha);
    E.puntos += base + extra;
    E.marcas[indiceGlobal()] = E.fallos === 0 ? 'primera' : 'fallos';
    return avisa({ tipo: 'acierto', pos, opcion, base, extra, ultima: E.r === nivel().rondas.length - 1 });
  }

  // Marcar no responde: resalta una opción y no cuesta nada. Es el primer tiempo de un gesto.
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
  // Sellar responde con lo marcado. Es el segundo tiempo.
  function sellar() { return E.marcada === null ? null : responder(E.marcada); }

  // La acción principal de cada pantalla: lo que hace su botón naranja.
  function seguir() {
    switch (E.vista) {
      case 'portada': E.n = 0; ir('nivel'); return true;
      case 'nivel': E.r = 0; nuevaRonda(); return true;
      case 'ronda':
        if (!E.resuelta) return false;
        if (E.r === nivel().rondas.length - 1) ir('cierre'); else { E.r += 1; nuevaRonda(); }
        return true;
      case 'cierre':
        if (E.n + 1 < C.niveles.length) { E.n += 1; E.r = 0; ir('nivel'); } else ir('final');
        return true;
      default: return false; // en el final no hay acción principal: «volver a jugar» es otra cosa
    }
  }

  function reiniciar() { Object.assign(E, NUEVA()); ir('portada'); }

  return {
    C, E, total, nivel, ronda, indiceGlobal,
    ir, responder, marcar, soltar, sellar, seguir, reiniciar,
    suscribir(f) { oyentes.push(f); },
  };
}
