// anfitrion.mjs — el anfitrión suelto con la capa legal montada al lado, en versión mínima.
//
// Envuelve al anfitrión que le den (construir.mjs le da el suelto): arranca la cola SIMULADA, pone el
// puente a escucharla y hace dos cosas con lo que oye:
//   · una franja fija encima de la pantalla del juego, que dice qué documento hay cargado;
//   · `alCerrar`, que el montaje le pasa al libro: el asiento de cierre del acta lleva ese documento.
// Sin botón de aceptar, sin paneles, sin widget real y sin red. La clave es de mentira.

import { el } from '../../nucleo/dom.mjs';
import { crearPuente } from './puente.mjs';
import { crearColaSimulada } from './simulador.mjs';

export function conCapaLegal(crear, { cola = crearColaSimulada() } = {}) {
  return (piezas) => {
    const anfitrion = crear(piezas);
    let franja = null;
    const pinta = (suceso, estado) => {
      if (suceso.tipo !== 'listo' || typeof document === 'undefined') return;
      if (!franja) {
        franja = el('div', { id: 'capa-legal', style: 'position:sticky;top:0;z-index:4;flex:none;padding:4px 16px;background:#222;border-bottom:1px solid #555;font-size:13px' });
        document.getElementById('pantalla').before(franja);
      }
      franja.textContent = 'Capa legal (simulada): documento ' + estado.documento;
    };
    const puente = crearPuente({ cola, alCambiar: pinta });
    cola.push(['init', { apiKey: 'pk_simulada' }]);
    if (cola.cargar) cola.cargar();
    return { ...anfitrion, alCerrar: () => (puente.estado.documento ? { capaLegal: puente.estado.documento } : {}) };
  };
}
