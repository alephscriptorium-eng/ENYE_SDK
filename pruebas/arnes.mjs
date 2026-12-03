// arnes.mjs — lo mínimo para escribir pruebas sin dependencias. Lo comparten probar.mjs y las
// pruebas que traiga cada anfitrión ajeno (anfitriones/<nombre>/probar.mjs): la cuenta es una sola.

import http from 'node:http';

export const cuenta = { bien: 0, mal: [] };
export const igual = (a, b, msg) => { if (a !== b) throw new Error(`${msg || 'no coincide'}: obtenido ${JSON.stringify(a)}, esperado ${JSON.stringify(b)}`); };
export const cierto = (v, msg) => { if (!v) throw new Error(msg || 'debía ser cierto'); };
export const lanza = (fn, patron) => { try { fn(); } catch (e) { if (patron.test(e.message)) return; throw new Error(`error inesperado: ${e.message}`); } throw new Error('debía fallar y no ha fallado'); };
export async function prueba(nombre, fn) {
  try { await fn(); cuenta.bien += 1; console.log(`  ok  ${nombre}`); } catch (e) { cuenta.mal.push(nombre); console.log(`FALLA ${nombre}\n      ${e.message}`); }
}

export const pide = (puerto, { metodo = 'GET', ruta = '/', cabeceras = {}, cuerpo = null } = {}) => new Promise((ok, ko) => {
  const req = http.request({ host: '127.0.0.1', port: puerto, method: metodo, path: ruta, headers: { Host: `localhost:${puerto}`, ...cabeceras } }, (res) => {
    let texto = ''; res.setEncoding('utf8'); res.on('data', (c) => { texto += c; }); res.on('end', () => ok({ estado: res.statusCode, cabeceras: res.headers, texto }));
  });
  req.on('error', ko);
  if (cuerpo != null) req.write(cuerpo);
  req.end();
});
export const escucha = (servidor) => new Promise((ok) => servidor.listen(0, '127.0.0.1', () => ok(servidor.address().port)));
export const cierra = (servidor) => new Promise((ok) => servidor.close(ok));
