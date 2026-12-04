// destino.mjs — lo que Oasis le pide a construir.mjs. Es la única puerta entre el kit y esta carpeta.
//
// construir.mjs busca un destino.mjs en cada carpeta de anfitriones/ y saca una página por cada uno.
// Borrar esta carpeta quita el destino: el kit sigue construyendo y pasando sus pruebas sin ella.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Los juegos que registro.json da por no puntuables. Un juego que no está en el registro (una prueba,
// un pack nuevo) se queda como estaba: con su formulario.
const REGISTRO = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'registro.json'), 'utf8'));
const SIN_PUNTOS = new Set(REGISTRO.juegos.filter((j) => j.puntuable === false).map((j) => j.id));

export default {
  anfitrion: 'anfitriones/oasis/anfitrion.mjs',
  marcado: 'anfitriones/oasis/anfitrion.html',
  // Solo el movimiento: es lo único que entra en la política de Oasis y no pesa.
  entradas: ['movimiento'],
  miniatura: true,
  // La misma ruta que tiene un juego dentro del código de Oasis.
  salida: (id) => join('dist', 'oasis', 'src', 'games', id, 'index.html'),
  // Dentro de Oasis, 42 es su IA, y el aviso de la portada lo dice. Fuera, el pack no nombra a nadie.
  // Un juego no puntuable lo lleva dicho en su contenido (puntuable: false) y su final no pinta el formulario.
  contenido: (c) => ({ ...c, avisoGuion: '42 es la IA de Oasis. En este juego sus frases son un guion escrito de antemano, no el modelo.', ...(SIN_PUNTOS.has(c.id) ? { puntuable: false } : {}) }),
};
