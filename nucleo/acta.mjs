// acta.mjs — un registro al que solo se añade. Nada se borra y nada se pisa.
//
// Sigue docs/licenciando/acta.md (glosario y operaciones). Es genérico: no nombra ningún producto ni
// sabe a qué se juega. Lo escribe el deslinde, y vale igual para un test o un recorrido.
//
//   registro   { obra, asientos }. La obra es el asunto (en el deslinde, el repositorio); varias
//              partidas sobre la misma obra escriben en el mismo registro. Los asientos van ordenados
//              por fecha y, si empatan, por huella: el orden se calcula, no se guarda.
//   asiento    { obra, partida, clase, fecha, quien, id, contenido, huella } y, si hablan de algo,
//              «sobre» (la pieza de la obra: una carta) o «de» (la huella de otro asiento).
//   clase      una palabra, la que quiera quien escribe: «hecho», «eleccion» y «acuerdo» en el
//              deslinde; «ronda» o «paso» valdrían en las otras dinámicas. Cuatro tienen regla:
//              «apertura» y «cierre» (una por partida; no admiten reemplazo ni lápida: una partida
//              mal cerrada se cierra con otra partida) y «reemplazo» y «lapida», que hablan de otro
//              asiento y solo cuentan si las escribe el mismo papel que escribió aquel.
//   quien      SOLO un papel (jugador, 42, glosa…): una palabra corta. Nunca una identidad ni una
//              clave. La identidad aparece en la firma, al subir a una red, y eso no es cosa de aquí.
//              LÍMITE CONOCIDO: quién puede enmendar se comprueba aquí por papel, y un papel lo
//              puede escribir cualquiera. La comprobación de verdad es la de la firma, en la red, y
//              le toca al anfitrión.
//   fecha      la da quien llama, como la escribe toISOString(): el módulo no mira el reloj.
//   id         el identificador. Si no se da, «<obra>-<partida>-<clase>-<sobre>-<fecha>»: la forma
//              supuesta, «<OBRA>-<TIPO>-<fecha>», más lo justo para que dos copias que escriben
//              cosas distintas en el mismo instante no choquen. Sigue sin confirmar.
//   huella     PROPUESTA: SHA-256 del asiento sin su huella, escrito como JSON con las claves en orden
//              alfabético y sin espacios. Se calcula con WebCrypto para que salga igual en el
//              navegador y en Node sin dependencias: por eso lo que calcula huellas es asíncrono.
//
// Aquí no hay redes, ni firmas, ni subir o bajar: eso es de la carpeta de cada anfitrión.
//
// Lo que viene de fuera (un fichero descargado, la copia de otro) entra SIEMPRE por cargarRegistro,
// que recalcula cada huella y mira papel y fecha. fusionar se fía de lo que le dan: solo junta.
// Una partida con cierre está cerrada: no admite más asientos ni enmiendas con su nombre.
//
// Las operaciones devuelven { registro, asiento, fallo }. Si hay fallo, el registro es el de antes.

export const CLASES_CON_REGLA = ['apertura', 'cierre', 'reemplazo', 'lapida'];
const SIN_ENMIENDA = ['apertura', 'cierre', 'lapida'];
const FORMATO_DE_ACTA = 'acta/1';
const FECHA_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const UN_PAPEL = /^[\p{L}\p{N}]{1,24}$/u;

const canonico = (v) => {
  if (Array.isArray(v)) return `[${v.map(canonico).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonico(v[k])}`).join(',')}}`;
  return JSON.stringify(v) || 'null';
};
async function sha256(texto) {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return `sha256:${[...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
}
export async function huellaDe(asiento) {
  const { huella, ...resto } = asiento;
  return sha256(canonico(resto));
}
// La huella del registro entero: la de la lista de huellas, en su orden. Va en el cierre. Tras una
// fusión que traiga asientos anteriores ya no es la misma: dice qué había a la vista al cerrar.
export const huellaDeRegistro = (registro) => sha256(registro.asientos.map((a) => a.huella).join('\n'));

const enOrden = (asientos) => [...asientos].sort((a, b) => (a.fecha + a.huella < b.fecha + b.huella ? -1 : 1));
const porHuella = (registro) => new Map(registro.asientos.map((a) => [a.huella, a]));
const niega = (registro, fallo) => ({ registro, asiento: null, fallo });

export const nuevoRegistro = (obra) => ({ obra, asientos: [] });

// ¿Cuenta este reemplazo o esta lápida? Solo si aquel del que habla está, admite enmienda, lo
// escribió el mismo papel y, si es a su vez un reemplazo, también cuenta.
const cuenta = (x, h) => {
  const t = h.get(x.de);
  return Boolean(t) && t.quien === x.quien && !SIN_ENMIENDA.includes(t.clase) && (!t.de || cuenta(t, h));
};

// Lo vigente: lo que nadie ha reemplazado ni marcado con una lápida. Un reemplazo o una lápida que
// no cuentan se quedan en el registro, pero ni valen ni quitan valor a nadie.
export function vigentes(registro) {
  const h = porHuella(registro);
  const tocados = new Set(registro.asientos.filter((x) => x.de && cuenta(x, h)).map((x) => x.de));
  return registro.asientos.filter((a) => a.clase !== 'lapida' && !tocados.has(a.huella) && (!a.de || cuenta(a, h)));
}

// De qué habla un asiento: de su identificador, de su partida si la abre o la cierra, y de la pieza
// de la obra que nombre en «sobre». Un reemplazo habla de lo mismo que el primero de su cadena.
function asuntos(a, h) {
  let r = a;
  while (r.clase === 'reemplazo' && h.has(r.de)) r = h.get(r.de);
  const de = [`el identificador ${a.id}`];
  if (r.clase === 'apertura' || r.clase === 'cierre') de.push(`${r.clase} de la partida ${a.partida}`);
  if (a.sobre !== undefined) de.push(`${r.clase} sobre ${a.sobre}`);
  return de;
}

// Conflicto: dos asientos vigentes que hablan de lo mismo sin que uno reemplace al otro. Aparece al
// fusionar dos copias. Se quedan los dos, no gana ninguno, y aquí solo se dice. Tener la misma fecha
// no es chocar.
export function conflictos(registro) {
  const h = porHuella(registro);
  const grupos = new Map();
  vigentes(registro).forEach((a) => asuntos(a, h).forEach((s) => grupos.set(s, [...(grupos.get(s) || []), a.huella])));
  const vistos = new Set();
  return [...grupos].filter(([, hs]) => hs.length > 1 && !vistos.has(hs.join()) && vistos.add(hs.join())).map(([sobre, huellas]) => ({ sobre, huellas }));
}

// Lo que se le pide a todo asiento, lo escriba este módulo o venga en un registro de fuera.
const pega = (a) => (!FECHA_ISO.test(a.fecha) && 'la fecha se da desde fuera y como la escribe toISOString()')
  || (!UN_PAPEL.test(a.quien || '') && '«quien» es solo un papel: ni identidad ni clave')
  || ((typeof a.partida !== 'string' || !a.partida) && 'falta la partida') || null;

async function anota(registro, campos, fecha) {
  const a = { ...campos, obra: registro.obra, fecha };
  const fallo = pega(a) || (registro.asientos.some((x) => x.clase === 'cierre' && x.partida === a.partida) && `la partida ${a.partida} ya está cerrada`);
  if (fallo) return niega(registro, fallo);
  a.huella = await huellaDe(a);
  return { registro: { obra: registro.obra, asientos: enOrden([...registro.asientos, a]) }, asiento: a, fallo: null };
}

// Alta: un asiento nuevo. No entra si su identificador ya existe ni si choca con uno vigente.
export async function alta(registro, { partida, clase, quien, id, sobre, contenido = {} }, fecha) {
  if (!/^[a-z]+$/.test(clase || '') || clase === 'reemplazo' || clase === 'lapida') return niega(registro, `la clase «${clase}» no se da de alta`);
  const a = { partida, clase, quien, id: id || [registro.obra, partida, clase, sobre, fecha].filter(Boolean).join('-'), sobre, contenido };
  if (clase === 'cierre') a.contenido = { ...contenido, registro: await huellaDeRegistro(registro) };
  const h = porHuella(registro);
  const mios = asuntos(a, h);
  let choque = registro.asientos.some((x) => x.id === a.id) && mios[0];
  vigentes(registro).forEach((v) => { choque = choque || asuntos(v, h).find((s) => mios.includes(s)); });
  return choque ? niega(registro, `ya hay un asiento sobre ${choque}: eso sería un reemplazo, no un alta`) : anota(registro, a, fecha);
}

async function enmienda(registro, clase, de, campos, fecha) {
  const t = porHuella(registro).get(de);
  if (!t) return niega(registro, 'no hay ningún asiento con esa huella');
  if (SIN_ENMIENDA.includes(t.clase)) return niega(registro, `un asiento de ${t.clase} no admite reemplazo ni lápida`);
  if (t.quien !== campos.quien) return niega(registro, `solo «${t.quien}», que escribió el asiento, puede enmendarlo`);
  if (!vigentes(registro).includes(t)) return niega(registro, 'ese asiento ya no está vigente');
  return anota(registro, { ...campos, clase, id: t.id, de, sobre: clase === 'reemplazo' ? t.sobre : undefined }, fecha);
}
// Reemplazo: un asiento entero que vale en lugar de otro. El anterior sigue en el registro. Habla de
// la misma pieza que aquel: un reemplazo no cambia de asunto.
export async function reemplazo(registro, huella, { partida, quien, contenido = {} }, fecha) {
  return enmienda(registro, 'reemplazo', huella, { partida, quien, contenido }, fecha);
}
// Lápida: aquel asiento ya no vale, y nada ocupa su lugar. Lo marca; no lo quita.
export async function lapida(registro, huella, { partida, quien, motivo = '' }, fecha) {
  return enmienda(registro, 'lapida', huella, { partida, quien, contenido: { motivo } }, fecha);
}

// Fusión: todos los asientos de las dos copias, cada uno una vez (misma huella, mismo asiento).
// No pierde nada, repetirla no cambia nada y da igual el orden.
export function fusionar(a, b) {
  if (a.obra !== b.obra) return niega(a, `no se fusionan registros de obras distintas («${a.obra}» y «${b.obra}»)`);
  const h = porHuella(a);
  b.asientos.forEach((x) => { if (!h.has(x.huella)) h.set(x.huella, x); });
  return { registro: { obra: a.obra, asientos: enOrden([...h.values()]) }, fallo: null };
}

// El registro como un objeto JSON simple, para guardarlo o descargarlo; y la vuelta, que recalcula
// cada huella. Si alguna no cuadra, dice cuáles y no carga nada.
export const exportarRegistro = (registro) => JSON.parse(JSON.stringify({ formato: FORMATO_DE_ACTA, obra: registro.obra, asientos: registro.asientos }));

export async function cargarRegistro(objeto) {
  const o = objeto || {};
  if (o.formato !== FORMATO_DE_ACTA || typeof o.obra !== 'string' || !Array.isArray(o.asientos)) return { registro: null, fallos: [`no es un registro «${FORMATO_DE_ACTA}»: falta el formato, la obra o los asientos`] };
  const fallos = [];
  for (const [i, a] of o.asientos.entries()) {
    if (a.obra !== o.obra) fallos.push(`asiento ${i + 1} (${a.id}): es de otra obra`);
    if (a.huella !== await huellaDe(a)) fallos.push(`asiento ${i + 1} (${a.id}): la huella no cuadra con el contenido`);
    if (pega(a)) fallos.push(`asiento ${i + 1} (${a.id}): ${pega(a)}`);
  }
  return fallos.length ? { registro: null, fallos } : { registro: fusionar(nuevoRegistro(o.obra), o).registro, fallos };
}
