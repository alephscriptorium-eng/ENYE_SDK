// destino.mjs — lo que la capa legal le pide a construir.mjs: la página suelta con la capa legal al
// lado. Es la única puerta entre el kit y esta carpeta; borrarla quita el destino y nada más.
//
// La capa es SIMULADA (simulador.mjs): la página no lleva el snippet de nadie, ni clave, ni red.
// Sale una página por pack, del tipo que sea; la capa solo llega al acta en los de tipo «deslinde».

import { join } from 'node:path';

export default {
  // El anfitrión es el suelto, tal cual; anfitrion.mjs lo envuelve (franja y dato de cierre).
  anfitrion: 'anfitriones/suelto.mjs',
  modulos: ['anfitriones/tecous/puente.mjs', 'anfitriones/tecous/simulador.mjs', 'anfitriones/tecous/anfitrion.mjs'],
  envuelve: 'conCapaLegal',
  // Como la suelta, sin «manos»: con ella el pack más grande pasa del tope de 100 KB.
  entradas: ['movimiento', 'voz'],
  voces: ['local'],
  marcado: null,
  salida: (id) => join('dist', 'tecous', `${id}.html`),
};
