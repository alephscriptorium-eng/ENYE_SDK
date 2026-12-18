#!/usr/bin/env node
// ficha-comun.mjs — revisa la forma de un app.json con revisarApp del común (@aleph/scriptorium-shared-sdk), desde su
// copia fijada en node_modules/ de este repo (la versión exacta de package.json y package-lock.json; se pone con «npm ci»).
// Nada se baja al ejecutar. La forma la decide el común; el disco (scripts de package.json, ficheros, variables de
// «carpeta») lo sigue mirando el lanzador en app_leer.
//   node lanzador/ficha-comun.mjs <carpeta>   →  «pasa» · «aviso|<fallo>; <fallo>» · «sin-comun|<motivo>»
// Sale siempre con 0: lo que devuelve es un aviso, no un rechazo.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const FIJADA = '0.1.0-beta.5';
const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMUN = process.env.ENYE_COMUN || join(REPO, 'node_modules', '@aleph', 'scriptorium-shared-sdk');
const llano = (s) => String(s).replace(/[|\n]/g, ' ');

/** { estado: 'pasa' } · { estado: 'aviso', fallos } · { estado: 'sin-comun', motivo } */
export async function revisarConComun(ficha) {
  let version;
  try { version = JSON.parse(readFileSync(join(COMUN, 'package.json'), 'utf8')).version; }
  catch { return { estado: 'sin-comun', motivo: 'falta su copia fijada (npm ci en el repo de ñ)' }; }
  if (version !== FIJADA) return { estado: 'sin-comun', motivo: `la copia es la ${version} y se espera la ${FIJADA}` };
  const { revisarApp } = await import(pathToFileURL(join(COMUN, 'dist', 'app.js')).href);
  const fallos = revisarApp(ficha);
  return fallos.length ? { estado: 'aviso', fallos } : { estado: 'pasa' };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const f = join(process.argv[2] || '.', 'app.json');
  let ficha;
  try { ficha = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; } catch { ficha = undefined; }
  if (ficha === null) console.log('sin-comun|no hay app.json');
  else if (ficha === undefined) console.log('aviso|app.json no se lee');
  else {
    const r = await revisarConComun(ficha);
    console.log(r.estado === 'pasa' ? 'pasa' : r.estado === 'aviso' ? 'aviso|' + r.fallos.map(llano).join('; ') : 'sin-comun|' + llano(r.motivo));
  }
}
