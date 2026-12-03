// destino.mjs — lo que Oasis le pide a construir.mjs. Es la única puerta entre el kit y esta carpeta.
//
// construir.mjs busca un destino.mjs en cada carpeta de anfitriones/ y saca una página por cada uno.
// Borrar esta carpeta quita el destino: el kit sigue construyendo y pasando sus pruebas sin ella.

import { join } from 'node:path';

export default {
  anfitrion: 'anfitriones/oasis/anfitrion.mjs',
  marcado: 'anfitriones/oasis/anfitrion.html',
  // Solo el movimiento: es lo único que entra en la política de Oasis y no pesa.
  entradas: ['movimiento'],
  miniatura: true,
  // La misma ruta que tiene un juego dentro del código de Oasis.
  salida: (id) => join('dist', 'oasis', 'src', 'games', id, 'index.html'),
  // Dentro de Oasis, 42 es su IA, y el aviso de la portada lo dice. Fuera, el pack no nombra a nadie.
  contenido: (c) => ({ ...c, avisoGuion: '42 es la IA de Oasis. En este juego sus frases son un guion escrito de antemano, no el modelo.' }),
};
