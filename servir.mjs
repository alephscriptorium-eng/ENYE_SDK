#!/usr/bin/env node
// servir.mjs — el juego como una web cualquiera: sirve dist/ tal cual, en esta máquina.
//
//   GET /                    lista de lo construido
//   GET /<id>.html           la página de un pack, sin marco ni política añadida
//   GET /terceros/…          lo que una entrada pide al encenderse (el motor de manos y su modelo);
//                            acompaña a la página sin copiarse a dist/: 15 MB no se duplican
//   GET /42/estado           { modelo }: qué modelo local hay detrás, o null
//   POST /42                 { pack, input } → la respuesta de 42 con ese modelo. Solo si hay modelo
//
// No imita a nadie ni añade cabeceras de seguridad: es el anfitrión «web servida», el mismo caso
// que una página estática en cualquier alojamiento. Del disco solo lee, y solo escucha en 127.0.0.1.
//
// 42 con un modelo local: con OLLAMA_MODEL definido, lo que el guion no responde tal cual pasa por
// Ollama con los intercambios aprobados del pack como contexto (ia/cuarentaydos.mjs). La página lo
// descubre sola y enseña un botón más (ia/local.mjs). La dirección de Ollama y el modelo se quedan
// aquí, en el entorno de quien arranca. Sin OLLAMA_MODEL no hay /42: el guion ya va en la página.
//
// Sin dependencias. Node 18 o superior.
// Uso:  node servir.mjs [--puerto 3000]
//       OLLAMA_MODEL=qwen2.5:3b [OLLAMA_URL=http://127.0.0.1:11434] node servir.mjs

import http from 'node:http';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crear42, MAX_ENTRADA } from './ia/cuarentaydos.mjs';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const DIR_DIST = join(RAIZ, 'dist');
const DIR_TERCEROS = join(RAIZ, 'terceros');
const DIR_PACKS = join(RAIZ, 'packs');
const CUERPO_MAXIMO = 20000;
const ID_DE_PACK = /^[a-z0-9][a-z0-9_-]*$/;

export const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.wasm': 'application/wasm',
  '.task': 'application/octet-stream', '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

const escapa = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function crearServidor({ dirDist = DIR_DIST, dirTerceros = DIR_TERCEROS, dirPacks = DIR_PACKS, ollama = null } = {}) {
  const modelo = ollama && ollama.modelo ? `ollama:${ollama.modelo}` : null;
  // Un 42 por pack, con sus intercambios aprobados. Se arma la primera vez que alguien pregunta.
  const cuarentaYDos = new Map();
  const el42De = (pack) => {
    if (!ID_DE_PACK.test(String(pack || ''))) return null;
    if (!cuarentaYDos.has(pack)) {
      const f = join(dirPacks, pack, 'intercambios.json');
      if (!existsSync(f)) return null;
      // El pack puede traer su `presentacion`: la primera línea que lee el modelo local. En un juego
      // que ayuda a elegir, dice que 42 no decide por nadie.
      const { intercambios, presentacion } = JSON.parse(readFileSync(f, 'utf8'));
      cuarentaYDos.set(pack, crear42({ intercambios, ollama, ...(presentacion ? { presentacion } : {}) }));
    }
    return cuarentaYDos.get(pack);
  };
  const json = (res, estado, obj) => { res.writeHead(estado, { 'Content-Type': TIPOS['.json'], 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const leeJson = (req) => new Promise((ok, mal) => {
    let crudo = ''; let grande = false;
    req.setEncoding('utf8');
    // Lo que se pasa de tamaño se deja llegar sin guardarlo: cortar la conexión dejaría a la página sin respuesta.
    req.on('data', (c) => { if (grande) return; crudo += c; if (crudo.length > CUERPO_MAXIMO) { grande = true; crudo = ''; } });
    req.on('end', () => { if (grande) return mal(new Error('body_too_large')); try { ok(JSON.parse(crudo)); } catch (err) { mal(err); } });
    req.on('error', mal);
  });
  // Preguntar gasta el modelo de quien arranca: solo vale una petición JSON nacida en una página de este servidor.
  async function pregunta(req, res) {
    if (!modelo) return json(res, 404, { error: 'sin_modelo' });
    const host = String(req.headers.host || '');
    let origen = null;
    try { origen = new URL(req.headers.origin).host; } catch { /* sin Origin, o uno que no es una dirección */ }
    if (origen !== host) return json(res, 403, { error: 'origen' });
    if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) return json(res, 415, { error: 'tipo' });
    let cuerpo;
    try { cuerpo = await leeJson(req); } catch (err) { return err.message === 'body_too_large' ? json(res, 413, { error: 'demasiado_grande' }) : json(res, 400, { error: 'bad_request' }); }
    const texto = String((cuerpo && cuerpo.input) || '').trim().slice(0, MAX_ENTRADA);
    if (!texto) return json(res, 400, { error: 'empty_input' });
    const ia = el42De(cuerpo.pack);
    if (!ia) return json(res, 404, { error: 'pack' });
    return json(res, 200, await ia.preguntar(texto));
  }
  const paginas = () => (existsSync(dirDist) ? readdirSync(dirDist).filter((f) => f.endsWith('.html')).sort() : []);

  // Nunca sale de su carpeta: «..» y sus disfraces dan 404.
  const sirveFichero = (req, res, raiz, relativo, cabeceras) => {
    const destino = resolve(raiz, `.${sep}${relativo}`);
    if (!destino.startsWith(raiz + sep)) return false;
    let info;
    try { info = statSync(destino); } catch { return false; }
    if (!info.isFile()) return false;
    res.writeHead(200, { 'Content-Type': TIPOS[extname(destino).toLowerCase()] || 'application/octet-stream', 'Content-Length': info.size, ...cabeceras });
    res.end(req.method === 'HEAD' ? undefined : readFileSync(destino));
    return true;
  };
  const texto = (res, estado, cuerpo) => { res.writeHead(estado, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(cuerpo); };

  const servidor = http.createServer((req, res) => {
    let ruta;
    try { ruta = decodeURIComponent(new URL(req.url, 'http://servir').pathname); } catch { return texto(res, 400, 'Bad Request'); }
    if (req.method === 'POST' && ruta === '/42') {
      return pregunta(req, res).catch((err) => { try { json(res, 500, { error: 'interno' }); } catch { /* ya respondido */ } console.error(err); });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return texto(res, 405, 'Method Not Allowed');
    if (ruta === '/42/estado') return json(res, 200, { modelo });

    if (ruta === '/') {
      const lista = paginas().map((f) => `<li><a href="/${escapa(f)}">${escapa(f)}</a></li>`).join('');
      res.writeHead(200, { 'Content-Type': TIPOS['.html'] });
      return res.end(`<!doctype html><html lang="es"><meta charset="utf-8"><title>dist/</title><h1>dist/</h1>${lista ? `<ul>${lista}</ul>` : '<p>Nada construido. Ejecuta antes: node construir.mjs</p>'}</html>\n`);
    }
    if (ruta.startsWith('/terceros/')) {
      if (sirveFichero(req, res, dirTerceros, ruta.slice('/terceros/'.length), { 'Cache-Control': 'no-cache' })) return undefined;
      return texto(res, 404, 'Not Found');
    }
    if (sirveFichero(req, res, dirDist, ruta.slice(1), {})) return undefined;
    return texto(res, 404, 'Not Found');
  });

  return { servidor, paginas, modelo };
}

// ───────────── arranque desde la terminal
const esPrincipal = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  const i = process.argv.indexOf('--puerto');
  const puerto = Number((i > 0 && process.argv[i + 1]) || process.env.PUERTO || 3000);
  const ollama = process.env.OLLAMA_MODEL ? { modelo: process.env.OLLAMA_MODEL, url: process.env.OLLAMA_URL || 'http://127.0.0.1:11434' } : null;
  const { servidor, paginas, modelo } = crearServidor({ ollama });
  servidor.listen(puerto, '127.0.0.1', () => {
    const lista = paginas();
    console.log(`ñ servido · http://localhost:${puerto}/`);
    console.log(lista.length ? lista.map((f) => `  http://localhost:${puerto}/${f}`).join('\n') : '  nada construido (ejecuta antes: node construir.mjs)');
    console.log(`42: el guion de la página${modelo ? ` y, en un botón más, ${modelo}` : '. Para sumar un modelo local: OLLAMA_MODEL=<modelo> node servir.mjs'}`);
  });
}
