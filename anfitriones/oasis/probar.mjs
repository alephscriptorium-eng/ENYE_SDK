#!/usr/bin/env node
// probar.mjs — las pruebas de Oasis como anfitrión: que el simulador sigue comportándose como Oasis
// y que lo construido para él cabe dentro. Las corre `node probar.mjs` desde la raíz, detrás de las
// del kit; también solas:   node anfitriones/oasis/probar.mjs      (antes: node construir.mjs)
//
// Los casos de puntuación y de salón de la fama repiten, uno a uno, los de
// test/mods/games/games.test.js de upstream 1.4.3. Si upstream cambia sus reglas, fallarán aquí.

import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cuenta, igual, cierto, lanza, prueba, pide, escucha, cierra } from '../../pruebas/arnes.mjs';
import { revisar } from '../../nucleo/contenido.mjs';
import { crearSimulador } from './simulador/servidor.mjs';
import { PERFILES, guardia, ID_DE_JUEGO } from './perfiles.mjs';
import { validarPuntuacion, salonDeLaFama } from './juegos.mjs';
import oasis from './destino.mjs';
import { montar } from '../../construir.mjs';
import { abrirPagina } from '../../pruebas/dom-de-mentira.mjs';
import { MINI_T } from '../../pruebas/mini-tramos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..', '..');
const msg = (author, game, score, ts = 1) => ({ key: `%${author}${ts}`, value: { author, timestamp: ts, content: { type: 'gameScore', game, score } } });
const JUEGOS = new Set(['tetris', 'arkanoid', 'pingpong', 'asteroids', 'labyrinth', 'cocoman']);

export default async function probarOasis() {
  console.log('Reglas de puntuación (las de games_model.js)');
  await prueba('una puntuación válida se acepta y los decimales se redondean', () => {
    igual(validarPuntuacion(JUEGOS, 'tetris', 1200), 1200);
    igual(validarPuntuacion(JUEGOS, 'pingpong', 10.6), 11);
    igual(validarPuntuacion(JUEGOS, 'tetris', '0'), 0);
  });
  await prueba('un juego desconocido o una puntuación imposible se rechazan', () => {
    lanza(() => validarPuntuacion(JUEGOS, 'chess', 10), /invalid game/);
    lanza(() => validarPuntuacion(JUEGOS, 'tetris', -5), /invalid score/);
    lanza(() => validarPuntuacion(JUEGOS, 'tetris', 'lots'), /invalid score/);
    lanza(() => validarPuntuacion(JUEGOS, 'tetris', 99999999), /invalid score/);
    lanza(() => validarPuntuacion(JUEGOS, 'tetris', undefined), /invalid score/);
  });
  await prueba('solo cuenta la mejor marca de cada jugadora', () => {
    const salon = salonDeLaFama([msg('@A', 'arkanoid', 300), msg('@A', 'arkanoid', 900), msg('@A', 'arkanoid', 500)], JUEGOS);
    igual(salon.arkanoid.length, 1); igual(salon.arkanoid[0].score, 900);
  });
  await prueba('el salón ordena de mayor a menor entre jugadoras', () => {
    const salon = salonDeLaFama([msg('@A', 'asteroids', 400), msg('@B', 'asteroids', 1500)], JUEGOS);
    igual(salon.asteroids[0].author, '@B'); igual(salon.asteroids[1].author, '@A');
  });
  await prueba('cada juego tiene su tablero; vacío no es error; un juego desconocido no tiene', () => {
    const salon = salonDeLaFama([msg('@A', 'labyrinth', 77), msg('@A', 'chess', 5)], JUEGOS);
    igual(salon.labyrinth.length, 1); igual(salon.tetris.length, 0); cierto(salon.chess === undefined);
  });
  await prueba('un tablero guarda como mucho diez jugadoras', () => {
    const mensajes = Array.from({ length: 12 }, (_, i) => msg(`@P${i}`, 'cocoman', 100 + i));
    const salon = salonDeLaFama(mensajes, JUEGOS);
    igual(salon.cocoman.length, 10); igual(salon.cocoman[0].score, 111); igual(salon.cocoman[9].score, 102);
  });

  console.log('Control de peticiones (request_guards.js)');
  const HOSTS = ['localhost', '127.0.0.1'];
  const pet = (extra) => ({ method: 'POST', hostname: 'localhost', host: 'localhost:3000', ...extra });
  await prueba('todas las versiones rechazan una petición dirigida a otro host', () => {
    for (const p of Object.values(PERFILES)) cierto(guardia(p, { method: 'GET', hostname: 'evil.example', host: 'evil.example' }, HOSTS), p.id);
  });
  await prueba('todas rechazan un POST que no dice de dónde viene', () => {
    for (const p of Object.values(PERFILES)) cierto(guardia(p, pet({}), HOSTS), p.id);
  });
  await prueba('se exige el mismo host en Origin; sin Origin vale un Referer del nodo que no venga de /blob/', () => {
    igual(guardia(PERFILES.upstream, pet({ origin: 'http://localhost:3000' }), HOSTS), null);
    cierto(guardia(PERFILES.upstream, pet({ origin: 'http://localhost:9999' }), HOSTS), 'otro puerto debe fallar');
    cierto(guardia(PERFILES.upstream, pet({ origin: 'http://evil.example' }), HOSTS));
    igual(guardia(PERFILES.upstream, pet({ origin: 'null', referer: 'http://localhost:3000/games/tetris' }), HOSTS), null);
    cierto(guardia(PERFILES.upstream, pet({ referer: 'http://localhost:9999/x' }), HOSTS), 'un Referer de otro puerto debe fallar');
    cierto(guardia(PERFILES.upstream, pet({ referer: 'http://localhost:3000/blob/abc' }), HOSTS));
    for (const p of Object.values(PERFILES)) igual(p.guardia, 'origen', p.id);
  });
  await prueba('los perfiles son dos: lo que hay hoy (O_SDK y upstream) y la propuesta', () => {
    igual(Object.keys(PERFILES).join(','), 'upstream,propuesta');
  });

  console.log('Catálogo y contenido');
  const registro = JSON.parse(readFileSync(join(AQUI, 'registro.json'), 'utf8'));
  await prueba('cada juego registrado trae su página y su miniatura, y su id vale para Oasis', () => {
    for (const j of registro.juegos) {
      cierto(ID_DE_JUEGO.test(j.id), `${j.id}: id no válido`);
      cierto(existsSync(join(RAIZ, 'dist', 'oasis', 'src', 'games', j.id, 'index.html')), `${j.id}: falta index.html (node construir.mjs)`);
      cierto(existsSync(join(RAIZ, 'dist', 'oasis', 'src', 'games', j.id, 'thumbnail.svg')), `${j.id}: falta thumbnail.svg`);
    }
  });
  await prueba('el contenido de cada juego pasa su revisión (4 opciones, una correcta)', () => {
    for (const j of registro.juegos) {
      const f = join(RAIZ, 'packs', j.id, 'contenido.json');
      if (!existsSync(f)) continue;
      const fallos = revisar(JSON.parse(readFileSync(f, 'utf8')));
      igual(fallos.length, 0, fallos.join('; '));
    }
  });
  await prueba('la página de cada juego es autónoma: no carga nada de fuera', () => {
    for (const j of registro.juegos) {
      const html = readFileSync(join(RAIZ, 'dist', 'oasis', 'src', 'games', j.id, 'index.html'), 'utf8');
      cierto(!/<script[^>]+src=/i.test(html), 'script externo');
      cierto(!/<link\b/i.test(html), 'hoja de estilos externa');
      cierto(!/<(img|audio|video|source|iframe)\b[^>]+src=["']?https?:/i.test(html), 'recurso externo');
      cierto(!/@import|url\(\s*["']?https?:/i.test(html), 'css externo');
      cierto(html.includes(`name="game" value="${j.id}"`) || !j.puntuable, 'el formulario de puntuación no lleva el id del juego');
      cierto(html.includes('action="/games/submit-score"') || !j.puntuable, 'falta el formulario de puntuación');
    }
  });
  await prueba('el juego está al día con su contenido', () => {
    for (const j of registro.juegos) {
      const f = join(RAIZ, 'packs', j.id, 'contenido.json');
      if (!existsSync(f)) continue;
      const datos = JSON.stringify(oasis.contenido(JSON.parse(readFileSync(f, 'utf8')))).replace(/</g, '\\u003c');
      cierto(readFileSync(join(RAIZ, 'dist', 'oasis', 'src', 'games', j.id, 'index.html'), 'utf8').includes(datos), `${j.id}: ejecuta node construir.mjs`);
    }
  });


  console.log('Lo de Oasis se queda en Oasis');
  await prueba('la salida suelta no lleva nada de Oasis: ni sus rutas, ni su formulario, ni su nombre', () => {
    const suelta = readFileSync(join(RAIZ, 'dist', 'compila.html'), 'utf8');
    for (const resto of ['/games/submit-score', '/game-assets/', '/games/ai', 'scoreSubmit', 'id="volver"']) cierto(!suelta.includes(resto), `lleva «${resto}»`);
    cierto(!/oasis|scuttlebutt|\bssb\b/i.test(suelta), 'nombra a Oasis');
  });
  await prueba('la página de Oasis dice de quién es 42; el pack, fuera de Oasis, no', () => {
    const pack = JSON.parse(readFileSync(join(RAIZ, 'packs', 'compila', 'contenido.json'), 'utf8'));
    cierto(!/oasis/i.test(pack.avisoGuion), 'el pack nombra a Oasis');
    cierto(readFileSync(join(RAIZ, 'dist', 'oasis', 'src', 'games', 'compila', 'index.html'), 'utf8').includes('"avisoGuion":"42 es la IA de Oasis.'), 'falta el aviso de Oasis');
  });

  await prueba('un pack de tramos: el formulario de puntuación sale en el gran final, con los puntos de toda la partida, y no antes', () => {
    // Fuera de /game-assets/ la página no está alojada: el formulario se pinta, oculto, igual que dentro.
    const p = abrirPagina(montar({ contenido: MINI_T }, 'oasis').html, { azar: () => 0.999, ids: ['volver', 'scoreSubmit', 'scoreInput'] });
    const caja = p.documento.getElementById('scoreSubmit'); const m = p.ventana.juego.motor;
    for (const k of ['Enter', 'Enter', '3', 'Enter', '1', 'Enter']) { p.tecla(k); cierto(!p.pantalla.contains(caja), `en «${m.E.vista}» no hay formulario`); }
    igual(m.E.vista, 'cierre', 'el recuento del juego no es el final');
    for (const k of ['Enter', 'Enter', 'Enter', '1', '1', 'Enter']) { p.tecla(k); cierto(!p.pantalla.contains(caja), `en «${m.E.vista}» no hay formulario`); }
    igual(m.E.vista, 'fin', 'el fin del recorrido tampoco');
    p.tecla('Enter'); igual(m.E.vista, 'final');
    cierto(p.pantalla.contains(caja), 'en el gran final, el formulario'); igual(p.documento.getElementById('scoreInput').value, '220');
    p.pulsa(p.pantalla.querySelectorAll('.accion').find((b) => b.textContent === 'Volver a jugar'));
    cierto(!p.pantalla.contains(caja) && caja.hidden, 'al volver a jugar se guarda');
  });

  await prueba('un juego que el registro da por no puntuable no pinta el formulario en ningún gran final, ni alojado', () => {
    const sinPuntos = registro.juegos.filter((j) => j.puntuable === false).map((j) => j.id);
    cierto(sinPuntos.includes('laligagate'), 'laligagate debería ser no puntuable');
    for (const j of registro.juegos) igual(oasis.contenido({ id: j.id }).puntuable, j.puntuable === false ? false : undefined, `${j.id}: puntuable`);
    igual(oasis.contenido({ id: 'sin-registro' }).puntuable, undefined, 'un juego fuera del registro se queda como estaba');
    for (const id of sinPuntos) cierto(readFileSync(join(RAIZ, 'dist', 'oasis', 'src', 'games', id, 'index.html'), 'utf8').includes('"puntuable":false'), `${id}: la página no lo sabe (node construir.mjs)`);
    // El mismo mini pack de tramos, con el id de un juego no puntuable y alojado en /game-assets/, donde el formulario se vería.
    const p = abrirPagina(montar({ contenido: { ...MINI_T, id: sinPuntos[0] } }, 'oasis').html,
      { azar: () => 0.999, direccion: `http://localhost:3000/game-assets/${sinPuntos[0]}/index.html`, ids: ['volver', 'scoreSubmit', 'scoreInput'] });
    const caja = p.documento.getElementById('scoreSubmit'); const m = p.ventana.juego.motor;
    for (const k of ['Enter', 'Enter', '3', 'Enter', '1', 'Enter', 'Enter', 'Enter', 'Enter', '1', '1', 'Enter', 'Enter']) p.tecla(k);
    igual(m.E.vista, 'final');
    cierto(!p.pantalla.contains(caja), 'en el gran final no hay formulario');
    cierto(p.pantalla.textContent.includes('En Oasis, este juego no guarda puntuaciones.'), 'el gran final no dice que no se guarda');
    p.pulsa(p.pantalla.querySelectorAll('.accion').find((b) => b.textContent === 'Probar otro camino'));
    for (const k of ['Enter', 'Enter', '2', 'Enter', 'Enter']) p.tecla(k);
    igual(m.E.vista, 'final');
    cierto(!p.pantalla.contains(caja), 'tras probar otro camino, tampoco');
  });

  console.log('Servidor, perfil a perfil');
  const dirEstado = mkdtempSync(join(tmpdir(), 'oasis-sim-'));
  const sim = crearSimulador({ perfil: 'upstream', dirEstado });
  const puerto = await escucha(sim.servidor);
  const origen = { Origin: `http://localhost:${puerto}`, Referer: `http://localhost:${puerto}/games/compila` };
  const form = { ...origen, 'Content-Type': 'application/x-www-form-urlencoded' };
  const ponPerfil = async (id) => { const r = await pide(puerto, { metodo: 'POST', ruta: '/sim/perfil', cabeceras: form, cuerpo: `perfil=${id}` }); igual(r.estado, 302); igual(sim.estado.perfil, id); };
  try {
    await prueba('el catálogo ofrece exactamente los juegos que hay en src/games', async () => {
      const r = await pide(puerto, { ruta: '/games' });
      igual(r.estado, 200);
      const listados = [...r.texto.matchAll(/href="\/games\/([a-z0-9]+)"/g)].map((m) => m[1]).sort();
      igual(listados.join(','), sim.juegos.map((j) => j.id).sort().join(','));
    });
    await prueba('solo la página de un juego puede incrustar un iframe', async () => {
      cierto((await pide(puerto, { ruta: '/games/compila' })).cabeceras['content-security-policy'].includes("frame-src 'self'"));
      cierto((await pide(puerto, { ruta: '/games' })).cabeceras['content-security-policy'].includes("frame-src 'none'"));
    });
    await prueba('O_SDK y upstream: el juego va sellado y las páginas no llevan scripts', async () => {
      const j = await pide(puerto, { ruta: '/game-assets/compila/index.html' });
      const csp = j.cabeceras['content-security-policy'];
      cierto(csp.includes("connect-src 'none'") && csp.includes("form-action 'none'"), csp);
      igual(j.cabeceras['x-frame-options'], 'SAMEORIGIN');
      cierto((await pide(puerto, { ruta: '/games' })).cabeceras['content-security-policy'].includes("script-src 'none'"));
      igual((await pide(puerto, { metodo: 'POST', ruta: '/games/ai', cabeceras: { ...origen, 'Content-Type': 'application/json' }, cuerpo: '{"input":"hola"}' })).estado, 404);
    });
    await prueba('propuesta: dos directivas abiertas al propio nodo y la ruta de IA', async () => {
      await ponPerfil('propuesta');
      const csp = (await pide(puerto, { ruta: '/game-assets/compila/index.html' })).cabeceras['content-security-policy'];
      igual(csp, PERFILES.upstream.cspJuego.replace("connect-src 'none'", "connect-src 'self'").replace("form-action 'none'", "form-action 'self'"));
      const r = await pide(puerto, { metodo: 'POST', ruta: '/games/ai', cabeceras: { ...origen, 'Content-Type': 'application/json' }, cuerpo: JSON.stringify({ game: 'compila', input: '¿Qué es Lean?' }) });
      igual(r.estado, 200); igual(JSON.parse(r.texto).source, 'trained');
      igual((await pide(puerto, { metodo: 'POST', ruta: '/games/ai', cabeceras: { ...origen, 'Content-Type': 'application/json' }, cuerpo: '{"input":"  "}' })).estado, 400);
      igual((await pide(puerto, { metodo: 'POST', ruta: '/games/ai', cabeceras: { 'Content-Type': 'application/json' }, cuerpo: '{"input":"x"}' })).estado, 400, 'sin origen no pasa el control');
    });
    await prueba('enviar una puntuación: se guarda, se redirige al salón y aparece', async () => {
      const r = await pide(puerto, { metodo: 'POST', ruta: '/games/submit-score', cabeceras: form, cuerpo: 'game=compila&score=1380.4' });
      igual(r.estado, 302); igual(r.cabeceras.location, '/games?filter=scoring');
      await pide(puerto, { metodo: 'POST', ruta: '/games/submit-score', cabeceras: form, cuerpo: 'game=compila&score=900' });
      const salon = await pide(puerto, { ruta: '/games?filter=scoring' });
      cierto(salon.texto.includes('>1380<'), 'la mejor marca no aparece'); cierto(!salon.texto.includes('>900<'), 'solo debe verse la mejor');
    });
    await prueba('una puntuación inválida o sin origen se rechaza con 400 y no se guarda', async () => {
      const antes = sim.estado.mensajes.length;
      igual((await pide(puerto, { metodo: 'POST', ruta: '/games/submit-score', cabeceras: form, cuerpo: 'game=chess&score=10' })).estado, 400);
      igual((await pide(puerto, { metodo: 'POST', ruta: '/games/submit-score', cabeceras: form, cuerpo: 'game=compila&score=lots' })).estado, 400);
      igual((await pide(puerto, { metodo: 'POST', ruta: '/games/submit-score', cabeceras: { 'Content-Type': form['Content-Type'] }, cuerpo: 'game=compila&score=10' })).estado, 400);
      igual(sim.estado.mensajes.length, antes);
    });
    await prueba('no se sirve nada de fuera de src/games', async () => {
      igual((await pide(puerto, { ruta: '/game-assets/../../servidor.mjs' })).estado, 404);
      igual((await pide(puerto, { ruta: '/game-assets/%2e%2e/%2e%2e/servidor.mjs' })).estado, 404);
      igual((await pide(puerto, { ruta: '/game-assets/compila/' })).estado, 404);
    });
    await prueba('la página de 42 responde con los intercambios aprobados', async () => {
      const r = await pide(puerto, { metodo: 'POST', ruta: '/ai', cabeceras: form, cuerpo: `input=${encodeURIComponent('¿Es ya ley el euro digital?')}` });
      igual(r.estado, 302);
      cierto((await pide(puerto, { ruta: '/ai' })).texto.includes('Es una propuesta de la Comisión'));
    });
  } finally {
    await cierra(sim.servidor);
    rmSync(dirEstado, { recursive: true, force: true });
  }
}

const esPrincipal = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  await probarOasis();
  console.log(`\n${cuenta.bien} pruebas bien, ${cuenta.mal.length} mal.`);
  process.exit(cuenta.mal.length ? 1 : 0);
}
