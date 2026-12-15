// arranque.mjs — el único sitio que lo conoce todo: junta contenido, motor, pantallas, entradas, 42 y anfitrión.
//
// construir.mjs mete en cada página un solo anfitrión y las entradas que le tocan, y termina con:
//   window.juego = arrancar(crearAnfitrion, { movimiento: conectarMovimiento, … })
// window.juego es la puerta para quien venga de fuera (una prueba, una entrada cargada después):
// solo debe usar juego.intenciones.

import { el, boton } from './dom.mjs';
import { crearMotor } from './motor.mjs';
import { crearIntenciones } from './intenciones.mjs';
import { crearPantallas } from './pantallas.mjs';
import { crearGuion } from '../ia/guion.mjs';
import { conectarTeclado } from '../entradas/teclado.mjs';

// El tercer argumento lo pone construir.mjs según el tipo de pack: por defecto, el juego de preguntas;
// en un pack de recorridos, { crearMotor: crearMotorRecorridos, crearPantallas: crearEscenario }.
// «inicio» es la vista por la que empieza ese motor, si no es la portada.
export function arrancar(crearAnfitrion, conectores = {}, tipo = { crearMotor, crearPantallas }) {
  // Los datos van en claro o, en los packs grandes, comprimidos: {"z": …}. inflarDatos (nucleo/inflar.mjs) solo está en
  // las páginas que lo necesitan; typeof no falla si no está.
  const lee = (id) => { const j = JSON.parse(document.getElementById(id).textContent); return j && j.z && typeof inflarDatos === 'function' ? inflarDatos(j.z) : j; };
  const C = lee('contenido');
  const motor = tipo.crearMotor(C);
  const intenciones = crearIntenciones(motor);
  const anfitrion = crearAnfitrion({ C, motor, guion: crearGuion(lee('intercambios').intercambios) });
  tipo.crearPantallas({ motor, intenciones, anfitrion });
  conectarTeclado(intenciones);

  // Lo que una entrada necesita de la página, además de las intenciones.
  const enDireccion = new URLSearchParams(location.search);
  const turnos = {};
  let grupo = null;
  const contexto = {
    // Modo de ajuste: ?ajuste en la dirección. Las entradas enseñan sus números y dejan copiar un registro.
    ajuste: enDireccion.has('ajuste'),
    // Los números de una entrada, con los que vengan cambiados en la dirección: ?ajuste&tMarca=700
    ajustes(porDefecto) {
      const a = { ...porDefecto };
      Object.keys(a).forEach((k) => { const v = Number(enDireccion.get(k)); if (enDireccion.has(k) && Number.isFinite(v)) a[k] = v; });
      return a;
    },
    // Cada entrada pone su interruptor en la barra. Todas nacen apagadas.
    interruptor(id, texto, titulo, alPulsar) {
      if (!grupo) {
        grupo = el('span', { class: 'entradas' }, el('span', { class: 'entradas-rotulo' }, 'manejar con'));
        document.getElementById('topbar').insertBefore(grupo, document.getElementById('marcador'));
      }
      const b = boton(texto, 'interruptor', alPulsar);
      b.id = 'entrada-' + id;
      b.title = titulo;
      b.setAttribute('aria-pressed', 'false');
      grupo.append(b);
      return b;
    },
    // Hay cosas que solo puede tener una entrada a la vez, como la cámara: quien la toma apaga a quien la tenía.
    toma(recurso, soltar) { const otro = turnos[recurso]; if (otro && otro !== soltar) otro(); turnos[recurso] = soltar; },
    deja(recurso, soltar) { if (turnos[recurso] === soltar) turnos[recurso] = null; },
  };
  const entradas = {};
  Object.keys(conectores).forEach((nombre) => { entradas[nombre] = conectores[nombre](intenciones, contexto); });

  motor.ir(tipo.inicio || 'portada');
  return { motor, intenciones, anfitrion, entradas };
}
