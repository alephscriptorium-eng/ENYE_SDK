// libro.mjs — quien escribe el acta de una partida: oye los asientos del motor y los da de alta.
//
// El motor no escribe ni mira el reloj: avisa con { tipo: 'asiento', asiento }. Esto es el montaje,
// y pone lo que al motor le falta:
//   · la obra, que la dice el pack («obra»): el registro es de ella;
//   · la partida, un identificador de sesión que nace aquí con cada apertura. No dice quién juega;
//   · la fecha. Aquí sí se mira el reloj. Dos asientos nunca llevan la misma: si el reloj no ha
//     avanzado se le suma un milisegundo, y así el orden del registro es el de la partida.
//   · lo que el montaje quiera dejar dicho al cerrar («alCerrar»): sus campos van al contenido del
//     asiento de cierre. El libro no sabe qué son.
// Las huellas se calculan sin esperar a nadie, así que las altas hacen cola: «alDia()» es la promesa
// de que ya está escrito todo lo avisado, y «suscribir» avisa cada vez que el registro cambia.
//
// Jugar otra vez es otra partida sobre la misma obra, en el mismo registro. Lo que diga de una carta
// de la que ya habló la anterior no es un alta (el acta la niega): es un reemplazo, del mismo papel.
// Lo anterior sigue en el registro.
//
// El registro vive en memoria. Guardarlo, firmarlo o subirlo no es cosa de aquí.

import { nuevoRegistro, alta, reemplazo, vigentes, exportarRegistro } from './acta.mjs';

const sesion = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function crearLibro(motor, { obra = motor.C.obra, ahora = () => Date.now(), nuevaPartida = sesion, alCerrar } = {}) {
  let registro = nuevoRegistro(obra);
  let partida = null; let ultima = 0; let cola = Promise.resolve();
  const fallos = []; // lo que el acta no ha dejado entrar, con su porqué
  const oyentes = [];

  // La clase de un asiento, o la del primero de su cadena si es un reemplazo.
  const clase = (a) => { let r = a; while (r.de) r = registro.asientos.find((x) => x.huella === r.de) || {}; return r.clase; };

  async function escribe(a, campos, fecha) {
    let r = await alta(registro, { ...a, ...campos }, fecha);
    const previo = r.fallo && a.sobre && vigentes(registro).find((v) => v.sobre === a.sobre && v.quien === a.quien && clase(v) === a.clase);
    if (previo) r = await reemplazo(registro, previo.huella, { ...campos, quien: a.quien, contenido: a.contenido }, fecha);
    if (r.fallo) fallos.push(r.fallo); else registro = r.registro;
    oyentes.forEach((f) => f());
  }

  motor.suscribir((s) => {
    if (s.tipo !== 'asiento') return;
    if (s.asiento.clase === 'apertura') partida = nuevaPartida();
    ultima = Math.max(ahora(), ultima + 1);
    const campos = { partida }; const fecha = new Date(ultima).toISOString();
    const a = { ...s.asiento }; if (a.clase === 'cierre') a.contenido = { ...a.contenido, ...alCerrar?.() };
    cola = cola.then(() => escribe(a, campos, fecha));
  });

  return {
    fallos,
    registro: () => registro,
    vigentes: () => vigentes(registro),
    exportar: () => exportarRegistro(registro),
    alDia: () => cola,
    suscribir(f) { oyentes.push(f); },
  };
}
