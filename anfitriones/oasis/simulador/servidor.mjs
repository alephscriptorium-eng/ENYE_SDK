#!/usr/bin/env node
// servidor.mjs — simulador de la parte de Oasis que ve un juego.
//
// Imita, leyéndolo del código de Oasis, lo que un juego necesita de su anfitrión:
//   GET  /games                 catálogo y salón de la fama
//   GET  /games/<id>            página que incrusta el juego en un iframe
//   GET  /game-assets/<id>/…    ficheros del juego, con las cabeceras del perfil activo
//   POST /games/submit-score    guarda una puntuación (en Oasis, un mensaje SSB «gameScore»)
//   GET  /ai  ·  POST /ai       la página de 42 (aquí, 42 simulada)
// Y dos rutas que hoy NO existen en Oasis y que solo abre el perfil «propuesta»:
//   GET  /games/ai/status
//   POST /games/ai              pregunta a 42 desde un juego; responde JSON
// Lo que empieza por /sim y /assets es del simulador, no de Oasis.
//
// Vive entero en anfitriones/oasis/: del kit solo usa lo construido (dist/), los packs y el 42 de
// servidor (ia/cuarentaydos.mjs). El kit no lo usa a él: el juego suelto se sirve con servir.mjs.
//
// Sin dependencias. Node 18 o superior.   Uso:  node anfitriones/oasis/simulador/servidor.mjs [--perfil upstream] [--puerto 3100] [--estado <carpeta>]

import http from 'node:http';
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PERFILES, PERFIL_INICIAL, CABECERAS_PAGINA, RUTA_DE_JUEGO, ID_DE_JUEGO, guardia } from '../perfiles.mjs';
import { validarPuntuacion, salonDeLaFama, mensajeDePuntuacion } from '../juegos.mjs';
import { crear42, MAX_ENTRADA } from '../../../ia/cuarentaydos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const DIR_OASIS = resolve(AQUI, '..');
const RAIZ = resolve(DIR_OASIS, '..', '..');
const DIR_JUEGOS = join(RAIZ, 'dist', 'oasis', 'src', 'games');   // lo que construir.mjs saca para Oasis
const AUTOR = '@simulador00000000000000000000000000000000000=.ed25519';
const CUERPO_MAXIMO = 200000;
const HOSTS_VALIDOS = ['localhost', '127.0.0.1'];

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.wasm': 'application/wasm',
  '.task': 'application/octet-stream', '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

const e = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const leeJson = (ruta) => JSON.parse(readFileSync(ruta, 'utf8'));

export function crearSimulador({ perfil = PERFIL_INICIAL, dirEstado = join(RAIZ, 'estado'), ollama = null, idioma = 'es' } = {}) {
  if (!PERFILES[perfil]) throw new Error(`perfil desconocido: ${perfil}`);
  const registro = leeJson(join(DIR_OASIS, 'registro.json'));
  // El 42 del nodo sabe lo aprobado en los packs de los juegos registrados.
  const intercambios = registro.juegos.flatMap((j) => {
    const f = join(RAIZ, 'packs', j.id, 'intercambios.json');
    return existsSync(f) ? leeJson(f).intercambios : [];
  });
  const cuarentaYDos = crear42({ intercambios, ollama, presentacion: 'Eres 42, el asistente de un nodo de Oasis. Respondes en castellano, con frases cortas.' });

  // Como en Oasis: el catálogo son los juegos registrados que traen su página y su miniatura.
  const juegos = registro.juegos.filter((j) => ID_DE_JUEGO.test(j.id)
    && existsSync(join(DIR_JUEGOS, j.id, 'index.html')) && existsSync(join(DIR_JUEGOS, j.id, 'thumbnail.svg')));
  const puntuables = new Set(juegos.filter((j) => j.puntuable).map((j) => j.id));
  const textoDe = (j) => j.i18n[idioma] || j.i18n.es;

  const ficheroPuntos = join(dirEstado, 'puntuaciones.json');
  const st = {
    perfil,
    mensajes: existsSync(ficheroPuntos) ? leeJson(ficheroPuntos) : [],
    charla: [],
  };
  const guardaPuntos = () => { mkdirSync(dirEstado, { recursive: true }); writeFileSync(ficheroPuntos, JSON.stringify(st.mensajes, null, 2)); };

  // ───────────── páginas del simulador (sin scripts ni estilos en línea: la política de Oasis no los deja)
  const pagina = (titulo, cuerpo) => {
    const p = PERFILES[st.perfil];
    const botones = Object.values(PERFILES).map((x) =>
      `<button type="submit" name="perfil" value="${x.id}" class="perfil-btn${x.id === p.id ? ' activo' : ''}" aria-pressed="${x.id === p.id}">${e(x.nombre)} · ${e(x.base)}</button>`).join('');
    return `<!doctype html>
<html lang="${e(idioma)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)} · simulador de Oasis</title>
<link rel="stylesheet" href="/assets/sim.css">
<link rel="stylesheet" href="/assets/juegos.css">
</head>
<body>
<header class="sim-barra">
  <p class="sim-aviso"><strong>Simulador.</strong> Esto no es Oasis: imita lo que Oasis ofrece a un juego. <a href="/sim">Qué imita</a></p>
  <form method="POST" action="/sim/perfil" class="sim-perfiles">
    <span>Perfil de Oasis:</span>${botones}
  </form>
  <p class="sim-resumen">${e(p.resumen)}</p>
</header>
<nav class="menu"><a href="/games">Juegos</a><a href="/games?filter=scoring">Salón de la fama</a><a href="/ai">42</a></nav>
<main>
${cuerpo}
</main>
</body>
</html>
`;
  };

  const filtros = (activo) => `<div class="filter-group">
    <form method="GET" action="/games"><input type="hidden" name="filter" value="all"><button type="submit" class="filter-btn${activo === 'all' ? ' active' : ''}">TODOS</button></form>
    <form method="GET" action="/games"><input type="hidden" name="filter" value="scoring"><button type="submit" class="filter-btn${activo === 'scoring' ? ' active' : ''}">PUNTUACIONES</button></form>
  </div>`;

  const nombreDe = (autor) => (autor === AUTOR ? 'tú (simulador)' : `@${String(autor).slice(1, 9)}…`);
  const fecha = (ts) => (ts ? new Date(ts).toISOString().slice(0, 10) : '—');

  const vistaJuegos = (filtro, q) => {
    const ql = String(q || '').trim().toLowerCase();
    const lista = juegos.filter((j) => !ql || `${textoDe(j).titulo} ${textoDe(j).desc}`.toLowerCase().includes(ql));
    const salon = salonDeLaFama(st.mensajes, puntuables);
    let contenido;
    if (filtro === 'scoring') {
      const conMarcas = lista.filter((j) => salon[j.id] && salon[j.id].length);
      contenido = conMarcas.length ? conMarcas.map((j) => `<div class="game-scoring-section">
        <div class="game-scoring-header"><img src="/game-assets/${j.id}/thumbnail.svg" alt="${e(textoDe(j).titulo)}" class="game-scoring-thumb" loading="lazy">
          <div class="game-scoring-info"><h3 class="game-card-title">${e(textoDe(j).titulo)}</h3><p class="game-card-desc">${e(textoDe(j).desc)}</p></div></div>
        <table class="hall-of-fame-table"><tr><th>#</th><th>Jugadora</th><th>Puntuación</th><th>Fecha</th></tr>
        ${salon[j.id].map((m, i) => `<tr><td>${i + 1}</td><td>${e(nombreDe(m.author))}</td><td${i === 0 ? ' class="score-first"' : ''}>${m.score}</td><td>${fecha(m.ts)}</td></tr>`).join('')}
        </table></div>`).join('') : '<div class="no-content-box"><p class="no-content">Todavía no hay puntuaciones.</p></div>';
    } else {
      contenido = `<div class="games-single-col">${lista.map((j) => {
        const mejor = salon[j.id] && salon[j.id][0];
        return `<div class="game-row">
        <div class="game-row-media"><img src="/game-assets/${j.id}/thumbnail.svg" alt="${e(textoDe(j).titulo)}" loading="lazy"></div>
        <div class="game-row-body"><h2 class="game-card-title">${e(textoDe(j).titulo)}</h2><p class="game-card-desc">${e(textoDe(j).desc)}</p>
          ${mejor ? `<p class="game-top-score">${e(nombreDe(mejor.author))} - Récord: ${mejor.score}</p>` : ''}</div>
        <div class="game-row-actions"><a href="/games/${j.id}" class="filter-btn">¡JUGAR!</a></div>
      </div>`; }).join('')}</div>`;
    }
    return pagina('Juegos', `<section><div class="tags-header"><h2>Juegos</h2><p>${filtro === 'scoring' ? 'Salón de la fama' : 'Descubre y juega algunos juegos.'}</p></div>${filtros(filtro)}</section>
<section>${contenido}</section>`);
  };

  const vistaJuego = (id) => {
    const j = juegos.find((x) => x.id === id);
    if (!j) return pagina('Juegos', '<section><p>No encontrado.</p></section>');
    return pagina(textoDe(j).titulo, `<section><div class="tags-header"><h2>Juegos</h2><p>Descubre y juega algunos juegos.</p></div>${filtros('')}</section>
<section class="game-shell-section">
  <iframe src="/game-assets/${j.id}/index.html" class="game-iframe game-iframe-${j.id}" scrolling="no" allowfullscreen title="${e(textoDe(j).titulo)}"></iframe>
</section>`);
  };

  const ROTULO_FUENTE = {
    trained: 'respuesta aprobada, igual que la pregunta', closest: 'respuesta aprobada más parecida',
    model: 'redactada por un modelo local con las respuestas aprobadas', none: 'sin respuesta aprobada',
  };
  const vista42 = () => pagina('42', `<section><div class="tags-header"><h2>42 (simulada)</h2>
  <p>En Oasis, 42 responde con lo que los habitantes han aprobado para entrenarla. Aquí responde con los intercambios de los packs (packs/&lt;id&gt;/intercambios.json). Modelo: ${e(cuarentaYDos.estado().model)}.</p></div>
  <form method="POST" action="/ai" class="ia-form">
    <label for="input">Tu pregunta</label>
    <textarea id="input" name="input" maxlength="${MAX_ENTRADA}" rows="3" required></textarea>
    <button type="submit" class="filter-btn">Enviar</button>
  </form></section>
<section>${st.charla.length ? st.charla.map((c) => `<article class="ia-turno">
    <p class="ia-pregunta">${e(c.pregunta)}</p>
    <p class="ia-respuesta">${e(c.answer)}</p>
    <p class="ia-fuente">${e(ROTULO_FUENTE[c.source] || c.source)}${c.matched ? ` · «${e(c.matched)}»` : ''}</p>
  </article>`).join('') : '<p class="no-content">Todavía no has preguntado nada.</p>'}</section>`);

  const vistaSim = () => {
    const filas = Object.values(PERFILES).map((x) => `<tr${x.id === st.perfil ? ' class="activo"' : ''}>
      <th scope="row">${e(x.nombre)}<br><small>${e(x.base)}</small></th>
      <td>${x.cspJuego ? `<code>${e(x.cspJuego)}</code>` : 'ninguna'}</td>
      <td>${x.guardia === 'referer' ? 'Referer de un host del nodo' : 'Origin (o Referer) con el mismo host que el nodo'}</td>
      <td>${x.rutaIA ? 'sí: POST /games/ai' : 'no'}</td></tr>`).join('');
    const cambios = PERFILES.propuesta.cambios.map((c) => `<li><code>${e(c.directiva)}</code>: de <code>${e(c.antes)}</code> a <code>${e(c.despues)}</code>, para ${e(c.para)}.</li>`).join('');
    return pagina('Qué imita', `<section><div class="tags-header"><h2>Qué imita este simulador</h2>
<p>Las rutas de juegos de Oasis, sus cabeceras de seguridad y su control de peticiones. Leído en el fork o_sdk (Oasis 1.2.3) y en upstream 1.4.3.</p></div>
<table class="sim-tabla"><tr><th>Perfil</th><th>Política de los ficheros del juego</th><th>Qué exige a un POST</th><th>IA para juegos</th></tr>${filas}</table>
<h3>Lo que cambia la propuesta respecto a upstream</h3><ul>${cambios}<li>Una ruta nueva: <code>POST /games/ai</code>, que pregunta a 42 y responde JSON.</li></ul>
<h3>Lo que no imita</h3><ul><li>La red SSB: aquí las puntuaciones van a un fichero y hay una sola jugadora.</li><li>El modelo 42: las respuestas salen de un guion, o de Ollama si lo configuras.</li><li>El resto de módulos, los temas y los idiomas de Oasis.</li></ul></section>`);
  };

  // ───────────── utilidades HTTP
  const envia = (res, estado, cabeceras, cuerpo) => { res.writeHead(estado, cabeceras); res.end(cuerpo); };
  const html = (res, estado, cuerpo, extra = {}) => envia(res, estado, { 'Content-Type': 'text/html; charset=utf-8', ...extra }, cuerpo);
  const json = (res, estado, obj, extra = {}) => envia(res, estado, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }, JSON.stringify(obj));
  const redirige = (res, a, extra = {}) => envia(res, 302, { Location: a, ...extra }, '');

  const leeCuerpo = (req) => new Promise((ok, mal) => {
    let crudo = '';
    req.setEncoding('utf8');
    req.on('data', (c) => { crudo += c; if (crudo.length > CUERPO_MAXIMO) { mal(new Error('body_too_large')); req.destroy(); } });
    req.on('end', () => {
      const tipo = String(req.headers['content-type'] || '').toLowerCase();
      try {
        if (tipo.includes('application/json')) return ok(crudo ? JSON.parse(crudo) : {});
        return ok(Object.fromEntries(new URLSearchParams(crudo)));
      } catch (err) { mal(err); }
    });
    req.on('error', mal);
  });

  const sirveFichero = (req, res, raiz, relativo, cabeceras) => {
    const destino = resolve(raiz, `.${sep}${relativo}`);
    if (destino !== raiz && !destino.startsWith(raiz + sep)) return false;
    let info;
    try { info = statSync(destino); } catch { return false; }
    if (!info.isFile()) return false;
    const tipo = TIPOS[extname(destino).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': info.size, ...cabeceras });
    res.end(req.method === 'HEAD' ? undefined : readFileSync(destino));
    return true;
  };

  // ───────────── el servidor
  async function manejar(req, res) {
    let url; let ruta;
    try { url = new URL(req.url, 'http://simulador'); ruta = decodeURIComponent(url.pathname); } catch { return envia(res, 400, {}, 'Bad Request'); }
    const perfil = PERFILES[st.perfil];
    const lectura = req.method === 'GET' || req.method === 'HEAD';

    // Estáticos: en Oasis van montados antes del control de peticiones.
    if (lectura && ruta === '/assets/juegos.css') {
      const css = juegos.filter((j) => j.altoIframe).map((j) => `.game-iframe-${j.id}{height:${j.altoIframe}}`).join('\n');
      return envia(res, 200, { 'Content-Type': TIPOS['.css'] }, `${css}\n`);
    }
    if (lectura && ruta === '/assets/sim.css') {
      if (sirveFichero(req, res, AQUI, 'sim.css', {})) return undefined;
    }
    if (lectura && ruta.startsWith('/game-assets/')) {
      const cab = perfil.cspJuego ? { 'Content-Security-Policy': perfil.cspJuego, ...perfil.cabecerasJuego } : {};
      if (sirveFichero(req, res, DIR_JUEGOS, ruta.slice('/game-assets/'.length), cab)) return undefined;
    }

    // Cabeceras de toda página de Oasis.
    const cab = { 'Content-Security-Policy': perfil.cspPagina(req.method === 'GET' && RUTA_DE_JUEGO.test(ruta)), ...CABECERAS_PAGINA };

    // Control de peticiones: dirigida a este nodo y, si no es GET, nacida en una de sus páginas.
    const host = String(req.headers.host || '');
    const rechazo = guardia(perfil, {
      method: req.method, host, hostname: host.replace(/:\d+$/, ''),
      origin: req.headers.origin, referer: req.headers.referer,
    }, HOSTS_VALIDOS);
    if (rechazo) return envia(res, 400, { 'Content-Type': 'text/plain; charset=utf-8', ...cab }, rechazo);

    if (lectura && ruta === '/') return redirige(res, '/games', cab);
    if (lectura && ruta === '/games') return html(res, 200, vistaJuegos(url.searchParams.get('filter') === 'scoring' ? 'scoring' : 'all', url.searchParams.get('q') || ''), cab);
    if (lectura && ruta === '/ai') return html(res, 200, vista42(), cab);
    if (lectura && ruta === '/sim') return html(res, 200, vistaSim(), cab);

    if (req.method === 'POST' && ruta === '/games/submit-score') {
      let cuerpo;
      try { cuerpo = await leeCuerpo(req); } catch { return html(res, 400, pagina('Error', '<section><p>No se ha podido completar la acción.</p></section>'), cab); }
      let puntos;
      try { puntos = validarPuntuacion(puntuables, cuerpo.game, cuerpo.score); } catch {
        return html(res, 400, pagina('Error', '<section><p>No se ha podido completar la acción.</p></section>'), cab);
      }
      st.mensajes.push(mensajeDePuntuacion({ author: AUTOR, game: cuerpo.game, score: puntos }));
      guardaPuntos();
      return redirige(res, '/games?filter=scoring', cab);
    }

    if (req.method === 'POST' && ruta === '/ai') {
      let cuerpo;
      try { cuerpo = await leeCuerpo(req); } catch { return envia(res, 400, cab, ''); }
      const pregunta = String(cuerpo.input || '').trim().slice(0, MAX_ENTRADA);
      if (!pregunta) return html(res, 400, pagina('Error', '<section><p>No has escrito ninguna pregunta.</p></section>'), cab);
      const r = await cuarentaYDos.preguntar(pregunta);
      st.charla.unshift({ pregunta, ...r });
      st.charla = st.charla.slice(0, 20);
      return redirige(res, '/ai', cab);
    }

    if (req.method === 'POST' && ruta === '/sim/perfil') {
      let cuerpo;
      try { cuerpo = await leeCuerpo(req); } catch { return envia(res, 400, cab, ''); }
      if (!PERFILES[cuerpo.perfil]) return envia(res, 400, { 'Content-Type': 'text/plain; charset=utf-8', ...cab }, 'perfil desconocido');
      st.perfil = cuerpo.perfil;
      let vuelta = '/games';
      try { const u = new URL(req.headers.referer); if (u.host === host) vuelta = u.pathname + u.search; } catch { /* sin referer: al catálogo */ }
      return redirige(res, vuelta, cab);
    }

    // Lo que hoy no existe en Oasis: IA para juegos. Solo con el perfil «propuesta».
    if (perfil.rutaIA && lectura && ruta === '/games/ai/status') return json(res, 200, cuarentaYDos.estado(), cab);
    if (perfil.rutaIA && req.method === 'POST' && ruta === '/games/ai') {
      let cuerpo;
      try { cuerpo = await leeCuerpo(req); } catch { return json(res, 400, { error: 'bad_request' }, cab); }
      const pregunta = String((cuerpo && cuerpo.input) || '').trim();
      if (!pregunta) return json(res, 400, { error: 'empty_input' }, cab);
      try {
        return json(res, 200, { ...(await cuarentaYDos.preguntar(pregunta)), simulada: true }, cab);
      } catch (err) {
        return json(res, 500, { error: String((err && err.message) || err) }, cab);
      }
    }

    // La página de un juego va la última, como en Oasis: /games/<lo que sea>.
    const m = lectura && ruta.match(/^\/games\/([^/]+)\/?$/);
    if (m) return html(res, 200, vistaJuego(m[1]), cab);

    return html(res, 404, pagina('No encontrado', '<section><p>No encontrado.</p></section>'), cab);
  }

  const servidor = http.createServer((req, res) => {
    manejar(req, res).catch((err) => { try { envia(res, 500, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Internal server error'); } catch { /* ya respondido */ } console.error(err); });
  });

  return { servidor, estado: st, juegos, puntuables, perfiles: PERFILES };
}

// ───────────── arranque desde la terminal
const esPrincipal = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  const arg = (nombre, porDefecto) => { const i = process.argv.indexOf(`--${nombre}`); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : porDefecto; };
  const puerto = Number(arg('puerto', process.env.SIM_PUERTO || 3100));
  const perfil = arg('perfil', process.env.SIM_PERFIL || PERFIL_INICIAL);
  if (!PERFILES[perfil]) { console.error(`Perfil desconocido: ${perfil}. Valen: ${Object.keys(PERFILES).join(', ')}.`); process.exit(2); }
  const ollama = process.env.OLLAMA_MODEL ? { modelo: process.env.OLLAMA_MODEL, url: process.env.OLLAMA_URL || 'http://127.0.0.1:11434' } : null;
  // Las puntuaciones se guardan en estado/, salvo que se diga otro sitio (las pruebas usan uno de usar y tirar).
  const dirEstado = arg('estado', process.env.SIM_ESTADO || '');
  const sim = crearSimulador({ perfil, ollama, ...(dirEstado ? { dirEstado: resolve(dirEstado) } : {}) });
  sim.servidor.listen(puerto, '127.0.0.1', () => {
    console.log(`Simulador de Oasis para juegos · http://localhost:${puerto}/games`);
    console.log(`Perfil: ${perfil} (${PERFILES[perfil].base}). Se cambia en la propia página.`);
    console.log(`Juegos: ${sim.juegos.map((j) => j.id).join(', ') || 'ninguno (ejecuta antes: node construir.mjs)'}`);
    console.log(`42 simulada: ${ollama ? `Ollama, modelo ${ollama.modelo}` : 'guion (packs/<id>/intercambios.json)'}`);
  });
}
