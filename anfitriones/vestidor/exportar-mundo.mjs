#!/usr/bin/env node
// exportar-mundo.mjs — saca de un pack de tipo «vueltas» (y, si se da, del acta de una partida) una
// carpeta «mundo» para un vestidor de skills de consola: hoy, el traje «asistente-ensayistico» de
// traje-sdk. Es la vuelta 3: lo que el juego enseña en su visita, hecho con una herramienta de verdad.
//
// La forma de la carpeta es la que pide el traje (su reference/mundo.md):
//   CALIBRACION.md      qué es este mundo, idiomas y cómo se cita
//   fondo/<autor>/      las piezas de cada autor real del pack, literales, con su id y su enlace
//   hipotesis.md        con --acta, las posiciones de quien jugó, puestas para «tumbar»; sin acta, en blanco
//   VUELTA-3.md         el guion de la partida en consola: ponerse el traje y qué pedirle, en orden
// En fondo/ solo van citas. El guion del juego (posiciones, explicaciones, la visita, lo que dice el
// elenco) no es fondo.
//
// Uso:  node anfitriones/vestidor/exportar-mundo.mjs <pack> [--acta acta.json] [--salida carpeta]
//       (por defecto, anfitriones/vestidor/salida/mundo-<pack>/; no escribe en una carpeta que ya tenga algo)
//
// Sin dependencias. Lee del kit, no lo cambia.

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { revisar } from '../../nucleo/contenido.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..', '..');

// Lo que hay que decir a quien lo use para ponerse el traje. Vive aquí, en lo ajeno, y no en el pack.
export const TRAJE = {
  nombre: 'asistente-ensayistico',
  paquete: '@aleph/traje-sdk',
  registro: '@aleph:registry=https://git.alephscriptorium.eu/api/packages/aleph/npm/',
  ponerse: 'npx traje-sdk ponerse asistente-ensayistico --runtime claude',
  url: 'https://git.alephscriptorium.eu/aleph/traje-sdk/src/branch/main/armarios/escribir-e-investigar/asistente-ensayistico',
};

// ── utilidades puras
const sinTildes = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '');
export const ficha = (s, palabras = 99) => sinTildes(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).slice(0, palabras).join('-') || 'sin-titulo';
// La fecha de un tuit sale de su identificador (los «snowflake» de X llevan dentro el momento en que se
// publicó). Para cualquier otro enlace no se sabe: null.
export function fechaDeEnlace(url) {
  const m = /^https:\/\/(?:x|twitter)\.com\/[^/]+\/status\/(\d{15,20})/.exec(String(url || ''));
  if (!m) return null;
  const ms = Number((BigInt(m[1]) >> 22n) + 1288834974657n);
  return new Date(ms).toISOString().slice(0, 10);
}
// Español o inglés, por las palabras que más se repiten en cada uno. Es una conjetura y se dice.
export function idioma(texto) {
  const t = ` ${sinTildes(String(texto)).toLowerCase().replace(/[^a-z]+/g, ' ')} `;
  const cuenta = (ps) => ps.reduce((n, p) => n + (t.split(` ${p} `).length - 1), 0);
  const es = cuenta(['de', 'la', 'el', 'que', 'en', 'los', 'las', 'del', 'por', 'una', 'un', 'es', 'se', 'no', 'lo', 'me', 'y']) + (/[ñ¿¡áéíóú]/i.test(texto) ? 2 : 0);
  const en = cuenta(['the', 'of', 'and', 'to', 'is', 'it', 'that', 'in', 'my', 'i', 'you', 'this', 'what', 'can', 'have', 'be', 'with']);
  return es >= en ? 'español' : 'inglés';
}

// ── el fondo: un fichero por autor y enlace (las piezas de un mismo tuit o hilo van juntas)
export function fondoDe(C) {
  const anio = String(C.corte || '').slice(0, 4) || 's.f.';
  const grupos = [];
  for (const p of C.piezas || []) {
    if (!p || !p.autor || !p.texto) continue;
    let g = grupos.find((x) => x.autor === p.autor && x.url === p.url);
    if (!g) grupos.push(g = { autor: p.autor, url: p.url, piezas: [] });
    g.piezas.push(p);
  }
  // Un enlace que comparten piezas de varios autores es el de un hilo: lleva al tuit del que cuelga, no
  // a cada respuesta, y su fecha es la de ese tuit. Las respuestas son de ese día o de después.
  const autoresDe = (url) => new Set(grupos.filter((x) => x.url === url).map((x) => x.autor)).size;
  const ficheros = []; const usados = new Set();
  for (const g of grupos) {
    const fecha = fechaDeEnlace(g.url);
    const hilo = autoresDe(g.url) > 1;
    const base = `${fecha ? fecha.slice(0, 4) : anio}-${ficha(g.piezas[0].texto, 5)}`;
    let nombre = base;
    for (let n = 2; usados.has(`${ficha(g.autor)}/${nombre}`); n += 1) nombre = `${base}-${n}`;
    usados.add(`${ficha(g.autor)}/${nombre}`);
    const L = [];
    L.push(`# ${g.autor} · ${g.piezas.length === 1 ? 'pieza' : 'piezas'} ${g.piezas.map((p) => p.id).join(', ')}`, '');
    L.push(`- Autor: ${g.autor}`);
    L.push(`- Tipo: tuit o hilo. Texto literal, copiado del pack «${C.id}»`);
    const deFecha = !fecha ? `no se sabe (corte del pack: ${C.corte || 'sin corte'})`
      : hilo ? `${fecha} o después: el enlace es el del tuit del que cuelga el hilo, no el de cada respuesta` : `${fecha} (sacada del identificador del enlace)`;
    L.push(`- Fecha: ${deFecha}`);
    L.push(`- Idioma: ${idioma(g.piezas.map((p) => p.texto).join(' '))} (conjetura del exportador)`);
    L.push(`- Enlace: ${g.url}`, '');
    L.push('Cada pieza es un lugar: se cita como «autor, fecha, pieza».', '');
    for (const p of g.piezas) L.push(`## Pieza ${p.id}`, '', p.texto, '');
    ficheros.push({ autor: g.autor, ruta: `fondo/${ficha(g.autor)}/${nombre}.md`, texto: L.join('\n'), piezas: g.piezas.map((p) => p.id), fecha });
  }
  return ficheros.sort((a, b) => a.ruta.localeCompare(b.ruta));
}

// ── el acta: qué posiciones dejó quien jugó. Aguanta un acta rota, incompleta o de otro pack.
// Cada elección de una vuelta es { vuelta, nudo, pos, texto, de }; la del cierre, { pregunta: 'vale', pos, texto };
// el cierre trae además el camino de la visita y el texto del «¿para qué?».
export function leerActa(C, acta) {
  const faltas = [];
  if (acta == null) return { partida: null, faltas: ['no hay acta'] };
  if (typeof acta !== 'object' || Array.isArray(acta)) return { partida: null, faltas: ['el acta no es un objeto JSON'] };
  if (acta.formato !== 'acta/1') faltas.push(`el formato es «${acta.formato ?? 'ninguno'}», no «acta/1»`);
  if (acta.obra !== C.id) return { partida: null, faltas: [...faltas, `el acta es de «${acta.obra ?? 'ninguna obra'}», no de «${C.id}»`] };
  const asientos = Array.isArray(acta.asientos) ? acta.asientos.filter((a) => a && typeof a === 'object') : [];
  if (!asientos.length) return { partida: null, faltas: [...faltas, 'el acta no trae asientos'] };
  // La última partida del acta (jugar otra vez es otra partida en el mismo registro).
  const partidas = [...new Set(asientos.map((a) => a.partida).filter(Boolean))];
  const id = partidas[partidas.length - 1] || null;
  const suyos = asientos.filter((a) => a.partida === id);
  if (partidas.length > 1) faltas.push(`el acta trae ${partidas.length} partidas: se toma la última, ${id}`);
  const ids = (C.nudos || []).map((q) => q.id);
  const nada = () => ids.map(() => null);
  const v1 = nada(); const v2 = nada();
  let vale = null; let paraque = null; let fecha = null; let camino = [];
  for (const a of suyos) {
    const c = a.contenido && typeof a.contenido === 'object' ? a.contenido : {};
    if (a.clase === 'cierre') {
      fecha = typeof a.fecha === 'string' ? a.fecha : null;
      if (typeof c.paraque === 'string') paraque = c.paraque;
      if (Number.isInteger(c.vale)) vale = c.vale;
      if (Array.isArray(c.camino)) camino = c.camino.filter((x) => typeof x === 'string');
      continue;
    }
    if (a.clase !== 'eleccion') continue;
    const n = ids.indexOf(c.nudo);
    if (n >= 0 && (c.vuelta === 1 || c.vuelta === 2) && Number.isInteger(c.pos)) (c.vuelta === 1 ? v1 : v2)[n] = c.pos;
    else if (c.pregunta === 'vale' && Number.isInteger(c.pos)) vale = c.pos;
  }
  // Una posición que no existe en el pack (un acta de otra versión) cuenta como que falta.
  const valida = (v) => v.map((pos, n) => (pos != null && C.nudos[n].posiciones[pos] ? pos : null));
  const opcionesVale = (C.cierre && C.cierre.vale && C.cierre.vale.opciones) || [];
  const r = { id, fecha, v1: valida(v1), v2: valida(v2), camino, vale: vale != null && opcionesVale[vale] != null ? vale : null, paraque };
  r.v1.forEach((x, n) => { if (x == null) faltas.push(`falta la vuelta 1 del nudo ${n + 1}`); });
  r.v2.forEach((x, n) => { if (x == null) faltas.push(`falta la vuelta 2 del nudo ${n + 1}`); });
  if (r.vale == null) faltas.push('falta «¿vale la pena?»');
  if (paraque == null) faltas.push('falta «¿para qué?»');
  if (!suyos.some((a) => a.clase === 'cierre')) faltas.push('la partida no tiene cierre: está a medias');
  return { partida: r, faltas };
}

const pieza = (C, id) => (C.piezas || []).find((x) => x && x.id === id) || null;
function citaDe(C, id) {
  const p = pieza(C, id);
  if (!p) return `la pieza ${id} no está en el pack`;
  const f = fechaDeEnlace(p.url);
  return `${p.autor}, pieza ${p.id}${f ? `, ${f}` : ''}: «${p.texto}» (${p.url})`;
}

// ── hipotesis.md
export function hipotesisDe(C, lectura) {
  const P = lectura && lectura.partida; const L = [];
  L.push('# Hipótesis', '');
  if (P) L.push(`Las posiciones de una partida de «${C.titulo}» (pack «${C.id}», partida ${P.id || 'sin identificador'}${P.fecha ? `, cerrada el ${P.fecha.slice(0, 10)}` : ''}), puestas como hipótesis para el gesto «tumbar» del traje.`, '');
  else L.push(`Plantilla en blanco para «${C.titulo}» (pack «${C.id}»): las posiciones se escriben a mano. Con el acta de una partida, el exportador las rellena (--acta acta-${C.id}.json).`, '');
  if (lectura && lectura.faltas.length && !(lectura.faltas.length === 1 && lectura.faltas[0] === 'no hay acta')) {
    L.push('Del acta falta o no vale:', '');
    lectura.faltas.forEach((f) => L.push(`- ${f}`));
    L.push('');
  }
  L.push('**De quién es cada cosa.** Las citas de cada nudo son literales, con su autor y su enlace. Las posiciones entre las que se elige en el juego (un titular y su razón) son guion: las escribió una IA para el juego. Cada una dice de qué cita sale, y eso se puede cotejar. La posición, haber elegido una, es de quien juega: es su hipótesis, y es lo que se pone a prueba contra el fondo.', '');
  L.push('Para cada una, la petición al traje es la línea «Pedir». El traje deja su entrada en «Hechas», con su plantilla «Hipótesis» y su veredicto: cae, tocada o en pie con lo leído.', '');
  L.push('## Por tumbar', '');
  (C.nudos || []).forEach((q, n) => {
    L.push(`### ${n + 1} · ${q.titulo || q.id}`, '');
    (q.piezas || []).forEach((id) => L.push(`Cita: ${citaDe(C, id)}`, ''));
    const o2 = P && P.v2[n] != null ? q.posiciones[P.v2[n]] : null;
    const o1 = P && P.v1[n] != null ? q.posiciones[P.v1[n]] : null;
    if (o2) {
      L.push(`- Mi posición (vuelta 2): «${o2.titular}». Razón que da el juego (guion): «${o2.razon}»`);
      if (o1) L.push(`- En la vuelta 1: «${o1.titular}»: ${P.v1[n] === P.v2[n] ? 'me mantuve' : 'me moví'}`);
      if (o2.pieza) L.push(`- El juego dice que sale de: ${citaDe(C, o2.pieza)}. Eso se puede cotejar`);
      L.push(`- Pedir: «tumba: ${o2.titular}»`, '');
    } else {
      L.push('- Mi posición: <una frase>', '- Pedir: «tumba: <la frase>»', '');
    }
  });
  const movidas = P ? P.v2.map((b, n) => ({ n, a: P.v1[n], b })).filter((m) => m.a != null && m.b != null && m.a !== m.b) : [];
  L.push('### Dónde me moví', '');
  if (!P) L.push('- <los nudos en los que cambié de posición entre la vuelta 1 y la 2, y por qué>', '');
  else if (!movidas.length) L.push('- En ninguno. Hipótesis: «ver la herramienta por dentro no me cambió de posición».', '- Pedir: «tumba: lo que pensaba sin verla aguanta después de verla»', '');
  else {
    movidas.forEach((m) => { const q = C.nudos[m.n]; L.push(`- Nudo ${m.n + 1}: de «${q.posiciones[m.a].titular}» a «${q.posiciones[m.b].titular}»`); });
    L.push('- Pedir, por cada uno: «tumba:» con la posición de antes y con la de después, y comparar los veredictos', '');
  }
  if (P && P.camino.length) L.push(`Mi camino por la visita: ${P.camino.join(' → ')}.`, '');
  if (C.cierre && C.cierre.vale) {
    const V = C.cierre.vale;
    L.push('### ¿Vale la pena?', '', `Pregunta: ${citaDe(C, V.pieza)}`, '');
    const v = P && P.vale != null ? V.opciones[P.vale] : null;
    L.push(v ? `- Mi respuesta: «${v.texto}» (una de las ${V.opciones.length} del juego)` : `- Mi respuesta: <${V.opciones.map((o) => o.texto).join(' · ')}>`);
    L.push(`- Pedir: «tumba: ${v ? v.texto : '<mi respuesta>'}», contra todo el fondo`, '');
  }
  if (C.cierre && C.cierre.paraque) {
    L.push('### ¿Para qué?', '', `Pregunta: ${citaDe(C, C.cierre.paraque.pieza)}`, '');
    const t = P && P.paraque ? P.paraque : null;
    L.push(t ? `- Mi respuesta, escrita por mí: «${t}»` : '- Mi respuesta: <una línea>');
    L.push(`- Pedir: «tumba: ${t || '<mi respuesta>'}»`, '');
  }
  L.push('## Hechas', '', 'Aquí deja el traje cada entrada de «tumbar». Las que caen no se borran: quedan tachadas con su motivo.', '');
  return L.join('\n');
}

// ── CALIBRACION.md
export function calibracionDe(C, fondo) {
  const autores = [...new Set(fondo.map((f) => f.autor))];
  const idiomas = [...new Set(fondo.map((f) => /Idioma: (\S+)/.exec(f.texto)[1]))].sort();
  const fechas = fondo.map((f) => f.fecha).filter(Boolean).sort();
  const n = fondo.reduce((s, f) => s + f.piezas.length, 0);
  const L = [];
  L.push(`# Calibración · mundo de «${C.titulo}»`, '');
  L.push(`Sacado por exportar-mundo.mjs, de Ñ_SDK, del pack «${C.id}» (corte: ${C.corte || 'sin corte'}). Es el corpus de un debate: ${n} piezas cortas, tuits y respuestas de un hilo, de ${autores.length} autores: ${autores.join(', ')}.`, '');
  L.push('## Qué hay', '');
  L.push(`- fondo/<autor>/: las piezas de cada autor, literales. Un fichero por tuit o por hilo: las piezas que comparten enlace van juntas.${fechas.length ? ` Fechas: de ${fechas[0]} a ${fechas[fechas.length - 1]}.` : ''}`);
  L.push('- hipotesis.md: las posiciones de quien jugó, para el gesto «tumbar» (o en blanco, si no se dio acta).');
  L.push('- VUELTA-3.md: qué pedirle al traje, en orden.');
  L.push('- No vienen sobre/, manuscrito/ ni revision/: aquí no hay textos de otros sobre los autores ni un manuscrito.', '');
  L.push('## Cómo se lee', '');
  L.push(`- Idiomas: ${idiomas.join(' e ')}. Las citas van en su idioma, sin traducir.`);
  L.push('- Las «obras» son tuits. Se citan por autor, fecha (si se sabe) y enlace; el lugar dentro de la obra es la pieza («autor, fecha, pieza»). Un tuit no tiene páginas ni notas.');
  L.push('- La fecha de cada fichero sale del identificador de su enlace (los de X llevan dentro el momento de publicación). Donde no se sabe, el nombre del fichero lleva el año del corte del pack.');
  L.push('- Todo es del mismo año: «antes» y «después» se leen por la fecha de dentro de cada fichero, no por su nombre.', '');
  L.push('## Lo que no es fondo', '');
  L.push('El juego tiene guion: lo que se explica en cada nudo, las posiciones entre las que se elige (titular y razón), la visita y lo que dice el elenco. Lo escribió una IA para el juego y no está en fondo/. Si el traje encuentra una posición en hipotesis.md, es la de quien jugó, no la de un autor.', '');
  L.push('## Pequeño a propósito', '');
  L.push(`El fondo es pequeño a propósito: ${n} piezas, las de un debate de pocos días. Toda ficha dirá en su primera línea que se ha hecho sobre esto. Las conclusiones valen para estas piezas, no para la obra de nadie: ninguna obra larga de estos autores está aquí.`, '');
  return L.join('\n');
}

// ── VUELTA-3.md. No nombra a ningún autor por su cuenta: los nombres salen del fondo del pack.
export function vueltaDe(C, fondo) {
  const veces = {}; fondo.forEach((f) => { veces[f.autor] = (veces[f.autor] || 0) + f.piezas.length; });
  const autores = Object.keys(veces).sort((a, b) => veces[b] - veces[a]);
  const [a, b] = autores;
  // Para cotejar, la primera posición del primer nudo: el juego dice de qué cita sale.
  const q = (C.nudos || [])[0]; const o = q && q.posiciones && q.posiciones[0];
  const L = [];
  L.push(`# Vuelta 3 · «${C.titulo}» en la consola`, '');
  L.push('En el juego viste por dentro, sin tocarla, una herramienta para leer, contar y fichar textos. Esta vuelta se juega con una de verdad: el traje «asistente-ensayistico» de traje-sdk, una skill que un agente de consola sigue sobre esta carpeta.', '');
  L.push('## Antes de empezar', '');
  L.push('1. Abre una terminal en esta carpeta (el mundo).');
  L.push('2. El paquete está en el registro de la forja de alephscriptorium. Pon esta línea en un .npmrc de esta carpeta:', '');
  L.push('   ```ini', `   ${TRAJE.registro}`, '   ```', '');
  L.push('3. Instálalo y ponte el traje:', '');
  L.push('   ```bash', `   npm install ${TRAJE.paquete}`, `   ${TRAJE.ponerse}`, '   ```', '');
  L.push('   «ponerse» copia el traje a .claude/skills/asistente-ensayistico/ de esta carpeta; «npx traje-sdk quitarse asistente-ensayistico --runtime claude» lo quita.');
  L.push('4. Abre Claude Code aquí. Antes de la primera petición, que lea CALIBRACION.md.', '');
  L.push('## Las peticiones, en orden', '');
  L.push('Una por turno. Lee lo que deja cada una antes de pedir la siguiente: el traje cuenta y comprueba; interpretar es tuyo.', '');
  L.push(`1. **«fondo de ${a}»**. Qué hay en la carpeta y qué falta. Deja fondo/${ficha(a)}/INDICE.md.`);
  L.push(`2. **«ficha de ${a}»**. Qué define, a quién critica, sobre quién construye, a quién contesta, pieza a pieza. Deja fichas/${ficha(a)}.md.`);
  L.push(`3. **«giros de ${a}»**. ¿Dónde cambió de postura? Con piezas de pocos días, el traje dirá en cuántos textos se apoya.`);
  let n = 4;
  if (b) {
    L.push(`${n++}. **«fondo de ${b}»**, **«ficha de ${b}»**, **«universo de ${a}»** y **«universo de ${b}»**. A quién cita cada cual, cuánto y con qué peso.`);
    L.push(`${n++}. **«cruce ${a} × ${b}»**. Qué citan los dos y en qué difiere el uso. Deja citas/${ficha(a)}-x-${ficha(b)}.md.`);
  }
  if (o && pieza(C, o.pieza)) L.push(`${n++}. **«coteja esta cita»**, con lo que el juego atribuye: la posición «${o.titular}» (nudo «${q.titulo}») sale, dice el juego, de la pieza ${o.pieza}. ¿Aguanta contra ella? Haz lo mismo con las posiciones que elegiste (hipotesis.md dice de qué pieza sale cada una). Deja cotejos/.`);
  L.push(`${n++}. **«tumba: <tu posición>»**, una por una, con las líneas «Pedir» de hipotesis.md. El traje busca primero lo que la contradice en el fondo y da un veredicto: cae, tocada o en pie con lo leído.`, '');
  L.push('Después, si quieres, vuelve al juego y compara lo que viste en la visita con lo que te ha tumbado el traje.', '');
  L.push('## Límites', '');
  L.push('- El traje es una skill: instrucciones y plantillas que sigue un agente de consola. No tiene interfaz ni base de datos.');
  L.push('- No se ha usado todavía con textos de verdad: en traje-sdk solo están probados su contador de nombres y el ciclo ponerse/quitarse.');
  L.push('- No es la herramienta de la visita: sale de lo que su autor contó en público, sin código suyo, sin relación con él ni su aval (armarios/PROCEDENCIA.md de traje-sdk).');
  L.push('- El fondo es pequeño a propósito. Lo que el traje concluya vale para estas piezas, no para la obra de nadie.');
  L.push('- Lo que hagas aquí se queda en esta carpeta. El traje no descarga nada.', '');
  L.push(`Traje: ${TRAJE.url}`, '');
  return L.join('\n');
}

// ── todo junto: { ficheros: { ruta: texto }, avisos }
export function exportarMundo(C, acta) {
  const tipo = C && C.tipo ? C.tipo : 'test';
  if (tipo !== 'vueltas') throw new Error(`Solo sé exportar packs de tipo «vueltas». «${C && C.id}» es de tipo «${tipo}»: no trae un debate con posiciones que tumbar.`);
  const fallos = revisar(C);
  if (fallos.length) throw new Error(`El pack «${C.id}» no pasa su revisión: ${fallos.join(' | ')}`);
  const fondo = fondoDe(C);
  const lectura = acta === undefined ? null : leerActa(C, acta);
  const ficheros = { 'CALIBRACION.md': calibracionDe(C, fondo), 'hipotesis.md': hipotesisDe(C, lectura), 'VUELTA-3.md': vueltaDe(C, fondo) };
  for (const f of fondo) ficheros[f.ruta] = f.texto;
  return { ficheros, avisos: lectura ? lectura.faltas : [] };
}

// ── la orden
function principal(args) {
  const id = args.find((x, i) => !x.startsWith('--') && !['--acta', '--salida'].includes(args[i - 1]));
  const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  if (!id) { console.error('Uso: node anfitriones/vestidor/exportar-mundo.mjs <pack> [--acta acta.json] [--salida carpeta]'); return 2; }
  const f = join(RAIZ, 'packs', id, 'contenido.json');
  if (!/^[a-z0-9]+$/.test(id) || !existsSync(f)) { console.error(`No hay pack «${id}» en packs/.`); return 2; }
  const C = JSON.parse(readFileSync(f, 'utf8'));
  let acta;
  const rutaActa = opcion('--acta');
  if (rutaActa !== undefined) {
    try { acta = JSON.parse(readFileSync(rutaActa, 'utf8')); } catch (e) { acta = null; console.error(`aviso: no se ha podido leer el acta (${e.message.split('\n')[0]}); hipotesis.md sale en blanco`); }
  }
  let r;
  try { r = exportarMundo(C, acta); } catch (e) { console.error(e.message); return 1; }
  const salida = resolve(opcion('--salida') || join(AQUI, 'salida', `mundo-${id}`));
  if (existsSync(salida) && readdirSync(salida).length) { console.error(`${salida} ya tiene algo dentro. No escribo encima: da otra con --salida.`); return 1; }
  for (const [ruta, texto] of Object.entries(r.ficheros)) { mkdirSync(dirname(join(salida, ruta)), { recursive: true }); writeFileSync(join(salida, ruta), `${texto.trimEnd()}\n`); }
  r.avisos.forEach((a) => console.error(`aviso del acta: ${a}`));
  const nFondo = Object.keys(r.ficheros).filter((x) => x.startsWith('fondo/')).length;
  const deActa = acta === undefined ? 'sin acta' : `acta: ${r.avisos.length ? `${r.avisos.length} avisos` : 'completa'}`;
  console.log(`escrito ${relative(process.cwd(), salida) || '.'} · ${nFondo} ficheros de fondo · ${deActa}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exit(principal(process.argv.slice(2)));
