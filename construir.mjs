#!/usr/bin/env node
// construir.mjs — de un pack a un HTML por anfitrión.
//
//   packs/<id>/contenido.json, intercambios.json     el juego, como datos
//   nucleo/, entradas/, ia/, anfitriones/            el código, en módulos
//   → dist/<id>.html                                 suelto: se abre con doble clic o se sirve tal cual
//   → docs/jugar/<id>.html                           la misma página suelta, para el portal (GitHub Pages sirve docs/)
//   → lo que diga cada anfitriones/<ajeno>/destino.mjs   una página más por cada producto de otro
//
// El kit solo conoce el destino suelto. Los demás se descubren: una carpeta en anfitriones/ con su
// destino.mjs. Quitar la carpeta quita el destino, y aquí no hay que tocar nada.
//
// Cada salida es un solo fichero autónomo. Los módulos se pegan, en orden, dentro de un único
// <script>, y por eso siguen tres normas: cada import ocupa una línea; lo que se exporta se declara
// con «export function» o «export const»; y ningún nombre de primer nivel se repite entre módulos.
// Sin dependencias.   Uso:  node construir.mjs

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { revisar } from './nucleo/contenido.mjs';

const RAIZ = dirname(fileURLToPath(import.meta.url));

// Lo que lleva toda página, en el orden en que se pega. Detrás van las entradas del destino, su
// anfitrión y el arranque.
export const COMUNES = [
  'nucleo/dom.mjs', 'ia/guion.mjs', 'nucleo/motor.mjs', 'nucleo/intenciones.mjs',
  'nucleo/pantallas.mjs', 'entradas/teclado.mjs',
];
// Un pack de otro tipo cambia el motor y las pantallas; lo demás es igual. Cada tipo dice con qué se
// cuenta su tamaño (rondas, pasos o cartas) y, si su pantalla trae estilos propios, dónde están:
// van solo a sus páginas, para no cargar a las demás.
const en = (cambios) => COMUNES.flatMap((m) => cambios[m] || [m]);
const POR_TIPO = {
  juego: { modulos: COMUNES, llamada: '', piezas: 'rondas', cuenta: (c) => c.niveles.reduce((n, l) => n + l.rondas.length, 0) },
  recorridos: {
    modulos: en({ 'nucleo/motor.mjs': ['nucleo/recorrido.mjs'], 'nucleo/pantallas.mjs': ['nucleo/charla.mjs', 'nucleo/escenario.mjs'] }),
    llamada: ', { crearMotor: crearMotorRecorridos, crearPantallas: crearEscenario }',
    piezas: 'pasos', cuenta: (c) => c.recorridos.reduce((n, r) => n + r.pasos.length, 0),
  },
  // El deslinde lleva el motor de recorridos (anda la niebla), el acta y el libro que la escribe. El
  // libro se crea aquí, en el montaje, y no en el motor: es quien pone la partida y mira el reloj.
  deslinde: {
    modulos: en({ 'nucleo/motor.mjs': ['nucleo/recorrido.mjs', 'nucleo/deslinde.mjs', 'nucleo/acta.mjs', 'nucleo/libro.mjs'], 'nucleo/pantallas.mjs': ['nucleo/charla.mjs', 'nucleo/mesa.mjs'] }),
    llamada: ", { crearMotor: crearMotorDeslinde, crearPantallas: (p) => crearMesa({ ...p, libro: crearLibro(p.motor, { alCerrar: p.anfitrion.alCerrar }) }), inicio: 'inventario' }",
    estilo: 'nucleo/mesa.css',
    piezas: 'cartas', cuenta: (c) => c.cartas.length,
  },
  // Los tramos llevan los dos motores y las dos pantallas de siempre; tramos.mjs y su pantalla los encadenan.
  tramos: {
    modulos: en({ 'nucleo/motor.mjs': ['nucleo/motor.mjs', 'nucleo/recorrido.mjs', 'nucleo/tramos.mjs'], 'nucleo/pantallas.mjs': ['nucleo/pantallas.mjs', 'nucleo/charla.mjs', 'nucleo/escenario.mjs', 'nucleo/tramos-pantalla.mjs'] }),
    llamada: ', { crearMotor: crearMotorTramos, crearPantallas: crearPantallasTramos }',
    estilo: 'nucleo/tramos.css',
    piezas: 'rondas y pasos', cuenta: (c) => c.tramos.reduce((n, t) => n + (t.niveles ? POR_TIPO.juego.cuenta(t) : POR_TIPO.recorridos.cuenta(t)), 0),
  },
  // Las vueltas llevan el motor de recorridos (anda la visita), el suyo, el acta y el libro que la escribe
  // (como el deslinde), y su pantalla con la charla.
  vueltas: {
    modulos: en({ 'nucleo/motor.mjs': ['nucleo/recorrido.mjs', 'nucleo/vueltas.mjs', 'nucleo/acta.mjs', 'nucleo/libro.mjs'], 'nucleo/pantallas.mjs': ['nucleo/charla.mjs', 'nucleo/vueltas-pantalla.mjs'] }),
    llamada: ', { crearMotor: crearMotorVueltas, crearPantallas: (p) => crearPantallasVueltas({ ...p, libro: crearLibro(p.motor, { obra: p.motor.C.id, alCerrar: p.anfitrion.alCerrar }) }) }',
    estilo: 'nucleo/vueltas.css',
    piezas: 'nudos por vuelta', cuenta: (c) => c.nudos.length,
  },
};
export const tipoDe = (contenido) => (contenido && ['recorridos', 'deslinde', 'tramos', 'vueltas'].includes(contenido.tipo) ? contenido.tipo : 'juego');
const CON_CAMARA = new Set(['movimiento', 'manos']);

// Cada destino lleva su anfitrión y las entradas que caben en él, además del teclado. Si su
// anfitrión usa más voces de 42 que el guion, las nombra (`voces`, ficheros de ia/). Puede traer
// también su marcado, pedir la miniatura del pack y retocar el contenido que enseña (`contenido`).
// Si necesita más módulos suyos los nombra (`modulos`), y si uno de ellos envuelve al anfitrión, dice
// con qué función (`envuelve`): recibe crearAnfitrion y devuelve otro.
async function destinosAjenos() {
  const dir = join(RAIZ, 'anfitriones');
  const ajenos = {};
  for (const nombre of readdirSync(dir).sort()) {
    const f = join(dir, nombre, 'destino.mjs');
    if (existsSync(f)) ajenos[nombre] = (await import(pathToFileURL(f).href)).default;
  }
  return ajenos;
}
export const DESTINOS = {
  // El portal (docs/, lo que sirve GitHub Pages) lleva una copia de la página suelta para jugar desde la web.
  suelto: { anfitrion: 'anfitriones/suelto.mjs', entradas: ['movimiento', 'manos', 'voz'], voces: ['local'], marcado: null, salida: (id) => join('dist', `${id}.html`), copias: [(id) => join('docs', 'jugar', `${id}.html`)] },
  ...(await destinosAjenos()),
};
// El contenido tal como lo enseña un destino: el del pack, salvo que el anfitrión retoque algo.
export const contenidoDe = (destino, contenido) => (DESTINOS[destino].contenido ? DESTINOS[destino].contenido(contenido) : contenido);

export function modulosDe(destino, tipo = 'juego', comprimido = false) {
  const d = DESTINOS[destino];
  const camara = d.entradas.some((e) => CON_CAMARA.has(e)) ? ['entradas/camara.mjs'] : [];
  const voces = (d.voces || []).map((v) => `ia/${v}.mjs`);
  return [...POR_TIPO[tipo].modulos, ...camara, ...d.entradas.map((e) => `entradas/${e}.mjs`), ...voces, d.anfitrion, ...(d.modulos || []), ...(comprimido ? ['nucleo/inflar.mjs'] : []), 'nucleo/arranque.mjs'];
}
const conectorDe = (entrada) => `conectar${entrada[0].toUpperCase()}${entrada.slice(1)}`;

const leeTexto = (ruta) => readFileSync(join(RAIZ, ruta), 'utf8');

// Pega módulos en un solo guion: quita los import y los export, y se niega si dos chocan en un nombre.
// Las líneas que son solo comentario se quedan en el repo: la página lleva el código, no las explicaciones.
// Tampoco lleva la sangría, las líneas en blanco ni el comentario que cierra una línea tras un «;»:
// son unos 8 KB por página, y el tope son 100. Los saltos de línea se quedan donde están, así que el
// código es el mismo. Lo único que no aguanta esto es un texto entre comillas invertidas que ocupe
// varias líneas: no hay ninguno, y si aparece se dice.
export function empaquetar(rutas, leer = leeTexto) {
  const vistos = new Map();
  const declarado = /^(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/;
  return rutas.map((ruta) => {
    const lineas = leer(ruta).split('\n')
      .filter((l) => !/^import\s[^;]*\sfrom\s+'[^']+';\s*$/.test(l) && !/^export\s+\{[^}]*\}\s+from\s+'[^']+';\s*$/.test(l))
      .filter((l) => !/^\s*\/\//.test(l))
      .map((l) => l.replace(/^export\s+(?=(?:async\s+)?function\b|const\b|let\b|class\b)/, ''));
    for (const l of lineas) {
      if ((l.replace(/'`'|\/`\//g, '').match(/`/g) || []).length % 2) throw new Error(`${ruta}: un texto entre comillas invertidas ocupa varias líneas y no se sabe pegar`);
      // Una línea que acaba en «\» sigue en la siguiente, y quitarle la sangría a esa cambiaría el texto sin avisar.
      if (/\\$/.test(l)) throw new Error(`${ruta}: una línea acaba en «\\» y sigue en la siguiente: no se sabe pegar`);
      // Los nombres de primer nivel son los que se declaran sin sangría: se miran antes de quitarla.
      const m = l.match(declarado);
      if (!m) continue;
      if (vistos.has(m[1])) throw new Error(`«${m[1]}» está declarado en ${vistos.get(m[1])} y en ${ruta}`);
      vistos.set(m[1], ruta);
    }
    const codigo = lineas.map((l) => l.replace(/;\s+\/\/ [^'"`]*$/, ';').trim()).filter(Boolean).join('\n');
    if (/^(?:import|export)\b/m.test(codigo)) throw new Error(`${ruta}: queda un import o un export que no se sabe pegar`);
    return `// ── ${ruta}\n${codigo}\n`;
  }).join('\n');
}

// Los estilos de la plantilla se pegan sin comentarios ni espacios de sobra: unos 2,4 KB por página.
// Lo que va entre comillas no se toca («content: '> '» se queda igual); el espacio que separa un
// selector de lo que contiene se queda, así que «.a :hover» sigue siendo «.a :hover». Solo se aplica a
// la plantilla: los estilos de cada tipo y de cada anfitrión van como están en su fichero.
export const apretarCss = (css) => css.replace(/\/\*(?!__)[\s\S]*?\*\//g, '').split(/('[^'\n]*'|"[^"\n]*")/)
  .map((t, i) => (i % 2 ? t : t.replace(/\s*([{};,>])\s*/g, '$1').replace(/:\s+/g, ':').replace(/\s+/g, ' ').replace(/;}/g, '}')))
  .join('').trim();

const escapaHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// «<» va escapado para que ningún texto pueda cerrar la etiqueta <script> que lo contiene.
export const comoDatos = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');
// Los packs que ya no caben en claro: sus datos van comprimidos (DEFLATE crudo, en base64) y su página lleva
// nucleo/inflar.mjs para descomprimirlos al arrancar. Los demás, en claro, como siempre.
export const COMPRIMIDOS = new Set(['licencia']);
export const comprimidos = (obj) => JSON.stringify({ z: deflateRawSync(Buffer.from(JSON.stringify(obj)), { level: 9 }).toString('base64') });

export function listaPacks() {
  const dir = join(RAIZ, 'packs');
  return readdirSync(dir).filter((id) => existsSync(join(dir, id, 'contenido.json'))).sort();
}

export function leerPack(id) {
  const dir = join(RAIZ, 'packs', id);
  const contenido = JSON.parse(readFileSync(join(dir, 'contenido.json'), 'utf8'));
  const fallos = revisar(contenido);
  if (fallos.length) throw new Error(`packs/${id}/contenido.json no pasa la revisión:\n  - ${fallos.join('\n  - ')}`);
  if (contenido.id !== id) throw new Error(`packs/${id}: el contenido dice llamarse «${contenido.id}»`);
  const fIntercambios = join(dir, 'intercambios.json');
  const intercambios = existsSync(fIntercambios) ? JSON.parse(readFileSync(fIntercambios, 'utf8')) : { intercambios: [] };
  return { dir, contenido, intercambios };
}

// La página de un pack para un destino, como texto: no lee packs/ ni escribe nada. construir() le da
// un pack de la carpeta; una prueba puede darle uno de ejemplo.
export function montar({ contenido: delPack, intercambios = { intercambios: [] } }, destino) {
  const d = DESTINOS[destino];
  if (!d) throw new Error(`destino desconocido: ${destino}. Valen: ${Object.keys(DESTINOS).join(', ')}.`);
  const fallos = revisar(delPack);
  if (fallos.length) throw new Error(`el contenido no pasa la revisión:\n  - ${fallos.join('\n  - ')}`);
  const id = delPack.id;
  const contenido = contenidoDe(destino, delPack);
  const tipo = POR_TIPO[tipoDe(contenido)];
  const comprimido = COMPRIMIDOS.has(id);
  const datos = comprimido ? comprimidos : comoDatos;

  // Lo que el anfitrión añade a la página: sus estilos, lo que pone en la barra y lo que deja al pie.
  let estilo = ''; let barra = ''; let pie = '';
  if (d.marcado) {
    const m = leeTexto(d.marcado).match(/^<!--estilo-->\n([\s\S]*?)<!--barra-->\n([\s\S]*?)<!--pie-->\n([\s\S]*)$/);
    if (!m) throw new Error(`${d.marcado}: debe traer <!--estilo-->, <!--barra--> y <!--pie-->, en ese orden`);
    estilo = m[1].trim(); barra = m[2].trim(); pie = m[3].trim().replace(/__ID__/g, id);
  }

  const conectores = d.entradas.map((e) => `${e}: ${conectorDe(e)}`).join(', ');
  const codigo = `// El código con sus explicaciones está en el repo, en los ficheros que nombra cada tramo.\n(function () {\n'use strict';\n\n${empaquetar(modulosDe(destino, tipoDe(contenido), comprimido))}\n${d.envuelve ? `crearAnfitrion = ${d.envuelve}(crearAnfitrion);\n` : ''}window.juego = arrancar(crearAnfitrion, { ${conectores} }${tipo.llamada});\n})();`;
  if (/<\/script|<!--/i.test(codigo)) throw new Error('el código no puede contener </script ni <!--');

  // Lo más grande va al final: así ningún texto ya puesto puede confundirse con una marca.
  const piezas = [
    ['__TITULO__', escapaHtml(contenido.titulo)],
    ['__MARCA__', escapaHtml(contenido.titulo.toUpperCase())],
    ['/*__ESTILO__*/', [tipo.estilo ? leeTexto(tipo.estilo).trim() : '', estilo].filter(Boolean).join('\n')],
    ['<!--__BARRA__-->', barra],
    ['<!--__PIE__-->', pie],
    ['/*__CONTENIDO__*/', datos(contenido)],
    ['/*__INTERCAMBIOS__*/', datos(intercambios)],
    ['/*__CODIGO__*/', codigo],
  ];
  let html = leeTexto('nucleo/plantilla.html').replace(/<style>\n([\s\S]*?)<\/style>/, (_, css) => `<style>\n${apretarCss(css)}\n</style>`);
  for (const [marca, valor] of piezas) {
    if (html.split(marca).length !== 2) throw new Error(`nucleo/plantilla.html debe contener ${marca} una sola vez`);
    html = html.replace(marca, () => valor);
  }
  return { html, bytes: Buffer.byteLength(html), rondas: tipo.cuenta(contenido), piezas: tipo.piezas, tipo: tipoDe(contenido) };
}

export function construir(id, destino) {
  const pack = leerPack(id);
  const { dir } = pack;
  const { html, ...medidas } = montar(pack, destino);
  const d = DESTINOS[destino];

  const relativa = d.salida(id);
  const salida = join(RAIZ, relativa);
  mkdirSync(dirname(salida), { recursive: true });
  writeFileSync(salida, html);
  if (d.miniatura) copyFileSync(join(dir, 'thumbnail.svg'), join(dirname(salida), 'thumbnail.svg'));
  for (const copia of d.copias || []) {
    const f = join(RAIZ, copia(id)); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html);
    // El catálogo del portal enseña la miniatura de cada juego.
    if (existsSync(join(dir, 'thumbnail.svg'))) copyFileSync(join(dir, 'thumbnail.svg'), f.replace(/\.html$/, '.svg'));
  }
  return { salida, relativa, ...medidas };
}

// Los juegos de sueltos/ no son packs: páginas autónomas que se copian tal cual, con su miniatura,
// a dist/ y al portal. Ver sueltos/LEEME.md.
export function copiarSueltos() {
  const dir = join(RAIZ, 'sueltos');
  if (!existsSync(dir)) return [];
  const ficheros = readdirSync(dir).filter((f) => /\.(html|svg)$/.test(f)).sort();
  for (const destino of ['dist', join('docs', 'jugar')]) {
    mkdirSync(join(RAIZ, destino), { recursive: true });
    for (const f of ficheros) copyFileSync(join(dir, f), join(RAIZ, destino, f));
  }
  return ficheros.filter((f) => f.endsWith('.html'));
}

const esPrincipal = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  for (const id of listaPacks()) {
    for (const destino of Object.keys(DESTINOS)) {
      const r = construir(id, destino);
      console.log(`${destino.padEnd(7)} ${r.relativa} · ${r.rondas} ${r.piezas} · ${r.bytes} bytes`);
    }
  }
  for (const f of copiarSueltos()) console.log(`suelto  dist/${f} · copiado de sueltos/ (no es un pack)`);
}
