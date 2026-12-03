// suelto.mjs — el juego sin anfitrión: un fichero abierto con doble clic o servido en cualquier web.
//
// No hay a quién mandar los puntos: la mejor marca se guarda en el navegador y no sale de él.
// 42 responde con el guion de la página. Si la sirve `node servir.mjs` con un modelo local, se suma
// esa voz (ia/local.mjs): llega un instante después de arrancar, antes de que haya caja de 42 a la vista.

import { parrafo } from '../nucleo/dom.mjs';
import { buscarVozLocal } from '../ia/local.mjs';

export function crearAnfitrion({ C, motor, guion }) {
  const CLAVE = 'juego:' + C.id + ':mejor';
  // El almacén del navegador puede no estar o venir vacío: nunca se da por hecho.
  const mejorGuardada = () => {
    try { const v = Number(localStorage.getItem(CLAVE)); return Number.isFinite(v) && v > 0 ? v : 0; } catch (_) { return 0; }
  };
  const guarda = (v) => { try { localStorage.setItem(CLAVE, String(v)); return true; } catch (_) { return false; } };

  const voces = [guion];
  buscarVozLocal(C.id).then((voz) => { if (voz) voces.push(voz); });

  return {
    id: 'suelto',
    voces,
    pintaFinal(hoja) {
      const puntos = motor.E.puntos;
      const antes = mejorGuardada();
      let linea;
      if (puntos > antes) {
        linea = !guarda(puntos) ? 'No se ha podido guardar la marca en este navegador.'
          : antes ? 'Nueva mejor marca en este navegador. La anterior era ' + antes + '.'
            : 'Marca guardada en este navegador.';
      } else {
        linea = 'Tu mejor marca en este navegador sigue siendo ' + antes + '.';
      }
      hoja.append(parrafo(linea, 'tenue marca-local'), parrafo('La puntuación no se envía a ningún sitio.', 'tenue'));
    },
    alReiniciar() {},
  };
}
