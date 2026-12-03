// intenciones.mjs — el contrato: lo único que una entrada puede decirle al juego.
//
//   elegir(n)        responde con la opción n (1 a 4). Si falla cuesta puntos. Teclado y ratón.
//   marcar(n)        resalta la opción n sin responder. No cuesta nada. Gestos y voz.
//   sellar()         responde con la opción marcada.
//   soltar()         quita la marca.
//   seguir()         la acción principal de la pantalla: empezar, siguiente ronda, ver el resumen.
//   preguntar(texto) manda el texto a 42.
//
// Los gestos y la voz no llaman a elegir: marcan y luego sellan. Un gesto mal leído no puede
// costarle la ronda a nadie.

export const INTENCIONES = ['elegir', 'marcar', 'sellar', 'soltar', 'seguir', 'preguntar'];

export function crearIntenciones(motor) {
  const opcion = (n) => (Number.isInteger(n) && n >= 1 && n <= 4 ? n - 1 : null);
  let destinoDePreguntas = null;
  return {
    elegir(n) { const pos = opcion(n); return pos === null ? null : motor.responder(pos); },
    marcar(n) { const pos = opcion(n); return pos === null ? false : motor.marcar(pos); },
    sellar() { return motor.sellar(); },
    soltar() { return motor.soltar(); },
    seguir() { return motor.seguir(); },
    preguntar(texto) {
      const t = String(texto == null ? '' : texto).trim();
      return t && destinoDePreguntas ? destinoDePreguntas(t) : false;
    },
    // Lo único que una entrada puede leer: qué opción está marcada ahora (1 a 4) o null.
    marcada() { return motor.E.marcada === null ? null : motor.E.marcada + 1; },
    // Las pantallas dicen aquí a dónde van las preguntas cuando hay una caja de 42 a la vista.
    recibePreguntas(fn) { destinoDePreguntas = fn; },
  };
}
