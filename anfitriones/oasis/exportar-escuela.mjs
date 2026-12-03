#!/usr/bin/env node
// exportar-escuela.mjs — saca el contenido de un juego como hoja para el módulo School de Oasis.
//
// School ya existe en Oasis (visto en 1.2.3 y en upstream 1.4.3) y no necesita ningún PR: un curso con
// lecciones y un examen de preguntas de cuatro opciones. Las rondas del juego tienen esa misma forma,
// así que cada ronda es una pregunta de examen. La hoja se copia a mano en los formularios de School.
//
// Uso:  node anfitriones/oasis/exportar-escuela.mjs [id]      (por defecto, compila)   → anfitriones/oasis/salida/escuela-<id>.md

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import oasis from './destino.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..');
const id = process.argv[2] || 'compila';
const c = oasis.contenido(JSON.parse(readFileSync(join(RAIZ, 'packs', id, 'contenido.json'), 'utf8')));
const plano = (s) => String(s).replace(/`/g, '');
const enLinea = (s) => plano(s).replace(/\s*\n\s*/g, ' / ');

// El campo «q» de School es un solo texto: se junta lo que 42 afirma y la pregunta.
function enunciado(ronda) {
  const trozos = [];
  if (ronda.contexto) trozos.push(plano(ronda.contexto));
  trozos.push(`42 afirma: «${plano(ronda.dice)}»`);
  if (ronda.codigo) trozos.push(`Código: [ ${enLinea(ronda.codigo)} ].`);
  if (ronda.cita) trozos.push(`Cita literal: «${ronda.cita.texto}» (${ronda.cita.ref}).`);
  if (ronda.dato) trozos.push(plano(ronda.dato));
  trozos.push(plano(ronda.pregunta));
  return trozos.join(' ');
}

// La opción correcta no va siempre la primera: se coloca en un puesto que depende del número de pregunta.
function ordena(ronda, k) {
  const buena = ronda.opciones.find((o) => o.correcta);
  const resto = ronda.opciones.filter((o) => !o.correcta);
  const puesto = k % ronda.opciones.length;
  const lista = resto.slice();
  lista.splice(puesto, 0, buena);
  return { lista, puesto };
}

const L = [];
L.push(`# ${c.titulo} · hoja para School`);
L.push('');
L.push(`Generado por \`exportar-escuela.mjs\` desde \`packs/${id}/contenido.json\`. Datos a fecha de ${c.corte}.`);
L.push('');
L.push('## Lo que pide School');
L.push('');
L.push('Leído en `src/models/school_model.js` de upstream 1.4.3. No probado en un Oasis real.');
L.push('');
L.push('- Los exámenes solo existen en cursos de pago o por invitación.');
L.push('- Cada pregunta lleva exactamente cuatro opciones y una correcta. Se añaden una a una.');
L.push('- Quien crea el curso no puede hacer su propio examen.');
L.push('- La nota va de 0 a 10. Tras un intento fallido hay que esperar 24 horas.');
L.push('- Todo lo que se publica son mensajes SSB: no se pueden borrar de la red.');
L.push('');
L.push('## Curso');
L.push('');
L.push(`- Título: ${c.titulo}`);
L.push(`- Descripción: ${c.portada.join(' ')}`);
L.push(`- Aviso para la descripción: ${c.avisoGuion}`);
L.push('');

let k = 0;
c.niveles.forEach((nivel, ni) => {
  L.push(`## Lección ${ni + 1}. ${nivel.nombre}`);
  L.push('');
  L.push(`Caso: ${nivel.caso}.`);
  L.push('');
  nivel.entradilla.forEach((t) => L.push(plano(t), ''));
  L.push('Lo que se aprende:');
  L.push('');
  nivel.rondas.forEach((r) => L.push(`- ${plano(r.leccion)}`));
  L.push('');
  nivel.cierre.bloques.forEach((b) => L.push(`**${b.rotulo}.** ${plano(b.texto)}`, ''));
  if (nivel.cierre.nota) L.push(plano(nivel.cierre.nota), '');
  L.push('Fuentes:');
  L.push('');
  nivel.fuentes.forEach((f) => L.push(`- [${f.nombre}](${f.url}): ${f.sostiene}.`));
  L.push('');
  L.push(`### Examen de la lección ${ni + 1}`);
  L.push('');
  nivel.rondas.forEach((ronda, ri) => {
    const { lista, puesto } = ordena(ronda, k);
    L.push(`**Pregunta ${ri + 1}. ${ronda.titulo}**`);
    L.push('');
    L.push(`- q: ${enunciado(ronda)}`);
    lista.forEach((o, i) => L.push(`- o${i + 1}: ${plano(o.texto)}`));
    L.push(`- Correcta: la opción ${puesto + 1} (en el modelo, \`correct = ${puesto}\`).`);
    L.push(`- Por qué: ${plano(ronda.opciones.find((o) => o.correcta).porque)}`);
    L.push('');
    k += 1;
  });
});

const destino = join(AQUI, 'salida', `escuela-${id}.md`);
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, `${L.join('\n')}\n`);
console.log(`escrito salida/escuela-${id}.md · ${k} preguntas`);
