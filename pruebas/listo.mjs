#!/usr/bin/env node
// listo.mjs — ¿está todo para probar con una cámara de verdad? Lo mira y dice qué falta.
//
// Uso:  node pruebas/listo.mjs          Node 18 o superior. No cambia nada.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { comoDatos } from '../construir.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const MOTOR = {
  'vision_bundle.mjs': 'fb0c02c296f44ce0cc324ba16bd646d8773eb4a7847db4019cc4d0430db7a9b5',
  'wasm/vision_wasm_internal.js': '2aa5fd3fdd3d8208cd7587df0bb19fb6925c4ea16a76dd025aedc1f64d6a6309',
  'wasm/vision_wasm_internal.wasm': '225bc06c0f51a9cf31fea0e9e0b0243e9e01fb5ef332cc1a7fa6656dbdfdaabf',
};
let faltan = 0;
const linea = (bien, texto, remedio) => { if (!bien) faltan += 1; console.log(`${bien ? '  sí ' : '  NO '} ${texto}${bien || !remedio ? '' : `\n       → ${remedio}`}`); };

console.log('Para jugar');
linea(Number(process.versions.node.split('.')[0]) >= 18, `Node ${process.versions.node}`, 'hace falta Node 18 o superior');
const suelto = join(RAIZ, 'dist', 'compila.html');
const alDia = existsSync(suelto) && readFileSync(suelto, 'utf8').includes(comoDatos(JSON.parse(readFileSync(join(RAIZ, 'packs', 'compila', 'contenido.json'), 'utf8'))));
linea(alDia, 'dist/compila.html está construido y al día', 'node construir.mjs');

console.log('\nPara «Agitar» (movimiento, sin modelo)');
linea(alDia, 'no necesita nada más: vale con doble clic en dist/compila.html');

console.log('\nPara «Dedos» (MediaPipe)');
for (const [fichero, suma] of Object.entries(MOTOR)) {
  const f = join(RAIZ, 'terceros', 'mediapipe', fichero);
  const esta = existsSync(f);
  linea(esta && createHash('sha256').update(readFileSync(f)).digest('hex') === suma, `motor: terceros/mediapipe/${fichero}`, esta ? 'no es el fichero esperado: ver terceros/mediapipe/LEEME.md' : 'falta: ver terceros/mediapipe/LEEME.md');
}
const modelo = join(RAIZ, 'terceros', 'mediapipe', 'gesture_recognizer.task');
const datos = existsSync(modelo) ? readFileSync(modelo) : null;
linea(Boolean(datos && datos.length > 1_000_000 && datos[0] === 0x50 && datos[1] === 0x4b),
  `modelo: terceros/mediapipe/gesture_recognizer.task${datos ? ` (${(datos.length / 1e6).toFixed(1)} MB)` : ''}`, 'node terceros/traer-modelo.mjs');

console.log(`\n${faltan === 0 ? 'Todo listo.' : faltan === 1 ? 'Falta una cosa: la de «NO».' : `Faltan ${faltan} cosas: las de «NO».`}`);
console.log('\nLa guía de prueba está en pruebas/MANUAL.md. En corto:');
console.log('  1. node servir.mjs');
console.log('  2. abre  http://localhost:3000/compila.html?ajuste');
console.log('  3. pulsa «Agitar», luego «Dedos», luego «Voz», y sigue la guía');
process.exit(faltan ? 1 : 0);
