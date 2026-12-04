#!/usr/bin/env node
// capturar.mjs — saca cada sección de esquemas.html como una imagen PNG, para adjuntarla donde no
// se pueda mandar una página (un correo, una presentación).
//
// Abre la página con un Chrome o Chromium sin ventana: primero le pregunta la altura de cada sección
// (la página la apunta en data-alto) y luego la fotografía a ese tamaño. No instala ni baja nada.
//
// Sin Chrome, usa Firefox: lo conduce por WebDriver BiDi (Node 22 o superior, que trae WebSocket) y
// fotografía el documento entero, sin preguntar la altura.
//
// Uso:  node docs/puesta-en-marcha/capturar.mjs          → docs/puesta-en-marcha/img/*.png
//       CHROME=/ruta/al/navegador node docs/puesta-en-marcha/capturar.mjs
//       FIREFOX=/ruta/a/firefox node docs/puesta-en-marcha/capturar.mjs
// Requiere: Node 18 o superior y un Chrome, Chromium, Edge o Brave; o Node 22 y Firefox.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PAGINA = pathToFileURL(join(AQUI, 'esquemas.html')).href;
const SALIDA = join(AQUI, 'img');
const ANCHO = 950;      // la piel maqueta a 900 px como mucho
const ESCALA = 2;       // imágenes nítidas en pantallas densas y al ampliar
const MARCO = 90;       // lo que Chrome sin ventana se guarda de alto para un marco que no pinta

// Una imagen por sección; del mapa, además, una por preset.
const PRESETS = ['chat', 'caracter', 'audio', 'modal', 'gestual', 'dedos', 'acta', 'agente', 'legal', 'red'];
export const TOMAS = [
  { nombre: '0-entero', consulta: '' },
  { nombre: '1-mapa', consulta: '?solo=mapa' },
  ...PRESETS.map((p) => ({ nombre: `1-mapa-${p}`, consulta: `?solo=mapa&preset=${p}` })),
  { nombre: '2-perifericos', consulta: '?solo=perifericos' },
  { nombre: '3-conexiones', consulta: '?solo=conexiones' },
  { nombre: '4-voces', consulta: '?solo=voces' },
  { nombre: '5-presets', consulta: '?solo=presets' },
  { nombre: '6-protocolo', consulta: '?solo=protocolo' },
  { nombre: '7-por-pedir', consulta: '?solo=pedir' },
  { nombre: 'a-fabrica', consulta: '?solo=fabrica' },
  { nombre: 'b-donde', consulta: '?solo=donde' },
  { nombre: 'c-guia', consulta: '?solo=guia' },
];

function navegador() {
  const candidatos = [
    process.env.CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return candidatos.find((c) => existsSync(c)) || null;
}

// Chrome sin ventana hace su trabajo y a veces no se cierra solo: se le espera hasta que `listo`
// diga que ya está lo que se le pidió, y entonces se le cierra. Si pasa el plazo, se cierra igual.
function lanza(chrome, args, listo, plazoMs = 20000) {
  return new Promise((ok) => {
    const hijo = spawn(chrome, args, { stdio: ['ignore', 'pipe', 'ignore'] });
    let salida = ''; let acabado = false;
    const acaba = () => { if (acabado) return; acabado = true; clearInterval(reloj); clearTimeout(tope); try { hijo.kill('SIGKILL'); } catch { /* ya no está */ } ok(salida); };
    hijo.stdout.on('data', (c) => { salida += c; });
    hijo.on('exit', acaba);
    const reloj = setInterval(() => { if (listo(salida)) acaba(); }, 150);
    const tope = setTimeout(acaba, plazoMs);
  });
}
// Una imagen está entera cuando existe y su tamaño deja de crecer.
function imagenQuieta(png) {
  let antes = -1;
  return () => { if (!existsSync(png)) return false; const t = statSync(png).size; const quieta = t > 0 && t === antes; antes = t; return quieta; };
}

function firefox() {
  const candidatos = [process.env.FIREFOX, '/Applications/Firefox.app/Contents/MacOS/firefox', '/snap/bin/firefox', '/usr/bin/firefox'].filter(Boolean);
  return candidatos.find((c) => existsSync(c)) || null;
}

// Firefox por WebDriver BiDi: una sesión, una pestaña con la ventana de ANCHO y la densidad de ESCALA, y
// una foto del documento entero por toma. El perfil va donde Firefox pueda leerlo: el de snap no ve /tmp.
async function conFirefox(binario) {
  if (typeof WebSocket === 'undefined') { console.error('Para Firefox hace falta Node 22 o superior (WebSocket).'); process.exit(2); }
  const base = existsSync(join(homedir(), 'snap/firefox/common')) ? join(homedir(), 'snap/firefox/common') : tmpdir();
  const perfil = mkdtempSync(join(base, 'capturar-'));
  const puerto = 9400 + Math.floor(Math.random() * 400);
  const hijo = spawn(binario, ['--headless', '--no-remote', '--profile', perfil, `--remote-debugging-port=${puerto}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let mal = 0;
  try {
    await new Promise((ok, ko) => {
      let err = '';
      hijo.stderr.on('data', (c) => { err += c; if (err.includes('WebDriver BiDi listening')) ok(); });
      hijo.on('exit', () => ko(new Error('Firefox se ha cerrado al arrancar')));
      setTimeout(() => ko(new Error('Firefox no abre WebDriver BiDi')), 30000);
    });
    const ws = new WebSocket(`ws://127.0.0.1:${puerto}/session`);
    await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
    let n = 0; const esperan = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && esperan.has(d.id)) { const [ok, ko] = esperan.get(d.id); esperan.delete(d.id); d.type === 'error' ? ko(new Error(d.message || d.error)) : ok(d.result); } };
    const pide = (method, params) => new Promise((ok, ko) => { n += 1; esperan.set(n, [ok, ko]); ws.send(JSON.stringify({ id: n, method, params })); });
    await pide('session.new', { capabilities: {} });
    const { contexts } = await pide('browsingContext.getTree', {});
    const context = contexts[0].context;
    await pide('browsingContext.setViewport', { context, viewport: { width: ANCHO, height: 800 }, devicePixelRatio: ESCALA });
    for (const t of TOMAS) {
      const png = join(SALIDA, `${t.nombre}.png`);
      try {
        await pide('browsingContext.navigate', { context, url: PAGINA + t.consulta, wait: 'complete' });
        await new Promise((ok) => { setTimeout(ok, 500); });   // el mapa apaga sus cajas con una transición de 0,2 s
        const { data } = await pide('browsingContext.captureScreenshot', { context, origin: 'document' });
        writeFileSync(png, Buffer.from(data, 'base64'));
        console.log(`  sí  img/${t.nombre}.png · ${(statSync(png).size / 1024).toFixed(0)} KB`);
      } catch (e) { mal += 1; console.log(`  NO  ${t.nombre}: ${e.message}`); }
    }
    try { await pide('session.end', {}); } catch { /* se cierra igual */ }
    ws.close();
  } finally {
    try { hijo.kill('SIGKILL'); } catch { /* ya no está */ }
    try { rmSync(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* se queda una carpeta de perfil */ }
  }
  return mal;
}

const esPrincipal = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (esPrincipal) {
  const chrome = navegador();
  const zorro = !chrome && firefox();
  if (!chrome && !zorro) { console.error('No encuentro Chrome, Chromium ni Firefox. Dime dónde está: CHROME=/ruta o FIREFOX=/ruta node docs/puesta-en-marcha/capturar.mjs'); process.exit(2); }
  mkdirSync(SALIDA, { recursive: true });
  if (zorro) {
    const mal = await conFirefox(zorro);
    console.log(`\n${TOMAS.length - mal} imágenes, ${mal} sin salir.`);
    process.exit(mal ? 1 : 0);
  }
  mkdirSync(SALIDA, { recursive: true });
  const perfil = mkdtempSync(join(tmpdir(), 'capturar-'));
  const comunes = ['--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${perfil}`];
  let mal = 0;
  try {
    for (const t of TOMAS) {
      const url = PAGINA + t.consulta;
      const dom = await lanza(chrome, [...comunes, `--window-size=${ANCHO},800`, '--dump-dom', url], (s) => s.includes('</html>'));
      const alto = Number((/data-alto="(\d+)"/.exec(dom) || [])[1]);
      if (!alto) { mal += 1; console.log(`  NO  ${t.nombre}: la página no ha dicho su altura`); continue; }
      const png = join(SALIDA, `${t.nombre}.png`);
      rmSync(png, { force: true });
      await lanza(chrome, [...comunes, `--window-size=${ANCHO},${alto + MARCO}`, `--force-device-scale-factor=${ESCALA}`, `--screenshot=${png}`, url], imagenQuieta(png));
      if (existsSync(png) && statSync(png).size > 0) console.log(`  sí  img/${t.nombre}.png · ${alto} px de alto · ${(statSync(png).size / 1024).toFixed(0)} KB`);
      else { mal += 1; console.log(`  NO  ${t.nombre}: no ha salido la imagen`); }
    }
  } finally {
    // Chrome puede seguir soltando ficheros un instante después de cerrarlo: se insiste, y si no, se deja (es una carpeta temporal).
    try { rmSync(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* la limpia el sistema */ }
  }
  console.log(`\n${TOMAS.length - mal} imágenes, ${mal} sin salir.`);
  process.exit(mal ? 1 : 0);
}
