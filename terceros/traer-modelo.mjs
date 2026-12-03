#!/usr/bin/env node
// traer-modelo.mjs — baja a este equipo el modelo de gestos que usa la entrada de manos.
//
// El motor (terceros/mediapipe/) ya viene en el repo. El modelo no: se publica en el almacén de
// modelos de Google y hay que traerlo una vez. Después la página lo pide de aquí, nunca de fuera.
//
// Uso:  node terceros/traer-modelo.mjs          Node 18 o superior. No instala nada.

import { createHash } from 'node:crypto';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const DESTINO = join(AQUI, 'mediapipe', 'gesture_recognizer.task');
const FICHA = join(AQUI, 'mediapipe', 'MODELO.txt');
// La segunda dirección es la que da la guía web de Google. La primera sigue el patrón del almacén
// nuevo, el mismo que usan los tutoriales para el modelo de manos. Ninguna se pudo abrir desde donde
// se escribió esto: se prueban en orden y vale la primera que dé un modelo.
const ORIGENES = [
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
  'https://storage.googleapis.com/mediapipe-tasks/gesture_recognizer/gesture_recognizer.task',
];

const huella = (datos) => createHash('sha256').update(datos).digest('hex');
// Un .task es un zip: empieza por «PK». Con eso y el tamaño se descarta una página de error.
const pareceModelo = (datos) => datos.length > 1_000_000 && datos[0] === 0x50 && datos[1] === 0x4b;

if (existsSync(DESTINO) && pareceModelo(readFileSync(DESTINO))) {
  const datos = readFileSync(DESTINO);
  console.log(`Ya está: ${DESTINO}\n${(datos.length / 1e6).toFixed(1)} MB · sha256 ${huella(datos)}`);
  process.exit(0);
}

for (const origen of ORIGENES) {
  process.stdout.write(`Probando ${origen} … `);
  try {
    const r = await fetch(origen);
    if (!r.ok) { console.log(`no (${r.status})`); continue; }
    const datos = Buffer.from(await r.arrayBuffer());
    if (!pareceModelo(datos)) { console.log('no: lo que llega no es un modelo'); continue; }
    writeFileSync(DESTINO, datos);
    const linea = `${new Date().toISOString().slice(0, 10)} · ${origen} · ${datos.length} bytes · sha256 ${huella(datos)}`;
    writeFileSync(FICHA, `${linea}\n`);
    console.log(`sí\nGuardado en ${DESTINO}\n${(datos.length / 1e6).toFixed(1)} MB · sha256 ${huella(datos)}\nApuntado en ${FICHA}`);
    process.exit(0);
  } catch (e) { console.log(`no (${e.message})`); }
}
console.error('\nNo se ha podido bajar. Bájalo a mano desde la guía del reconocedor de gestos de MediaPipe\n(developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer) y déjalo en:\n  ' + DESTINO);
process.exit(1);
