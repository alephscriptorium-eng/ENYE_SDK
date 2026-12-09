#!/usr/bin/env node
// probar.mjs — las pruebas del exportador a un vestidor de skills (hoy, traje-sdk): que el mundo sale
// con la forma que pide el traje, que el fondo es literal y sin guion, que las posiciones del acta llegan
// a hipotesis.md y que un acta rota no revienta. Usan el pack real de vueltas (packs/pensamiento). Las corre «node probar.mjs» desde la raíz, detrás de las
// del kit; también solas:   node anfitriones/vestidor/probar.mjs
//
// Cada mundo se escribe en un directorio temporal y se borra al acabar.

import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { cuenta, igual, cierto, lanza, prueba } from '../../pruebas/arnes.mjs';
import { crearMotorVueltas } from '../../nucleo/vueltas.mjs';
import { crearIntenciones } from '../../nucleo/intenciones.mjs';
import { crearLibro } from '../../nucleo/libro.mjs';
import { MINI_V } from '../../pruebas/mini-vueltas.mjs';
import { exportarMundo, leerActa, fechaDeEnlace, idioma } from './exportar-mundo.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..', '..');
const EXPORTADOR = join(AQUI, 'exportar-mundo.mjs');
const leeJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const corre = (...args) => spawnSync(process.execPath, [EXPORTADOR, ...args], { cwd: RAIZ, encoding: 'utf8' });
// Todos los ficheros de una carpeta, con su ruta relativa.
function arbol(dir, base = dir) {
  const fuera = [];
  for (const n of readdirSync(dir)) { const f = join(dir, n); if (statSync(f).isDirectory()) fuera.push(...arbol(f, base)); else fuera.push(f.slice(base.length + 1)); }
  return fuera.sort();
}

// Una partida de pensamiento por intenciones, como la jugaría alguien, y su acta tal como la descarga la página.
// Vuelta 1: 1 2 3. La visita: a → b → c → e. Vuelta 2: 2 2 3 (se mueve en los nudos 1 y 2).
async function actaDePensamiento(C) {
  const m = crearMotorVueltas(C); const i = crearIntenciones(m);
  let reloj = Date.parse('2026-12-09T18:00:00Z');
  const libro = crearLibro(m, { obra: C.id, ahora: () => (reloj += 1000), nuevaPartida: () => 'pprueba' });
  m.ir('portada'); i.seguir(); for (const k of [1, 2, 3]) i.elegir(k);
  const ramal = [1, 1, 2];
  while (m.E.vista === 'visita') { if (m.opciones().length) i.elegir(ramal.shift()); else i.seguir(); }
  i.seguir(); for (const k of [2, 2, 3]) i.elegir(k);
  i.elegir(3); m.escribir('Para ver dónde me muevo.'); i.seguir();
  await libro.alDia();
  return { acta: libro.exportar(), v2: [...m.E.v2], v1: [...m.E.v1] };
}

export default async function probarVestidor() {
  console.log('Vestidor de skills (p. ej. traje-sdk): exportar un pack de vueltas a un mundo');
  const C = leeJson(join(RAIZ, 'packs', 'pensamiento', 'contenido.json'));
  const tmp = mkdtempSync(join(tmpdir(), 'mundo-'));
  try {
    const { acta, v1, v2 } = await actaDePensamiento(C);
    const fActa = join(tmp, 'acta-pensamiento.json'); writeFileSync(fActa, JSON.stringify(acta, null, 1));
    const conActa = join(tmp, 'con-acta'); const sinActa = join(tmp, 'sin-acta');

    await prueba('con acta y sin ella, el mundo sale con la forma del traje: calibración, fondo por autor, hipótesis y guion de la vuelta 3', () => {
      const a = corre('pensamiento', '--acta', fActa, '--salida', conActa);
      igual(a.status, 0, a.stderr); cierto(/acta: completa/.test(a.stdout), a.stdout);
      const b = corre('pensamiento', '--salida', sinActa);
      igual(b.status, 0, b.stderr); cierto(/sin acta/.test(b.stdout), b.stdout);
      for (const dir of [conActa, sinActa]) {
        const t = arbol(dir);
        for (const f of ['CALIBRACION.md', 'VUELTA-3.md', 'hipotesis.md']) cierto(t.includes(f), `falta ${f}`);
        const autores = [...new Set(t.filter((f) => f.startsWith('fondo/')).map((f) => f.split('/')[1]))].sort();
        igual(autores.join(), 'clara-de-limon,e-a-glez,elizabeth-duval,evgeny-morozov');
        cierto(t.filter((f) => f.startsWith('fondo/')).every((f) => /^fondo\/[a-z0-9-]+\/(\d{4}|s\.f\.)-[a-z0-9-]+\.md$/.test(f)), 'nombres <año>-<titulo-corto>.md');
        igual(t.filter((f) => !f.startsWith('fondo/')).length, 3, 'nada más que esos tres y el fondo');
      }
      const vuelta = readFileSync(join(conActa, 'VUELTA-3.md'), 'utf8');
      for (const t of ['npx traje-sdk ponerse asistente-ensayistico --runtime claude', '@aleph:registry=https://git.alephscriptorium.eu/api/packages/aleph/npm/', '«ficha de Elizabeth Duval»', '«giros de Elizabeth Duval»', '«cruce Elizabeth Duval × Evgeny Morozov»', '«coteja esta cita»', '«tumba:', 'No tiene interfaz ni base de datos', 'No se ha usado todavía con textos de verdad', 'ni su aval']) cierto(vuelta.includes(t), `VUELTA-3.md no dice «${t}»`);
      const cal = readFileSync(join(conActa, 'CALIBRACION.md'), 'utf8');
      for (const t of ['tuits', 'español e inglés', 'pequeño a propósito', 'autor, fecha, pieza']) cierto(cal.includes(t), `CALIBRACION.md no dice «${t}»`);
    });

    await prueba('cada texto de fondo/ es literal del pack, cada pieza está una vez y con su id y su enlace', () => {
      const ficheros = arbol(conActa).filter((f) => f.startsWith('fondo/'));
      const vistas = [];
      for (const f of ficheros) {
        const texto = readFileSync(join(conActa, f), 'utf8');
        for (const [, id, cuerpo] of texto.matchAll(/^## Pieza (\S+)\n\n([\s\S]*?)\n(?=\n## Pieza |\n?$)/gm)) {
          const p = C.piezas.find((x) => x.id === id);
          cierto(p, `${f}: la pieza ${id} no está en el pack`);
          igual(cuerpo, p.texto, `${f}: la pieza ${id} no es literal`);
          cierto(texto.includes(`- Enlace: ${p.url}`), `${f}: falta el enlace de ${id}`);
          cierto(f.startsWith(`fondo/${p.autor.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}/`), `${id} está en la carpeta de otro autor`);
          vistas.push(id);
        }
      }
      igual(vistas.slice().sort().join(), C.piezas.map((x) => x.id).sort().join(), 'cada pieza del pack, una vez');
    });

    await prueba('en fondo/ no hay guion: ni posiciones, ni explicaciones, ni la visita, ni lo que dice el elenco, ni las fuentes', () => {
      const fondo = arbol(conActa).filter((f) => f.startsWith('fondo/')).map((f) => readFileSync(join(conActa, f), 'utf8')).join('\n');
      const guion = [C.avisoGuion, C.autoria, ...C.portada, C.cierre.dice, C.cierre.vale.pregunta, C.cierre.paraque.pregunta, C.cierre.paraque.nota,
        ...C.elenco.flatMap((a) => [a.hace, a.rol]), ...C.nudos.flatMap((q) => [q.titulo, q.llano, q.saber, q.dice, ...q.viste, ...q.posiciones.flatMap((o) => [o.titular, o.razon])]),
        ...C.visita.pasos.flatMap((p) => [p.titulo, ...p.lineas.map((l) => l.dice), ...(p.aprendes || []).map((t) => t.es), ...(p.fin ? [p.fin.texto, ...p.fin.llevas] : [])]),
        ...C.cierre.vale.opciones.flatMap((o) => [o.texto, o.razon]), ...C.fuentes.flatMap((f) => [f.nombre, f.sostiene])]
        // Un rótulo que es una cita tal cual (la pregunta del «¿para qué?» es la pieza d7) no es guion.
        .filter((t) => typeof t === 'string' && t.length > 3 && !C.piezas.some((p) => p.texto === t));
      cierto(guion.length > 40, 'se han mirado pocas frases de guion');
      for (const t of guion) cierto(!fondo.includes(t), `fondo/ lleva guion: «${t.slice(0, 60)}»`);
    });

    await prueba('hipotesis.md trae las tres posiciones del acta con la cita de la que salen, dónde se movió, el camino de la visita, «¿vale la pena?» y «¿para qué?», y dice que las posiciones son guion', () => {
      const h = readFileSync(join(conActa, 'hipotesis.md'), 'utf8');
      C.nudos.forEach((q, n) => {
        const o = q.posiciones[v2[n]];
        cierto(h.includes(`Mi posición (vuelta 2): «${o.titular}». Razón que da el juego (guion): «${o.razon}»`), `falta la posición del nudo ${n + 1}`);
        cierto(h.includes(`Pedir: «tumba: ${o.titular}»`), `falta la petición del nudo ${n + 1}`);
        cierto(h.includes(`El juego dice que sale de: ${C.piezas.find((x) => x.id === o.pieza).autor}, pieza ${o.pieza}`), `falta de dónde sale la posición del nudo ${n + 1}`);
        for (const id of q.piezas) cierto(h.includes(C.piezas.find((x) => x.id === id).texto), `falta la cita ${id} del nudo ${n + 1}, literal`);
      });
      igual((h.match(/Mi posición \(vuelta 2\)/g) || []).length, 3);
      igual((h.match(/: me moví$/gm) || []).length, v1.filter((x, n) => x !== v2[n]).length);
      cierto(h.includes('- Nudo 1: de «Solo donde hay un criterio» a «Sí, la parte mecánica»'), 'dónde me moví');
      cierto(h.includes('Mi camino por la visita: a → b → c → e.'), 'el camino de la visita');
      cierto(h.includes('Mi respuesta: «Solo si el texto sale mejor»')); cierto(h.includes('Mi respuesta, escrita por mí: «Para ver dónde me muevo.»'));
      cierto(/son guion: las escribió una IA para el juego/.test(h) && /La posición, haber elegido una, es de quien juega/.test(h));
      cierto(h.includes('partida pprueba, cerrada el 2026-12-09'));
      cierto(!/creencia|paradigma|máquina del juego/i.test(h), 'nada de creencia ni de máquina');
    });

    await prueba('sin acta, hipotesis.md es una plantilla en blanco con los tres nudos y sus citas', () => {
      const h = readFileSync(join(sinActa, 'hipotesis.md'), 'utf8');
      igual((h.match(/^- Mi posición: <una frase>$/gm) || []).length, 3);
      for (const q of C.nudos) for (const id of q.piezas) cierto(h.includes(C.piezas.find((x) => x.id === id).texto));
      cierto(h.includes('Plantilla en blanco')); cierto(!/Mi posición \(vuelta 2\)/.test(h));
    });

    await prueba('un acta rota, ajena o a medias no revienta: sale el mundo y se dice qué falta', () => {
      const casos = [
        ['no-es-json', '{esto no es json', /no se ha podido leer el acta/],
        ['ajena', JSON.stringify({ formato: 'acta/1', obra: 'licencia', asientos: [] }), /el acta es de «licencia», no de «pensamiento»/],
        ['a-medias', JSON.stringify({ ...acta, asientos: acta.asientos.slice(0, 4) }), /falta la vuelta 2 del nudo 1[\s\S]*la partida no tiene cierre/],
        ['basura', JSON.stringify({ formato: 'otro', obra: 'pensamiento', asientos: [null, 3, 'x', { clase: 'eleccion', partida: 'p', contenido: 'x' }, { clase: 'eleccion', partida: 'p', contenido: { vuelta: 2, nudo: 'n1', pos: 9 } }, { clase: 'cierre', partida: 'p', contenido: { camino: 'no' } }] }), /el formato es «otro»[\s\S]*falta la vuelta 2 del nudo 1/],
        ['lista', '[]', /no es un objeto JSON/],
      ];
      for (const [nombre, texto, patron] of casos) {
        const f = join(tmp, `${nombre}.json`); writeFileSync(f, texto);
        const dir = join(tmp, `mundo-${nombre}`);
        const r = corre('pensamiento', '--acta', f, '--salida', dir);
        igual(r.status, 0, `${nombre}: ${r.stderr}`);
        cierto(patron.test(r.stderr), `${nombre}: el aviso no lo dice: ${r.stderr}`);
        cierto(existsSync(join(dir, 'hipotesis.md')) && existsSync(join(dir, 'fondo')), `${nombre}: no ha salido el mundo`);
      }
      igual(leerActa(C, undefined).faltas.join(), 'no hay acta');
      const medias = readFileSync(join(tmp, 'mundo-a-medias', 'hipotesis.md'), 'utf8');
      cierto(medias.includes('Del acta falta o no vale:') && /- Mi posición: <una frase>/.test(medias), 'lo que falta se dice y queda en blanco');
    });

    await prueba('vale para cualquier pack de vueltas y dice con claridad que no sabe exportar otros tipos', () => {
      const r = exportarMundo(MINI_V);
      cierto(Object.keys(r.ficheros).some((f) => f.startsWith('fondo/autora/')) && Object.keys(r.ficheros).some((f) => f.startsWith('fondo/otro-autor/')), 'el pack mínimo da su fondo');
      const todo = Object.values(r.ficheros).join('\n');
      for (const nombre of ['pensamiento', 'moscas', 'Morozov', 'Duval', 'Brenner']) cierto(!todo.includes(nombre), `el mundo del pack mínimo nombra «${nombre}»: está cableado`);
      cierto(r.ficheros['VUELTA-3.md'].includes('«ficha de Autora»') && r.ficheros['VUELTA-3.md'].includes('«cruce Autora × Otro Autor»'), 'los nombres de VUELTA-3.md salen del fondo');
      lanza(() => exportarMundo(leeJson(join(RAIZ, 'packs', 'compila', 'contenido.json'))), /Solo sé exportar packs de tipo «vueltas». «compila» es de tipo «test»/);
      lanza(() => exportarMundo(leeJson(join(RAIZ, 'packs', 'licencia', 'contenido.json'))), /«licencia» es de tipo «deslinde»/);
      const c = corre('consenso', '--salida', join(tmp, 'consenso'));
      igual(c.status, 1); cierto(/Solo sé exportar packs de tipo «vueltas»/.test(c.stderr), c.stderr); cierto(!existsSync(join(tmp, 'consenso')), 'no debía escribir nada');
      igual(corre('no-existe').status, 2); igual(corre().status, 2);
    });

    await prueba('no escribe encima de una carpeta con algo dentro', () => {
      const dir = join(tmp, 'ocupada'); mkdirSync(dir); writeFileSync(join(dir, 'mio.md'), 'mío');
      const r = corre('pensamiento', '--salida', dir);
      igual(r.status, 1); cierto(/ya tiene algo dentro/.test(r.stderr));
      igual(readdirSync(dir).join(), 'mio.md'); igual(readFileSync(join(dir, 'mio.md'), 'utf8'), 'mío');
    });

    await prueba('la fecha sale del identificador del enlace; el idioma es una conjetura que acierta con el pack', () => {
      igual(fechaDeEnlace('https://x.com/evgenymorozov/status/2129533030402531358'), '2026-12-06');
      igual(fechaDeEnlace('https://x.com/_elizabethduval/status/2130586280761192759'), '2026-12-09');
      igual(fechaDeEnlace('https://ejemplo.org/x'), null);
      for (const p of C.piezas) igual(idioma(p.texto), p.autor === 'Evgeny Morozov' ? 'inglés' : 'español', p.id);
    });
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

const esPrincipal = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  await probarVestidor();
  console.log(`\n${cuenta.bien} pruebas bien, ${cuenta.mal.length} mal.`);
  process.exit(cuenta.mal.length ? 1 : 0);
}
