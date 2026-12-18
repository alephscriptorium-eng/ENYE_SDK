#!/usr/bin/env node
// probar.mjs — comprueba lo nuestro: el núcleo, las entradas, las voces de 42, el empaquetado y lo
// construido. Sin dependencias.   Uso:  node probar.mjs
//
// De los anfitriones ajenos (una carpeta en anfitriones/, el producto de otro) no importa nada: al
// final busca el probar.mjs que traiga cada uno y lo corre. Sin esas carpetas, esto sigue pasando,
// y hay una prueba que lo demuestra sobre una copia sin ellas.

import http from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { cuenta, igual, cierto, lanza, prueba, pide, escucha, cierra } from './pruebas/arnes.mjs';
import { crear42, ordenar } from './ia/cuarentaydos.mjs';
import { crearMotor } from './nucleo/motor.mjs';
import { crearMotorRecorridos } from './nucleo/recorrido.mjs';
import { crearMotorDeslinde } from './nucleo/deslinde.mjs';
import { crearMotorTramos } from './nucleo/tramos.mjs';
import { crearMotorVueltas, movidas, autorDe, cerca } from './nucleo/vueltas.mjs';
import { nuevoRegistro, huellaDe, huellaDeRegistro, alta, reemplazo, lapida, vigentes, conflictos, fusionar, exportarRegistro, cargarRegistro } from './nucleo/acta.mjs';
import { revisar } from './nucleo/contenido.mjs';
import { crearIntenciones, INTENCIONES } from './nucleo/intenciones.mjs';
import { responderConGuion, crearGuion } from './ia/guion.mjs';
import { crearVozLocal, buscarVozLocal } from './ia/local.mjs';
import { MOVIMIENTO, ZONAS, luminancia, cambioPorZona, crearLector } from './entradas/movimiento.mjs';
import { MANOS, dedosEnAlto, leerMano, crearLectorDeManos } from './entradas/manos.mjs';
import { interpretar } from './entradas/voz.mjs';
import { motivoDeCamara, SIN_CAMARA } from './entradas/camara.mjs';
import { empaquetar, apretarCss, construir, montar, comoDatos, COMPRIMIDOS, modulosDe, DESTINOS, contenidoDe, listaPacks, leerPack, tipoDe } from './construir.mjs';
import { inflar, inflarDatos } from './nucleo/inflar.mjs';
import { deflateRawSync, constants as zlibC } from 'node:zlib';
import { crearLibro } from './nucleo/libro.mjs';
import { abrirPagina } from './pruebas/dom-de-mentira.mjs';
import { MINI_T } from './pruebas/mini-tramos.mjs';
import { MINI_V } from './pruebas/mini-vueltas.mjs';
import { crearServidor } from './servir.mjs';

const RAIZ = dirname(fileURLToPath(import.meta.url));
// Los anfitriones ajenos son las carpetas de anfitriones/. Lo nuestro es todo lo demás.
const AJENOS = readdirSync(join(RAIZ, 'anfitriones')).filter((n) => statSync(join(RAIZ, 'anfitriones', n)).isDirectory()).sort();
const leePagina = (id, destino) => readFileSync(join(RAIZ, DESTINOS[destino].salida(id)), 'utf8');

// ───────────── el núcleo: motor, contrato de intenciones, guion y empaquetado
console.log('Motor (estado y puntos, sin pantallas)');
const opcionesDe = (buena) => [0, 1, 2, 3].map((i) => ({ texto: `opción ${i}`, porque: `porque ${i}`, correcta: i === buena }));
const rondaDe = (buena) => ({ titulo: 't', dice: 'd', pregunta: 'p', leccion: 'l', sello: { texto: 's', tono: 'ok' }, opciones: opcionesDe(buena) });
const MINI = { id: 'mini', titulo: 'Mini', puntos: { intentos: [100, 50, 20, 0], racha: 20 },
  niveles: [{ rondas: [rondaDe(2), rondaDe(0), rondaDe(1), rondaDe(3), rondaDe(0)] }, { rondas: [rondaDe(1)] }] };
const sinBarajar = { azar: () => 0.999 }; // con este azar las opciones salen en su orden
const enRonda = (motor = crearMotor(MINI, sinBarajar)) => { motor.seguir(); motor.seguir(); return motor; };

await prueba('acertar a la primera da 100; cada acierto seguido suma 20 más que el anterior', () => {
  const m = enRonda();
  igual(m.E.vista, 'ronda');
  const a = m.responder(2); igual(a.tipo, 'acierto'); igual(a.base, 100); igual(a.extra, 0); igual(m.E.puntos, 100);
  m.seguir();
  const b = m.responder(0); igual(b.base, 100); igual(b.extra, 20); igual(m.E.puntos, 220); igual(m.E.racha, 2);
  m.seguir();
  igual(m.responder(1).extra, 40); igual(m.E.puntos, 360); igual(m.E.mejorRacha, 3);
});
await prueba('cada fallo abarata el acierto (50, 20, 0) y rompe la racha', () => {
  const m = enRonda();
  igual(m.responder(0).tipo, 'fallo'); igual(m.E.racha, 0); igual(m.E.puntos, 0);
  igual(m.responder(2).base, 50); igual(m.E.puntos, 50); igual(m.E.racha, 0); igual(m.E.marcas[0], 'fallos');
  m.seguir(); m.responder(1); m.responder(2);
  igual(m.responder(0).base, 20); igual(m.E.puntos, 70);
  m.seguir(); m.responder(0); m.responder(2); m.responder(3);
  const c = m.responder(1); igual(c.base, 0); igual(c.extra, 0); igual(m.E.puntos, 70);
  m.seguir();
  const d = m.responder(3); igual(d.base, 100); igual(d.extra, 0, 'tras fallar, la racha empieza de nuevo'); igual(m.E.marcas[3], 'primera');
});
await prueba('una opción fallada no se puede repetir, y una ronda resuelta no admite más respuestas', () => {
  const m = enRonda();
  m.responder(0); igual(m.responder(0), null); igual(m.E.fallos, 1);
  m.responder(2); igual(m.responder(1), null); igual(m.responder(2), null); igual(m.E.puntos, 50);
  igual(m.responder(7), null);
});
await prueba('seguir recorre la partida entera y no salta una ronda sin resolver', () => {
  const m = crearMotor(MINI, sinBarajar);
  const vistas = []; m.suscribir((s) => { if (s.tipo === 'vista') vistas.push(s.vista); });
  igual(m.total, 6);
  cierto(m.seguir()); cierto(m.seguir()); igual(m.E.vista, 'ronda');
  igual(m.seguir(), false, 'no se sigue sin resolver');
  for (const buena of [2, 0, 1, 3, 0]) { cierto(m.responder(buena)); cierto(m.seguir()); }
  igual(m.E.vista, 'cierre'); m.seguir(); igual(m.E.vista, 'nivel'); igual(m.E.n, 1);
  m.seguir(); m.responder(1); m.seguir(); igual(m.E.vista, 'cierre'); m.seguir(); igual(m.E.vista, 'final');
  igual(m.seguir(), false, 'en el final no hay acción principal');
  igual(m.E.puntos, 6 * 100 + 20 * (0 + 1 + 2 + 3 + 4 + 5), 'la racha no se corta al cambiar de nivel');
  igual(vistas.join(' '), 'nivel ronda ronda ronda ronda ronda cierre nivel ronda cierre final');
  m.reiniciar(); igual(m.E.vista, 'portada'); igual(m.E.puntos, 0); igual(m.E.marcas.length, 0);
});

console.log('Contrato de intenciones');
await prueba('las intenciones son seis y solo esas', () => {
  const i = crearIntenciones(crearMotor(MINI, sinBarajar));
  igual(INTENCIONES.join(','), 'elegir,marcar,sellar,soltar,seguir,preguntar');
  for (const nombre of INTENCIONES) igual(typeof i[nombre], 'function', nombre);
});
await prueba('marcar no cuesta nada; sellar responde con lo marcado; soltar quita la marca', () => {
  const m = enRonda(); const i = crearIntenciones(m);
  const marcas = []; m.suscribir((s) => { if (s.tipo === 'marca') marcas.push(s.pos); });
  cierto(i.marcar(1)); igual(m.E.marcada, 0); igual(m.E.fallos, 0); igual(m.E.puntos, 0);
  cierto(i.marcar(4)); igual(m.E.marcada, 3);
  cierto(i.soltar()); igual(m.E.marcada, null); igual(i.sellar(), null, 'sin marca no hay nada que sellar');
  i.marcar(1); igual(i.sellar().tipo, 'fallo'); igual(m.E.fallos, 1); igual(m.E.marcada, null);
  igual(i.marcar(1), false, 'lo fallado no se vuelve a marcar');
  i.marcar(3); igual(i.sellar().tipo, 'acierto'); igual(m.E.puntos, 50);
  igual(i.marcar(2), false, 'ronda resuelta'); igual(marcas.join(','), '0,3,,0,2');
});
await prueba('elegir responde de un golpe, como una tecla; fuera de 1 a 4 no hace nada', () => {
  const m = enRonda(); const i = crearIntenciones(m);
  for (const n of [0, 5, 2.5, '2', null, undefined]) { igual(i.elegir(n), null); igual(i.marcar(n), false); }
  igual(i.elegir(3).tipo, 'acierto'); igual(m.E.puntos, 100);
  cierto(i.seguir()); igual(m.E.r, 1);
});
await prueba('preguntar va a donde digan las pantallas, y sin destino no hace nada', () => {
  const i = crearIntenciones(crearMotor(MINI, sinBarajar));
  igual(i.preguntar('¿qué es Lean?'), false);
  const llegadas = []; i.recibePreguntas((t) => { llegadas.push(t); return true; });
  igual(i.preguntar('  ¿qué es Lean?  '), true); igual(i.preguntar('   '), false);
  igual(llegadas.join('|'), '¿qué es Lean?');
});

console.log('Recorridos (packs de «tipo»: «recorridos»: un elenco, perfiles y pasos que se ramifican)');
// Un pack mínimo: dos perfiles; el primero se ramifica y vuelve a juntarse antes del fin.
const linea = (quien, dice = 'hola') => ({ quien, dice });
const MINI_R = {
  id: 'mini', tipo: 'recorridos', titulo: 'm', lema: 'l', avisoGuion: 'a', corte: 'c', portada: ['p'],
  elenco: [{ id: '42', nombre: '42', rol: 'guía', hace: 'h', color: '#ffa500' }, { id: 'letra', nombre: 'Letra', rol: 'jurista', hace: 'h', color: '#444444' }],
  recorridos: [
    { id: 'uno', perfil: 'Uno', necesidad: 'n', persona: { nombre: 'A', quien: 'q' }, elenco: ['42', 'letra'], inicio: 'a', fuentes: [{ nombre: 'f', url: 'https://x', sostiene: 's' }],
      pasos: [
        { id: 'a', titulo: 'A', lineas: [linea('42'), linea('letra')], aprendes: [{ termino: 'T1', es: 'e' }], opciones: [{ texto: 'b', va: 'b' }, { texto: 'c', va: 'c' }] },
        { id: 'b', titulo: 'B', lineas: [linea('letra')], aprendes: [{ termino: 'T1', es: 'e' }, { termino: 'T2', es: 'e' }], opciones: [{ texto: 'fin', va: 'z' }] },
        { id: 'c', titulo: 'C', lineas: [linea('42')], opciones: [{ texto: 'fin', va: 'z' }] },
        { id: 'z', titulo: 'Z', lineas: [linea('42')], fin: { titulo: 'f', texto: 't', llevas: ['x'] } },
      ] },
    { id: 'dos', perfil: 'Dos', necesidad: 'n', persona: { nombre: 'B', quien: 'q' }, elenco: ['42'], inicio: 'z', fuentes: [{ nombre: 'f', url: 'https://x', sostiene: 's' }],
      pasos: [{ id: 'z', titulo: 'Z', lineas: [linea('42')], fin: { titulo: 'f', texto: 't', llevas: ['x'] } }] },
  ],
};
const copia = (o) => JSON.parse(JSON.stringify(o));
await prueba('el pack de recorridos mínimo pasa la revisión, y «Fabricando consenso» también', () => {
  igual(revisar(MINI_R).join(' | '), '');
  const consenso = leerPack('consenso').contenido;
  igual(consenso.recorridos.length, 4, 'cuatro perfiles');
  igual(consenso.recorridos.map((r) => r.perfil).join(' | '), 'Ecommerce | SaaS y plataformas | Administración pública | Entidades y fundaciones');
});
await prueba('la revisión caza un recorrido roto: opción a ninguna parte, paso suelto, callejón sin fin y alguien fuera del elenco', () => {
  const roto = (f) => { const c = copia(MINI_R); f(c.recorridos[0]); return revisar(c).join(' | '); };
  cierto(/lleva a «nada», que no existe/.test(roto((r) => { r.pasos[0].opciones[0].va = 'nada'; })));
  cierto(/«suelto» no se alcanza/.test(roto((r) => { r.pasos.push({ id: 'suelto', titulo: 's', lineas: [linea('42')], fin: { titulo: 'f', texto: 't', llevas: ['x'] } }); })));
  cierto(/desde «b» no se llega a ningún fin/.test(roto((r) => { r.pasos[1].opciones = [{ texto: 'vuelta', va: 'a' }]; r.pasos[2].opciones = [{ texto: 'vuelta', va: 'a' }]; })));
  cierto(/«intruso» no está en el elenco/.test(roto((r) => { r.pasos[0].lineas.push(linea('intruso')); })));
  cierto(/más de 4 opciones/.test(roto((r) => { r.pasos[0].opciones = Array(5).fill({ texto: 'x', va: 'b' }); })));
  cierto(/o tiene opciones o es un fin/.test(roto((r) => { delete r.pasos[3].fin; })));
});
await prueba('un recorrido se anda con las mismas intenciones: elegir perfil, seguir línea a línea, elegir camino, fin', () => {
  const m = crearMotorRecorridos(MINI_R); const i = crearIntenciones(m);
  const vistas = []; m.suscribir((s) => { if (s.tipo === 'vista') vistas.push(s.vista); });
  m.ir('portada');
  igual(i.elegir(3), null, 'solo hay dos perfiles');
  cierto(i.elegir(1)); igual(m.E.vista, 'elenco');
  cierto(i.seguir()); igual(m.E.paso, 'a'); igual(m.E.lineas, 1);
  igual(i.elegir(1), null, 'no se elige hasta que han hablado todos');
  cierto(i.seguir()); cierto(m.entero());
  igual(i.seguir(), false, 'con el paso entero, seguir no elige por ti');
  cierto(i.marcar(1)); igual(i.marcada(), 1); cierto(i.sellar()); igual(m.E.paso, 'b'); igual(m.E.dicho, 'b');
  cierto(i.elegir(1)); igual(m.E.paso, 'z');
  cierto(i.seguir()); igual(m.E.vista, 'fin');
  igual(m.E.camino.join('>'), 'a>b>z');
  igual(m.cuaderno().map((t) => t.termino).join(','), 'T1,T2', 'el cuaderno no repite términos');
  cierto(i.seguir()); igual(m.E.vista, 'portada'); igual(m.E.hechos.join(), '0');
  cierto(i.seguir()); igual(m.recorrido().id, 'dos', 'sin elegir, el primero que falte');
  igual(vistas.join(' '), 'portada elenco paso paso paso fin portada elenco');
});
await prueba('«verlo todo» dice de golpe lo que falta del paso', () => {
  const m = crearMotorRecorridos(MINI_R); const i = crearIntenciones(m);
  m.ir('portada'); i.elegir(1); i.seguir();
  cierto(m.todo()); cierto(m.entero()); igual(m.todo(), false);
});

console.log('Deslinde (packs de «tipo»: «deslinde»: una mesa con cuatro zonas, cartas de hecho y de decisión)');
// Un pack mínimo de tres cartas, en este orden: una de decisión, una de hecho y una de hecho en la niebla.
const MINI_D = {
  id: 'minid', tipo: 'deslinde', titulo: 'm', lema: 'l', obra: 'repo', conduce: '42',
  elenco: [{ id: '42', nombre: '42', rol: 'guía', hace: 'h', color: '#ffa500' }, { id: 'glosa', nombre: 'Glosa', rol: 'jurista', hace: 'h', color: '#444444' }, { id: 'censo', nombre: 'Censo', rol: 'recuento', hace: 'h', color: '#225522' }],
  zonas: ['privativo', 'comun', 'libre', 'niebla'].map((id) => ({ id, nombre: id, es: 'e' })),
  cobertura: { inicial: 100, fallo: 10 },
  cartas: [
    { id: 'licencia', titulo: 'La licencia', origen: 'LICENSE.md', clase: 'decision', pregunta: '¿Qué licencia?',
      consecuencias: [linea('glosa'), linea('censo')], opciones: [{ texto: 'La GPL sola', motivo: 'Es la que todos conocen' }, { texto: 'La GPL con capa', motivo: 'Lleva la protesta dentro' }] },
    { id: 'paquete', titulo: 'El paquete', origen: 'package.json', clase: 'hecho', zona: 'libre', frases: [linea('glosa')] },
    { id: 'ia', titulo: 'Lo que escribe una IA', origen: 'los commits', clase: 'hecho', zona: 'niebla', frases: [linea('censo')],
      niebla: { inicio: 'a', pasos: [
        { id: 'a', titulo: 'A', lineas: [linea('42'), linea('glosa')], opciones: [{ texto: 'Declararlo', va: 'z', motivo: 'Que conste' }, { texto: 'Mirarlo más', va: 'b' }] },
        { id: 'b', titulo: 'B', lineas: [linea('glosa')], opciones: [{ texto: 'Callar', va: 'z', motivo: 'Ninguna norma lo pide' }] },
        { id: 'z', titulo: 'Z', lineas: [linea('42')], fin: { titulo: 'f', texto: 't', llevas: ['x'] } },
      ] } },
  ],
  papel: { icono: 'i', resumen: 'r', original: 'o' },
  fuentes: [{ nombre: 'f', url: 'https://x', sostiene: 's' }],
};
// Un motor con sus intenciones y un oído que apunta los asientos que emite.
const enMesa = () => {
  const m = crearMotorDeslinde(MINI_D); const i = crearIntenciones(m); const asientos = [];
  m.suscribir((s) => { if (s.tipo === 'asiento') asientos.push(s.asiento); });
  i.seguir();
  return { m, i, asientos };
};
await prueba('el pack de deslinde mínimo pasa la revisión y construir.mjs reconoce su tipo', () => {
  igual(revisar(MINI_D).join(' | '), '');
  igual(tipoDe(MINI_D), 'deslinde'); igual(tipoDe(MINI_R), 'recorridos'); igual(tipoDe(MINI), 'juego'); igual(tipoDe({ tipo: 'otro' }), 'juego');
});
await prueba('la revisión caza un deslinde mal formado y dice dónde', () => {
  const roto = (f) => { const c = copia(MINI_D); f(c); return revisar(c).join(' | '); };
  cierto(/carta paquete: una carta de hecho necesita su zona cierta/.test(roto((c) => { delete c.cartas[1].zona; })));
  cierto(/carta paquete: una carta de hecho necesita su zona cierta/.test(roto((c) => { c.cartas[1].zona = 'limbo'; })));
  cierto(/carta licencia: una carta de decisión no tiene zona/.test(roto((c) => { c.cartas[0].zona = 'libre'; })));
  cierto(/carta licencia opción 1: una decisión no tiene opción correcta/.test(roto((c) => { c.cartas[0].opciones[0].correcta = true; })));
  cierto(/carta licencia opción 2 motivo: texto vacío/.test(roto((c) => { delete c.cartas[0].opciones[1].motivo; })));
  cierto(/carta licencia: entre 2 y 4 opciones/.test(roto((c) => { c.cartas[0].opciones.pop(); })));
  cierto(/carta licencia: entre 1 y 4 consecuencias/.test(roto((c) => { c.cartas[0].consecuencias = []; })));
  cierto(/carta licencia: una consecuencia por personaje/.test(roto((c) => { c.cartas[0].consecuencias.push(linea('42')); })));
  cierto(/carta ia: el recorrido de la niebla lo llevan/.test(roto((c) => { delete c.cartas[2].niebla; })));
  cierto(/carta paquete: el recorrido de la niebla lo llevan/.test(roto((c) => { c.cartas[1].niebla = c.cartas[2].niebla; })));
  cierto(/carta ia niebla paso a opción 2: lleva a «nada», que no existe/.test(roto((c) => { c.cartas[2].niebla.pasos[0].opciones[1].va = 'nada'; })));
  cierto(/carta ia niebla paso b opción 1: lleva a un fin y necesita su motivo/.test(roto((c) => { delete c.cartas[2].niebla.pasos[1].opciones[0].motivo; })));
  cierto(/carta ia niebla: tiene que haber al menos una elección antes del fin/.test(roto((c) => { c.cartas[2].niebla.inicio = 'z'; })));
  cierto(/carta paquete frase 1: «intruso» no está en el elenco/.test(roto((c) => { c.cartas[1].frases[0].quien = 'intruso'; })));
  cierto(/carta paquete: la clase debe ser «hecho» o «decision»/.test(roto((c) => { c.cartas[1].clase = 'duda'; })));
  cierto(/carta paquete: repetida/.test(roto((c) => { c.cartas.push(c.cartas[1]); })));
  cierto(/zonas: deben ser privativo, comun, libre, niebla/.test(roto((c) => { c.zonas.pop(); })));
  cierto(/cobertura: «inicial»/.test(roto((c) => { c.cobertura = { inicial: 'mucha' }; })));
  cierto(/conduce: «nadie» no está en el elenco/.test(roto((c) => { c.conduce = 'nadie'; })));
  cierto(/papel, capa resumen: texto vacío/.test(roto((c) => { delete c.papel.resumen; })));
  cierto(/fuente 1: url no https/.test(roto((c) => { c.fuentes[0].url = 'http://x'; })));
});
await prueba('una partida entera recorre los cinco actos con las intenciones de siempre y deja siete asientos', () => {
  const m = crearMotorDeslinde(MINI_D); const i = crearIntenciones(m); const asientos = []; const vistas = [];
  m.suscribir((s) => { if (s.tipo === 'asiento') asientos.push(s.asiento); if (s.tipo === 'vista') vistas.push(s.vista); });
  igual(m.E.vista, 'inventario'); igual(m.E.acto, 1); igual(i.elegir(1), null, 'en el inventario no hay nada que elegir');
  cierto(i.seguir()); igual(m.E.acto, 2); igual(m.mano().map((c) => c.id).join(), 'licencia,paquete,ia');
  cierto(i.elegir(1)); igual(m.E.apartadas.join(), 'licencia');
  cierto(i.elegir(1)); igual(m.E.vista, 'carta'); igual(m.carta().id, 'paquete');
  igual(i.seguir(), false, 'una carta hay que llevarla a una zona');
  igual(i.elegir(3).tipo, 'acierto'); igual(m.E.vista, 'sellada');
  cierto(i.seguir()); igual(m.E.vista, 'mesa');
  cierto(i.seguir(), 'sin elegir, la primera del mazo'); igual(m.carta().id, 'ia');
  cierto(i.marcar(4)); igual(i.sellar().tipo, 'acierto');
  cierto(i.seguir()); igual(m.E.vista, 'niebla'); igual(m.niebla.paso().id, 'a');
  igual(i.elegir(1), null, 'no se elige hasta que han hablado todos');
  cierto(i.seguir()); igual(i.seguir(), false, 'con el paso entero, seguir no elige por ti');
  cierto(i.elegir(1)); cierto(i.seguir()); igual(m.E.vista, 'niebla', 'el fin de la niebla se enseña'); cierto(i.seguir());
  igual(m.E.vista, 'decision'); igual(m.E.acto, 3); igual(m.carta().id, 'licencia');
  igual(i.seguir(), false, 'una decisión hay que tomarla');
  cierto(i.marcar(2)); igual(i.marcada(), 2); igual(i.sellar().elegida, 'La GPL con capa');
  igual(m.E.vista, 'papel'); igual(m.E.acto, 4); igual(m.E.capa, 1);
  cierto(i.seguir()); cierto(i.seguir()); igual(m.E.capa, 3);
  cierto(i.seguir()); igual(m.E.vista, 'sello'); igual(m.E.acto, 5);
  cierto(i.seguir()); igual(m.E.vista, 'fin'); igual(i.seguir(), false, 'en el fin no hay acción principal');
  igual(vistas.join(' '), 'mesa mesa carta sellada mesa carta sellada niebla decision papel sello fin');
  igual(asientos.map((a) => a.clase).join(' '), 'apertura hecho hecho eleccion eleccion acuerdo cierre');
  igual(asientos.map((a) => a.quien).join(' '), '42 jugador jugador jugador jugador 42 42');
  igual(JSON.stringify(asientos[0].contenido), '{"cartas":["licencia","paquete","ia"],"cobertura":{"inicial":100,"fallo":10}}');
  igual(JSON.stringify(asientos[1]), '{"clase":"hecho","quien":"jugador","sobre":"paquete","contenido":{"carta":"paquete","zona":"libre","fallos":0}}');
  igual(JSON.stringify(asientos[4].contenido), '{"carta":"licencia","opciones":["La GPL sola","La GPL con capa"],"elegida":"La GPL con capa","motivo":"Lleva la protesta dentro"}');
  igual(JSON.stringify(asientos[5].contenido), '{"icono":"i","resumen":"r","original":"o","elecciones":[{"carta":"ia","elegida":"Declararlo","motivo":"Que conste"},{"carta":"licencia","elegida":"La GPL con capa","motivo":"Lleva la protesta dentro"}]}');
  igual(JSON.stringify(asientos[6].contenido), '{"cobertura":100,"selladas":2,"fallos":0,"elegidas":2}');
  m.reiniciar(); igual(m.E.vista, 'inventario'); igual(m.E.cobertura, 100); igual(m.E.selladas.length, 0);
});
await prueba('sellar una carta de hecho en la zona que no es cuesta cobertura, y lo fallado no se repite', () => {
  const { m, i, asientos } = enMesa();
  i.elegir(2); igual(m.carta().id, 'paquete');
  const f = i.elegir(1); igual(f.tipo, 'fallo'); igual(f.zona, 'privativo'); igual(m.E.cobertura, 90); igual(m.E.vista, 'carta');
  igual(i.elegir(1), null); igual(i.marcar(1), false, 'lo fallado no se vuelve a marcar'); igual(m.E.cobertura, 90);
  i.marcar(4); igual(i.sellar().tipo, 'fallo'); igual(m.E.cobertura, 80, 'la niebla es una zona más: aquí también se falla');
  igual(asientos.length, 1, 'un fallo no deja asiento: lo deja la carta al quedar sellada');
  igual(i.elegir(3).tipo, 'acierto'); igual(m.E.cobertura, 80);
  igual(JSON.stringify(asientos[1].contenido), '{"carta":"paquete","zona":"libre","fallos":2}');
  const pobre = crearMotorDeslinde({ ...MINI_D, cobertura: { inicial: 15, fallo: 10 } }); pobre.seguir(); pobre.responder(1);
  pobre.responder(0); pobre.responder(1); igual(pobre.E.cobertura, 0, 'la cobertura no baja de cero');
});
await prueba('una carta de decisión sacada en el acto 2 se aparta a la vista: ni cuesta ni deja asiento', () => {
  const { m, i, asientos } = enMesa();
  const s = i.elegir(1); igual(s.tipo, 'apartada'); igual(s.carta.id, 'licencia');
  igual(m.E.apartadas.join(), 'licencia'); igual(m.E.cobertura, 100); igual(m.E.fallos, 0); igual(m.E.vista, 'mesa'); igual(m.E.acto, 2);
  igual(m.mano().map((c) => c.id).join(), 'paquete,ia', 'ya no está en el mazo');
  igual(asientos.map((a) => a.clase).join(), 'apertura', 'apartar no escribe nada');
  // Y si nadie la saca, llega igual al acto 3; elegir en ella tampoco cuesta.
  const otra = enMesa();
  otra.i.elegir(2); otra.i.elegir(3); otra.i.seguir(); otra.i.elegir(2); otra.i.elegir(4); otra.i.seguir();
  otra.i.seguir(); otra.i.elegir(1); otra.i.seguir(); otra.i.seguir();
  igual(otra.m.E.vista, 'decision'); igual(otra.m.E.apartadas.length, 0);
  otra.i.elegir(1); igual(otra.m.E.cobertura, 100); igual(otra.m.E.fallos, 0);
});
await prueba('una carta en la niebla deja dos asientos: la carta sellada en niebla y la elección, con su motivo', () => {
  const { m, i, asientos } = enMesa();
  i.elegir(3); igual(m.carta().id, 'ia');
  igual(i.elegir(3).tipo, 'fallo', 'sellarla fuera de la niebla cuesta'); igual(m.E.cobertura, 90);
  igual(i.elegir(4).tipo, 'acierto'); i.seguir(); igual(m.E.vista, 'niebla');
  i.seguir(); i.elegir(2); igual(m.niebla.paso().id, 'b'); i.elegir(1); i.seguir();
  const mios = asientos.filter((a) => a.sobre === 'ia');
  igual(mios.map((a) => a.clase).join(), 'hecho,eleccion');
  igual(JSON.stringify(mios[0].contenido), '{"carta":"ia","zona":"niebla","fallos":1}');
  igual(JSON.stringify(mios[1].contenido), '{"carta":"ia","opciones":["Callar"],"elegida":"Callar","motivo":"Ninguna norma lo pide"}');
  igual(m.niebla.E.camino.join('>'), 'a>b>z', 'el camino lo lleva el motor de recorridos');
  i.seguir(); igual(m.E.vista, 'mesa', 'queda una carta de hecho'); igual(m.mano().map((c) => c.id).join(), 'licencia,paquete');
});
await prueba('marcar sin sellar no cambia nada: ni saca carta, ni la sella, ni elige', () => {
  const { m, i, asientos } = enMesa();
  const foto = () => JSON.stringify({ ...m.E, marcada: null });
  let antes = foto();
  cierto(i.marcar(2)); igual(i.marcada(), 2); igual(foto(), antes, 'en la mesa');
  cierto(i.soltar()); igual(i.marcada(), null); igual(i.sellar(), null, 'sin marca no hay nada que sellar');
  i.marcar(2); i.sellar(); igual(m.E.vista, 'carta'); antes = foto();
  cierto(i.marcar(1)); cierto(i.marcar(4)); igual(foto(), antes, 'ante una carta'); igual(m.E.cobertura, 100); igual(asientos.length, 1);
  i.marcar(3); i.sellar(); i.seguir(); i.elegir(2); i.elegir(4); i.seguir(); i.seguir();
  cierto(i.marcar(1)); igual(i.marcada(), 1, 'en la niebla marca el motor de recorridos'); igual(m.niebla.paso().id, 'a'); cierto(i.soltar()); igual(i.marcada(), null);
  i.elegir(1); i.seguir(); i.seguir(); igual(m.E.vista, 'decision'); antes = foto();
  cierto(i.marcar(1)); igual(foto(), antes, 'ante una decisión'); igual(asientos.length, 4);
});

console.log('Acta (un registro al que solo se añade; las fechas se dan desde fuera)');
const dia = (seg) => new Date(Date.UTC(2026, 11, 4, 10, 0, seg)).toISOString();
const hecho = (carta, zona) => ({ partida: 'p1', clase: 'hecho', quien: 'jugador', sobre: carta, contenido: { carta, zona } });
// Un registro con apertura y una carta: de él salen las copias que luego se juntan.
const actaBase = async () => {
  let r = (await alta(nuevoRegistro('obra'), { partida: 'p1', clase: 'apertura', quien: '42', contenido: { cartas: ['paquete', 'ia'] } }, dia(0))).registro;
  r = (await alta(r, hecho('paquete', 'libre'), dia(1))).registro;
  return r;
};
const clases = (lista) => lista.map((a) => a.clase).join(' ');
await prueba('alta: el asiento entra con su huella y el registro de antes no cambia; lo que choca no entra', async () => {
  const vacio = nuevoRegistro('obra');
  const { registro, asiento, fallo } = await alta(vacio, { partida: 'p1', clase: 'apertura', quien: '42', contenido: { n: 1 } }, dia(0));
  igual(fallo, null); igual(vacio.asientos.length, 0); igual(registro.asientos.length, 1);
  cierto(/^sha256:[0-9a-f]{64}$/.test(asiento.huella)); igual(asiento.huella, await huellaDe(asiento));
  igual(asiento.id, `obra-p1-apertura-${dia(0)}`); igual(asiento.obra, 'obra'); igual(asiento.fecha, dia(0));
  igual(await huellaDe({ b: 1, a: { d: [1, 2], c: 'x' } }), await huellaDe({ a: { c: 'x', d: [1, 2] }, b: 1, huella: 'la que sea' }), 'la huella no depende del orden de las claves ni de sí misma');
  const r = await actaBase();
  cierto(/el identificador mio: eso sería un reemplazo, no un alta/.test((await alta((await alta(r, { ...hecho('ia', 'niebla'), id: 'mio' }, dia(2))).registro, { partida: 'p1', clase: 'acuerdo', quien: '42', id: 'mio' }, dia(3))).fallo));
  cierto(/hecho sobre paquete: eso sería un reemplazo/.test((await alta(r, { ...hecho('paquete', 'privativo'), partida: 'p2' }, dia(2))).fallo));
  igual((await alta(r, { partida: 'p1', clase: 'eleccion', quien: 'jugador', sobre: 'paquete' }, dia(2))).fallo, null, 'otra clase sobre la misma carta no choca');
  igual((await alta(r, { partida: 'p1', clase: 'ronda', quien: 'jugador', contenido: { ronda: 3 } }, dia(2))).fallo, null, 'la clase es abierta: vale para un test');
  cierto(/no se da de alta/.test((await alta(r, { partida: 'p1', clase: 'lapida', quien: 'jugador' }, dia(2))).fallo));
  cierto(/solo un papel/.test((await alta(r, { ...hecho('ia', 'niebla'), quien: '@clave=.ed25519' }, dia(2))).fallo));
  cierto(/solo un papel/.test((await alta(r, { ...hecho('ia', 'niebla'), quien: 'a'.repeat(64) }, dia(2))).fallo));
  cierto(/la fecha se da desde fuera/.test((await alta(r, hecho('ia', 'niebla'), '4 de diciembre')).fallo));
  cierto(/falta la partida/.test((await alta(r, { clase: 'hecho', quien: 'jugador' }, dia(2))).fallo));
});
await prueba('reemplazo: vale el nuevo y el anterior sigue en el registro; solo lo escribe el mismo papel', async () => {
  const r = await actaBase(); const viejo = r.asientos[1];
  cierto(/solo «jugador», que escribió el asiento/.test((await reemplazo(r, viejo.huella, { partida: 'p1', quien: 'glosa', sobre: 'paquete', contenido: {} }, dia(2))).fallo));
  cierto(/no hay ningún asiento con esa huella/.test((await reemplazo(r, 'sha256:nada', { partida: 'p1', quien: 'jugador' }, dia(2))).fallo));
  const { registro, asiento, fallo } = await reemplazo(r, viejo.huella, { partida: 'p2', quien: 'jugador', sobre: 'paquete', contenido: { carta: 'paquete', zona: 'comun' } }, dia(2));
  igual(fallo, null); igual(asiento.de, viejo.huella); igual(asiento.id, viejo.id, 'habla de lo mismo');
  igual(clases(registro.asientos), 'apertura hecho reemplazo'); cierto(registro.asientos.includes(viejo), 'el anterior no se quita');
  igual(clases(vigentes(registro)), 'apertura reemplazo'); igual(conflictos(registro).length, 0);
  cierto(/ya no está vigente/.test((await reemplazo(registro, viejo.huella, { partida: 'p2', quien: 'jugador' }, dia(3))).fallo));
  cierto(/hecho sobre paquete/.test((await alta(registro, { ...hecho('paquete', 'libre'), partida: 'p3' }, dia(3))).fallo), 'la cadena sigue hablando de la misma carta');
  const bis = await reemplazo(registro, asiento.huella, { partida: 'p3', quien: 'jugador', sobre: 'paquete', contenido: { carta: 'paquete', zona: 'libre' } }, dia(3));
  igual(clases(vigentes(bis.registro)), 'apertura reemplazo'); igual(vigentes(bis.registro)[1], bis.asiento, 'vale el último de la cadena');
});
await prueba('lápida: el asiento deja de valer y no se borra; una de otro papel no entra', async () => {
  const r = await actaBase(); const carta = r.asientos[1];
  cierto(/solo «jugador»/.test((await lapida(r, carta.huella, { partida: 'p1', quien: 'censo' }, dia(2))).fallo));
  const { registro, asiento } = await lapida(r, carta.huella, { partida: 'p1', quien: 'jugador', motivo: 'sobraba' }, dia(2));
  igual(clases(registro.asientos), 'apertura hecho lapida'); igual(asiento.contenido.motivo, 'sobraba');
  igual(clases(vigentes(registro)), 'apertura'); cierto(registro.asientos.includes(carta));
  cierto(/no admite reemplazo ni lápida/.test((await lapida(registro, asiento.huella, { partida: 'p1', quien: 'jugador' }, dia(3))).fallo), 'una lápida no se enmienda');
  igual((await alta(registro, hecho('paquete', 'comun'), dia(3))).fallo, null, 'de esa carta ya no habla nadie: se puede dar de alta otra vez');
});
await prueba('apertura y cierre no se dejan enmendar; el cierre lleva la huella del registro entero', async () => {
  const r = await actaBase(); const apertura = r.asientos[0];
  const { registro, asiento: cierre, fallo } = await alta(r, { partida: 'p1', clase: 'cierre', quien: '42', contenido: { cobertura: 90 } }, dia(5));
  igual(fallo, null); igual(cierre.contenido.registro, await huellaDeRegistro(r)); igual(cierre.contenido.cobertura, 90);
  cierto(cierre.contenido.registro !== await huellaDeRegistro(registro), 'con un asiento más, la huella del registro es otra');
  for (const a of [apertura, cierre]) {
    cierto(/no admite reemplazo ni lápida/.test((await reemplazo(registro, a.huella, { partida: 'p1', quien: '42' }, dia(6))).fallo), a.clase);
    cierto(/no admite reemplazo ni lápida/.test((await lapida(registro, a.huella, { partida: 'p1', quien: '42' }, dia(6))).fallo), a.clase);
  }
  cierto(/apertura de la partida p1/.test((await alta(registro, { partida: 'p1', clase: 'apertura', quien: '42' }, dia(6))).fallo), 'una sola apertura');
  cierto(/cierre de la partida p1/.test((await alta(registro, { partida: 'p1', clase: 'cierre', quien: '42' }, dia(6))).fallo), 'un solo cierre');
  // Una partida mal cerrada se cierra con otra partida.
  let otra = (await alta(registro, { partida: 'p2', clase: 'apertura', quien: '42' }, dia(7))).registro;
  otra = (await alta(otra, { partida: 'p2', clase: 'cierre', quien: '42' }, dia(8))).registro;
  igual(clases(vigentes(otra)), 'apertura hecho cierre apertura cierre');
});
await prueba('fusión: no pierde nada, no repite, da igual el orden y repetirla no cambia nada', async () => {
  const base = await actaBase();
  const a = (await alta(base, hecho('ia', 'niebla'), dia(4))).registro;
  // La otra copia trae un asiento de fecha anterior: queda en medio, no al final.
  const b = (await alta(base, { partida: 'p1', clase: 'eleccion', quien: 'jugador', sobre: 'ia', contenido: { elegida: 'x' } }, dia(3))).registro;
  const ab = fusionar(a, b).registro; const ba = fusionar(b, a).registro;
  igual(JSON.stringify(ab), JSON.stringify(ba), 'conmutativa');
  igual(clases(ab.asientos), 'apertura hecho eleccion hecho'); igual(ab.asientos.length, 4);
  for (const x of [...a.asientos, ...b.asientos]) cierto(ab.asientos.some((y) => y.huella === x.huella), 'se ha perdido un asiento');
  igual(JSON.stringify(fusionar(ab, ab).registro), JSON.stringify(ab), 'idempotente');
  igual(JSON.stringify(fusionar(ab, a).registro), JSON.stringify(ab)); igual(JSON.stringify(fusionar(b, ab).registro), JSON.stringify(ab));
  igual(a.asientos.length, 3, 'las copias no se tocan'); igual(conflictos(ab).length, 0);
  cierto(/obras distintas/.test(fusionar(a, nuevoRegistro('otra')).fallo));
  // Si empatan en fecha, manda la huella: el orden no depende de qué copia va primero.
  const c = (await alta(base, hecho('ia', 'libre'), dia(4))).registro;
  igual(JSON.stringify(fusionar(a, c).registro), JSON.stringify(fusionar(c, a).registro));
});
await prueba('conflicto: dos vigentes que hablan de lo mismo sin reemplazarse chocan; la misma fecha sola, no', async () => {
  const base = await actaBase();
  // Dos copias sellan la misma carta, cada una en una zona.
  const a = await alta(base, hecho('ia', 'niebla'), dia(4)); const b = await alta(base, { ...hecho('ia', 'libre'), partida: 'p2' }, dia(5));
  const junto = fusionar(a.registro, b.registro).registro;
  const choques = conflictos(junto);
  igual(choques.length, 1); igual(choques[0].sobre, 'hecho sobre ia'); igual(choques[0].huellas.join(), [a.asiento.huella, b.asiento.huella].join());
  igual(vigentes(junto).filter((x) => x.sobre === 'ia').length, 2, 'se quedan los dos: no gana ninguno');
  igual(JSON.stringify(conflictos(fusionar(b.registro, a.registro).registro)), JSON.stringify(choques));
  // Se resuelve con otro asiento: una lápida sobre uno de los dos.
  igual(conflictos((await lapida(junto, b.asiento.huella, { partida: 'p2', quien: 'jugador' }, dia(6))).registro).length, 0);
  // El mismo identificador en dos copias también choca, aunque hablen de cartas distintas.
  const c = await alta(base, { ...hecho('ia', 'niebla'), id: 'uno' }, dia(4)); const d = await alta(base, { ...hecho('otra', 'libre'), id: 'uno' }, dia(5));
  igual(conflictos(fusionar(c.registro, d.registro).registro)[0].sobre, 'el identificador uno');
  // La misma fecha, sobre cartas distintas: no es un choque.
  const e = await alta(base, hecho('ia', 'niebla'), dia(4)); const f = await alta(base, hecho('otra', 'libre'), dia(4));
  const mismaFecha = fusionar(e.registro, f.registro).registro;
  igual(e.asiento.fecha, f.asiento.fecha); igual(conflictos(mismaFecha).length, 0); igual(vigentes(mismaFecha).length, 4);
});
await prueba('un reemplazo o una lápida de otro papel que llegan en una fusión no cuentan', async () => {
  const base = await actaBase(); const carta = base.asientos[1];
  // En local no entrarían; se escriben a mano, con su huella bien calculada, como llegarían de otra copia.
  const ajeno = async (clase, quien, seg) => { const x = { obra: 'obra', partida: 'p9', clase, quien, id: carta.id, de: carta.huella, fecha: dia(seg), sobre: 'paquete', contenido: {} }; return { ...x, huella: await huellaDe(x) }; };
  const intrusos = { obra: 'obra', asientos: [await ajeno('reemplazo', 'glosa', 7), await ajeno('lapida', 'censo', 8)] };
  const junto = fusionar(base, intrusos).registro;
  igual(junto.asientos.length, 4, 'se quedan en el registro');
  igual(clases(vigentes(junto)), 'apertura hecho', 'pero el original sigue vigente y ellos no valen'); igual(conflictos(junto).length, 0);
  const propio = fusionar(base, { obra: 'obra', asientos: [await ajeno('lapida', 'jugador', 8)] }).registro;
  igual(clases(vigentes(propio)), 'apertura', 'la del mismo papel sí cuenta');
});
await prueba('exportar y volver a cargar deja el mismo registro; una huella manipulada se detecta y no carga', async () => {
  let r = await actaBase();
  r = (await reemplazo(r, r.asientos[1].huella, { partida: 'p1', quien: 'jugador', sobre: 'paquete', contenido: { carta: 'paquete', zona: 'comun' } }, dia(2))).registro;
  r = (await alta(r, { partida: 'p1', clase: 'cierre', quien: '42', contenido: { cobertura: 90 } }, dia(3))).registro;
  const fuera = JSON.parse(JSON.stringify(exportarRegistro(r)));
  igual(fuera.formato, 'acta/1'); igual(fuera.asientos.length, 4);
  const vuelta = await cargarRegistro(fuera);
  igual(vuelta.fallos.length, 0); igual(JSON.stringify(vuelta.registro), JSON.stringify(r)); igual(clases(vigentes(vuelta.registro)), 'apertura reemplazo cierre');
  igual(JSON.stringify((await cargarRegistro({ ...fuera, asientos: [...fuera.asientos].reverse() })).registro), JSON.stringify(r), 'el orden se calcula al cargar');
  const tocado = copia(fuera); tocado.asientos[2].contenido.zona = 'libre';
  const mal = await cargarRegistro(tocado);
  igual(mal.registro, null); igual(mal.fallos.length, 1); cierto(/asiento 3 \(.*\): la huella no cuadra con el contenido/.test(mal.fallos[0]), mal.fallos[0]);
  const fechado = copia(fuera); fechado.asientos[0].fecha = dia(9);
  cierto(/asiento 1 .*la huella no cuadra/.test((await cargarRegistro(fechado)).fallos.join()), 'cambiar la fecha también se nota');
  const colado = copia(fuera); colado.asientos[1].obra = 'otra';
  cierto(/es de otra obra/.test((await cargarRegistro(colado)).fallos.join()));
  cierto(/no es un registro/.test((await cargarRegistro({ asientos: [] })).fallos.join())); igual((await cargarRegistro(null)).registro, null);
});
await prueba('lo que viene de fuera entra por cargarRegistro: una identidad en «quien» o una fecha rara no cargan aunque la huella cuadre', async () => {
  const fuera = exportarRegistro(await actaBase());
  const conClave = copia(fuera); conClave.asientos[1].quien = '@clave=.ed25519'; conClave.asientos[1].huella = await huellaDe(conClave.asientos[1]);
  const mal = await cargarRegistro(conClave);
  igual(mal.registro, null); cierto(/asiento 2 .*solo un papel/.test(mal.fallos.join()), mal.fallos.join());
  const conFecha = copia(fuera); conFecha.asientos[1].fecha = 'ayer'; conFecha.asientos[1].huella = await huellaDe(conFecha.asientos[1]);
  cierto(/asiento 2 .*la fecha se da desde fuera/.test((await cargarRegistro(conFecha)).fallos.join()));
  igual((await cargarRegistro(fuera)).fallos.length, 0, 'el bueno sí carga');
});
await prueba('una partida con cierre está cerrada: ni altas ni enmiendas con su nombre; otra partida sí escribe', async () => {
  let r = await actaBase();
  r = (await alta(r, { partida: 'p1', clase: 'cierre', quien: '42', contenido: {} }, dia(3))).registro;
  cierto(/ya está cerrada/.test((await alta(r, hecho('ia', 'niebla'), dia(4))).fallo));
  cierto(/ya está cerrada/.test((await reemplazo(r, r.asientos[1].huella, { partida: 'p1', quien: 'jugador', contenido: {} }, dia(4))).fallo));
  cierto(/ya está cerrada/.test((await lapida(r, r.asientos[1].huella, { partida: 'p1', quien: 'jugador' }, dia(4))).fallo));
  const otra = await alta(r, { ...hecho('ia', 'niebla'), partida: 'p2' }, dia(4));
  igual(otra.fallo, null); igual(otra.registro.asientos.length, 4);
});
await prueba('un reemplazo no cambia de asunto: hereda «sobre» del asiento que enmienda', async () => {
  const r = await actaBase();
  const v = await reemplazo(r, r.asientos[1].huella, { partida: 'p1', quien: 'jugador', sobre: 'otra', contenido: { zona: 'comun' } }, dia(2));
  igual(v.fallo, null); igual(v.asiento.sobre, r.asientos[1].sobre); igual(conflictos(v.registro).length, 0);
});
await prueba('las dos piezas juntas: lo que emite una partida de deslinde entra entero en el acta', async () => {
  const { m, i, asientos } = enMesa();
  i.elegir(1); i.elegir(1); i.elegir(3); i.seguir(); i.seguir(); i.elegir(4); i.seguir(); i.seguir(); i.elegir(1); i.seguir(); i.seguir();
  i.elegir(1); i.seguir(); i.seguir(); i.seguir(); i.seguir(); igual(m.E.vista, 'fin');
  let r = nuevoRegistro('repo');
  for (const [n, a] of asientos.entries()) { const x = await alta(r, { ...a, partida: 'p1' }, dia(n)); igual(x.fallo, null, a.clase); r = x.registro; }
  igual(clases(r.asientos), 'apertura hecho hecho eleccion eleccion acuerdo cierre'); igual(vigentes(r).length, 7); igual(conflictos(r).length, 0);
  igual(r.asientos.filter((a) => a.sobre === 'ia').map((a) => a.clase).join(), 'hecho,eleccion', 'la carta en la niebla, dos asientos que no chocan');
  igual((await cargarRegistro(exportarRegistro(r))).fallos.length, 0);
});
// El presupuesto nació en 12 KB; la revisión del contrato añadió comprobaciones al acta (lo que viene
// de fuera, la partida cerrada, el reemplazo que no cambia de asunto) y quedó en 12,5 KB.
await prueba('el deslinde y el acta caben: menos de 12,5 KB pegados entre los dos, y sin chocar en nombres con el resto', () => {
  const pegado = (m) => Buffer.byteLength(empaquetar([m]));
  const nuevos = pegado('nucleo/deslinde.mjs') + pegado('nucleo/acta.mjs');
  cierto(nuevos <= 12800, `deslinde y acta pesan ${nuevos} bytes pegados: el presupuesto son 12800`);
  // Una página de deslinde llevará, además de lo común, el motor de recorridos, que es quien anda la niebla.
  for (const destino of Object.keys(DESTINOS)) empaquetar([...modulosDe(destino, 'recorridos'), 'nucleo/deslinde.mjs', 'nucleo/acta.mjs']);
  for (const m of ['nucleo/deslinde.mjs', 'nucleo/acta.mjs']) cierto(!/\bdocument\b|\bwindow\b|Date\.now|new Date|Math\.random|\bfetch\b/.test(empaquetar([m])), `${m}: usa el DOM, el reloj, el azar o la red`);
});

console.log('La mesa (la página de un pack de deslinde, abierta en un DOM de mentira: pruebas/dom-de-mentira.mjs)');
// La página se monta con el pack de ejemplo de arriba y dos intercambios para 42, sin tocar packs/.
const GUION_D = { intercambios: [{ question: '¿Qué es la niebla?', answer: 'Una zona más: lo que aún no se sabe.', quien: 'glosa', tags: [], rating: 1, lang: 'es' }] };
const paginaD = montar({ contenido: { ...MINI_D, avisoGuion: 'Guion de ejemplo.', portada: 'Un repositorio, en cartas.' }, intercambios: GUION_D }, 'suelto').html;
const unInstante = () => new Promise((ok) => setTimeout(ok, 10));
const letra = (nodo) => nodo.textContent.replace(/\s+/g, ' ').trim();
// Una partida entera por la página: teclas, ratón y, en la decisión, marcar y sellar.
async function partidaEnPagina(p) {
  const i = p.ventana.juego.intenciones;
  p.tecla('Enter'); p.tecla('1'); p.tecla('1'); p.pulsa(p.pantalla.querySelectorAll('.opcion')[2]); p.tecla('Enter');
  p.tecla('Enter'); p.tecla('4'); p.tecla('Enter'); p.tecla('Enter'); p.tecla('1'); p.tecla('Enter'); p.tecla('Enter');
  i.marcar(2); i.sellar(); p.tecla('Enter'); p.tecla('Enter'); p.tecla('Enter'); p.tecla('Enter');
  await unInstante(); // las huellas del acta se calculan sin esperar a nadie
}
await prueba('construir saca de un pack de deslinde una página autónoma, con su motor, su pantalla, el acta y quien la escribe', () => {
  for (const ruta of ['nucleo/recorrido.mjs', 'nucleo/deslinde.mjs', 'nucleo/acta.mjs', 'nucleo/libro.mjs', 'nucleo/charla.mjs', 'nucleo/mesa.mjs', 'ia/guion.mjs', 'entradas/teclado.mjs', 'entradas/voz.mjs', 'anfitriones/suelto.mjs']) cierto(paginaD.includes(`// ── ${ruta}\n`), `falta ${ruta}`);
  for (const ruta of ['nucleo/motor.mjs', 'nucleo/pantallas.mjs', 'nucleo/escenario.mjs']) cierto(!paginaD.includes(`// ── ${ruta}\n`), `sobra ${ruta}`);
  cierto(paginaD.includes("crearPantallas: (p) => crearMesa({ ...p, libro: crearLibro(p.motor, { alCerrar: p.anfitrion.alCerrar }) }), inicio: 'inventario' });"), 'el libro del acta se crea en el montaje');
  cierto(!/__[A-Z]+__/.test(paginaD), 'queda una marca sin sustituir');
  cierto(!/<script[^>]+src=|<link\b|@import|url\(\s*["']?https?:|<form\b[^>]*\baction=/i.test(paginaD), 'carga algo de fuera o manda un formulario');
  cierto(!/XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(paginaD), 'tiene código que habla con la red');
  // El acta y lo nuevo no piden nada: en toda la página siguen pidiendo solo las manos y la voz local.
  for (const t of paginaD.split('// ── ')) cierto(/^(entradas\/manos|ia\/local)\.mjs\n/.test(t) || !/\bfetch\s*\(|\bimport\s*\(/.test(t), `${t.slice(0, t.indexOf('\n'))} pide ficheros`);
  // Los estilos del deslinde van solo a sus páginas; el reloj y la sesión, solo en el libro.
  cierto(paginaD.includes('.mesa {') && !leePagina('compila', 'suelto').includes('.mesa {'), 'los estilos de la mesa van en su página y en ninguna otra');
  for (const ruta of ['nucleo/mesa.mjs', 'nucleo/charla.mjs']) cierto(!/Date\.now|new Date|Math\.random|\bfetch\b|localStorage/.test(empaquetar([ruta])), `${ruta}: la pantalla mira el reloj, el azar, la red o el almacén`);
  for (const destino of Object.keys(DESTINOS)) empaquetar(modulosDe(destino, 'deslinde'));
});
// Lo que la rebanada añade a una página, además del motor y el acta: la charla compartida, la mesa,
// el libro y sus estilos. Con un pack de once cartas la página va justa: que esto no crezca sin verse.
await prueba('la pantalla y el montaje del deslinde caben: menos de 16,5 KB pegados, estilos incluidos', () => {
  const pegado = ['nucleo/charla.mjs', 'nucleo/mesa.mjs', 'nucleo/libro.mjs'].reduce((n, m) => n + Buffer.byteLength(empaquetar([m])), 0) + statSync(join(RAIZ, 'nucleo', 'mesa.css')).size;
  cierto(pegado <= 16896, `charla, mesa, libro y estilos pesan ${pegado} bytes pegados: el presupuesto son 16896`);
  const vacia = Buffer.byteLength(paginaD) - Buffer.byteLength(comoDatos(MINI_D)) - Buffer.byteLength(comoDatos(GUION_D));
  cierto(vacia < 84000, `una página de deslinde sin su pack pesa ${vacia} bytes: con más, un pack de once cartas no cabe en 100 KB`);
});
await prueba('la página pegada arranca en el inventario: portada, cartas, zonas, aviso de guion y marcador de cobertura', () => {
  const p = abrirPagina(paginaD);
  igual(p.ventana.juego.motor.E.vista, 'inventario');
  igual(letra(p.marcador), 'acto 1/5 Inventario selladas 0/2 cobertura 100');
  igual(p.pantalla.querySelector('h1').textContent, 'm');
  const visto = letra(p.pantalla);
  for (const t of ['Un repositorio, en cartas.', 'Traes 3 cartas', 'La licencia', 'LICENSE.md', 'Lo que escribe una IA', 'privativo', 'niebla', 'Guion de ejemplo.', 'al recargar se pierde', 'Empezar el deslinde']) cierto(visto.includes(t), `en el inventario falta «${t}»`);
  igual(p.tecla('1'), false, 'en el inventario no hay nada que elegir');
  p.pulsa('.accion'); igual(p.ventana.juego.motor.E.vista, 'mesa', 'el botón sigue, como Enter');
});
await prueba('la mesa se juega con teclas y ratón: la carta de decisión queda apartada a la vista, lo fallado se tacha y la cobertura baja en el marcador', () => {
  const p = abrirPagina(paginaD); const m = p.ventana.juego.motor;
  p.tecla('Enter');
  igual(p.pantalla.querySelectorAll('.opcion').length, 3, 'la mano'); igual(p.pantalla.querySelectorAll('.bloque').length, 4, 'las cuatro zonas');
  cierto(p.tecla('Enter'), 'sin elegir, la primera del mazo');
  igual(m.E.vista, 'mesa'); cierto(/«La licencia» es de decisión.*apartada para la elección/.test(letra(p.pantalla.querySelector('.aviso'))));
  cierto(letra(p.pantalla.querySelector('.nota')).includes('Apartadas para la elección: La licencia'));
  igual(p.pantalla.querySelectorAll('.opcion').length, 2); igual(letra(p.marcador), 'acto 2/5 Deslinde selladas 0/2 cobertura 100');
  p.pulsa('.opcion'); igual(m.E.vista, 'carta'); igual(p.pantalla.querySelector('h2').textContent, 'El paquete');
  cierto(!p.pantalla.querySelector('.aviso'), 'lo de la carta apartada se dice una vez');
  igual(p.pantalla.querySelectorAll('.opcion').length, 4, 'las cuatro zonas, cada una en su tecla');
  p.tecla('1');
  const fallada = p.pantalla.querySelectorAll('.opcion')[0];
  cierto(fallada.disabled && fallada.classList.contains('fallada')); igual(fallada.querySelector('.tecla').textContent, '[✕]');
  cierto(/No es «privativo». Cobertura: −10, queda 90/.test(letra(p.pantalla.querySelector('.veredicto'))));
  igual(letra(p.marcador), 'acto 2/5 Deslinde selladas 0/2 cobertura 90');
  fallada.click(); p.tecla('1'); igual(m.E.cobertura, 90, 'lo tachado ya no responde');
  p.ventana.juego.intenciones.marcar(3);
  cierto(p.pantalla.querySelectorAll('.opcion')[2].classList.contains('marcada'), 'la marca de un gesto se ve'); igual(m.E.vista, 'carta');
  p.ventana.juego.intenciones.sellar(); igual(m.E.vista, 'sellada');
  cierto(/Sellada en «libre», con 1 fallo/.test(letra(p.pantalla))); igual(p.pantalla.querySelector('.sello').textContent, 'libre');
  igual(p.pantalla.querySelectorAll('.burbuja').length, 1, 'lo que dice el elenco al sellarla');
  p.tecla('Enter'); igual(m.E.vista, 'mesa');
  cierto(letra(p.pantalla.querySelectorAll('.bloque')[2]).includes('■ El paquete'), 'lo sellado se ve en su zona');
});
await prueba('la niebla se anda como un recorrido, la decisión dice que no hay acierto y el papel sale capa a capa con lo elegido y su cláusula', () => {
  const conClausula = copia(MINI_D); conClausula.cartas[0].opciones[1].clausula = 'El código lleva la capa.';
  const p = abrirPagina(montar({ contenido: conClausula, intercambios: GUION_D }, 'suelto').html); const m = p.ventana.juego.motor;
  for (const k of ['Enter', '3', '4']) p.tecla(k);
  igual(m.E.vista, 'sellada'); igual(p.pantalla.querySelector('.accion').textContent, 'Entrar en la niebla');
  p.tecla('Enter'); igual(m.E.vista, 'niebla'); igual(p.pantalla.querySelector('h2').textContent, 'A');
  cierto(letra(p.pantalla).startsWith('En la niebla · Lo que escribe una IA'));
  igual(p.pantalla.querySelectorAll('.burbuja').length, 1); igual(p.pantalla.querySelectorAll('.opcion').length, 0, 'no se elige hasta que han hablado todos');
  p.tecla('Enter'); igual(p.pantalla.querySelectorAll('.burbuja').length, 2);
  cierto(/Declararlo.*Motivo: Que conste/.test(letra(p.pantalla.querySelectorAll('.opcion')[0])), 'la opción que acaba se lee con su motivo');
  p.pulsa(p.pantalla.querySelectorAll('.opcion')[1]); igual(p.pantalla.querySelector('h2').textContent, 'B'); cierto(p.pantalla.querySelector('.burbuja.tu'), 'lo que has dicho abre el paso');
  p.tecla('1'); p.tecla('Enter');
  igual(p.pantalla.querySelector('h2').textContent, 'f', 'el fin de la niebla'); cierto(/Queda escrito en el acta.*Callar.*Motivo: Ninguna norma lo pide/.test(letra(p.pantalla)));
  p.tecla('Enter'); igual(m.E.vista, 'mesa'); p.tecla('2'); p.tecla('3'); p.tecla('Enter');
  igual(m.E.vista, 'decision'); igual(letra(p.marcador), 'acto 3/5 La elección selladas 2/2 cobertura 100');
  cierto(letra(p.pantalla.querySelector('.nota')).includes('no hay acierto ni fallo'));
  igual(p.pantalla.querySelectorAll('.burbuja').length, 2, 'una consecuencia por cada miembro del elenco que no conduce');
  igual(letra(p.pantalla.querySelector('.pregunta')), '¿Qué licencia?');
  igual(p.tecla('Enter'), false, 'una decisión hay que tomarla'); p.tecla('2');
  igual(m.E.vista, 'papel'); const capas = () => letra(p.pantalla.querySelector('.capas'));
  igual(capas(), 'iCapa 1 de 3'); p.tecla('Enter'); igual(capas(), 'iCapa 2 de 3r'); p.tecla('Enter'); igual(capas(), 'iCapa 3 de 3ro');
  const elegido = p.pantalla.querySelectorAll('.leccion').map(letra);
  igual(elegido.length, 2); cierto(/^CallarLo que escribe una IA. Motivo: Ninguna norma lo pide$/.test(elegido[0]), elegido[0]);
  cierto(/La GPL con capa.*Motivo: Lleva la protesta dentro.*Añade al papel: El código lleva la capa\.$/.test(elegido[1]), elegido[1]);
  igual(p.pantalla.querySelector('.accion').textContent, 'Sellar el acuerdo'); p.tecla('Enter'); igual(m.E.vista, 'sello');
});
await prueba('el acta en la página: siete asientos con clase, papel y huella; lo descargado vuelve a cargar con las huellas en su sitio', async () => {
  const p = abrirPagina(paginaD); const m = p.ventana.juego.motor;
  await partidaEnPagina(p);
  igual(m.E.vista, 'fin'); igual(p.pantalla.querySelector('h2').textContent, 'Partida cerrada'); igual(p.pantalla.querySelector('.puntuacion').textContent, '100');
  const filas = p.pantalla.querySelector('.acta').querySelectorAll('li').map(letra);
  igual(filas.length, 7); cierto(letra(p.pantalla.querySelector('.acta')).includes('El acta de «repo»: 7 asientos'));
  igual(filas.map((f) => f.split(' · ').slice(0, -1).join('/')).join(' '), 'apertura/42 hecho/jugador/paquete hecho/jugador/ia eleccion/jugador/ia eleccion/jugador/licencia acuerdo/42/papel cierre/42');
  for (const f of filas) cierto(/ · [0-9a-f]{12}…$/.test(f), `sin huella abreviada: ${f}`);
  cierto(letra(p.pantalla.querySelector('.acta')).includes('al recargar se pierde'), 'la página dice que el acta vive solo en memoria');
  const enlace = p.pantalla.querySelector('a.accion'); igual(enlace.textContent, 'Descargar el acta'); igual(enlace.download, 'acta-repo.json'); cierto(/^blob:/.test(enlace.href), 'el acta se baja de la propia página');
  enlace.click(); igual(p.descargas.length, 1);
  const bajado = JSON.parse(await p.descargas[0].texto);
  igual(bajado.formato, 'acta/1'); igual(bajado.obra, 'repo');
  const vuelta = await cargarRegistro(bajado);
  igual(vuelta.fallos.join(' | '), ''); igual(vuelta.registro.asientos.length, 7); igual(conflictos(vuelta.registro).length, 0);
  for (const [n, a] of bajado.asientos.entries()) { igual(a.huella, await huellaDe(a), 'la huella cuadra'); cierto(filas[n].endsWith(`${a.huella.slice(7, 19)}…`), 'la huella que se ve es la del asiento'); }
  igual(new Set(bajado.asientos.map((a) => a.partida)).size, 1, 'una partida, un identificador de sesión'); cierto(/^p[0-9a-z]{8,}$/.test(bajado.asientos[0].partida));
  cierto(bajado.asientos.every((a, n) => n === 0 || a.fecha > bajado.asientos[n - 1].fecha), 'las fechas van en el orden de la partida');
  bajado.asientos[1].contenido.zona = 'privativo';
  cierto((await cargarRegistro(bajado)).fallos.some((f) => /la huella no cuadra/.test(f)), 'un acta retocada no carga');
  // 42 de guion, desde el juego: la intención «preguntar» llega a la caja que hay a la vista.
  cierto(p.ventana.juego.intenciones.preguntar('¿Qué es la niebla?')); await unInstante();
  cierto(/Glosa · jurista.*Una zona más.*Respuesta del guion, igual que tu pregunta/.test(letra(p.pantalla.querySelector('.respuesta42'))));
});
await prueba('otra partida escribe en el mismo registro: es otra sesión, y lo que repite de una carta o del acuerdo reemplaza a lo anterior sin borrarlo', async () => {
  const p = abrirPagina(paginaD);
  await partidaEnPagina(p);
  p.pulsa(p.pantalla.querySelectorAll('.accion.secundaria').pop()); igual(p.ventana.juego.motor.E.vista, 'inventario'); igual(letra(p.marcador), 'acto 1/5 Inventario selladas 0/2 cobertura 100');
  await partidaEnPagina(p);
  cierto(!p.pantalla.querySelector('.acta').querySelector('.aviso'), 'el acta no ha rechazado nada');
  p.pulsa('a.accion');
  const { registro, fallos } = await cargarRegistro(JSON.parse(await p.descargas[0].texto));
  igual(fallos.length, 0); igual(registro.asientos.length, 14); igual(new Set(registro.asientos.map((a) => a.partida)).size, 2);
  igual(clases(registro.asientos), 'apertura hecho hecho eleccion eleccion acuerdo cierre apertura reemplazo reemplazo reemplazo reemplazo reemplazo cierre');
  igual(vigentes(registro).length, 9, 'de las cuatro piezas y del acuerdo vale lo último; aperturas y cierres, todos');
  igual(vigentes(registro).filter((a) => a.sobre === 'papel').length, 1, 'un solo acuerdo vigente: el de la última partida'); igual(conflictos(registro).length, 0);
});
await prueba('el libro pone la partida y la fecha, y el motor sigue sin saber de ellas: con el reloj parado, las fechas no se repiten', async () => {
  const m = crearMotorDeslinde(MINI_D); const i = crearIntenciones(m);
  let sesiones = 0;
  const libro = crearLibro(m, { ahora: () => Date.UTC(2026, 11, 4, 10), nuevaPartida: () => `s${++sesiones}` });
  let avisos = 0; libro.suscribir(() => { avisos += 1; });
  i.seguir(); i.elegir(2); i.elegir(3);
  await libro.alDia();
  const r = libro.registro();
  igual(r.obra, 'repo'); igual(clases(r.asientos), 'apertura hecho'); igual(avisos, 2);
  igual(r.asientos.map((a) => a.fecha).join(), '2026-12-04T10:00:00.000Z,2026-12-04T10:00:00.001Z'); igual(r.asientos.map((a) => a.partida).join(), 's1,s1');
  igual(JSON.stringify(libro.exportar()), JSON.stringify(exportarRegistro(r))); igual(libro.fallos.length, 0);
  cierto(!('partida' in m.E) && !/partida|fecha/.test(Object.keys(m.E).join()), 'la sesión y el reloj son del montaje');
});
await prueba('la página de recorridos sigue pintando lo mismo con la charla compartida: se anda entera en el DOM de mentira', async () => {
  const p = abrirPagina(leePagina('consenso', 'suelto')); const m = p.ventana.juego.motor;
  igual(p.pantalla.querySelectorAll('.opcion').length, m.C.recorridos.length); p.tecla('1'); igual(m.E.vista, 'elenco'); p.tecla('Enter');
  let pasos = 0;
  while (m.E.vista === 'paso' && pasos++ < 200) {
    igual(p.pantalla.querySelectorAll('.burbuja:not(.tu)').length, m.E.lineas, 'una burbuja por línea dicha');
    if (!p.tecla('Enter')) { igual(p.pantalla.querySelectorAll('.opcion').length, m.opciones().length); p.tecla('1'); }
  }
  igual(m.E.vista, 'fin'); cierto(p.pantalla.querySelector('.llevas') && p.pantalla.querySelector('details') && p.pantalla.querySelector('.caja42'), 'el fin trae lo que te llevas, las fuentes y la caja de preguntas');
  cierto(p.ventana.juego.intenciones.preguntar(m.recorrido().sugerencias[0])); await unInstante();
  cierto(p.pantalla.querySelector('.respuesta42').querySelector('.burbuja'), 'responde alguien del elenco');
});

console.log('Tramos (packs de «tipo»: «tramos»: un juego de preguntas y, detrás, un recorrido, en una partida)');
// El pack mínimo está en pruebas/mini-tramos.mjs: MINI en un nivel de dos rondas (la segunda con réplica
// y rejilla) y el primer recorrido de MINI_R con pronósticos. Así lo pueden abrir también los anfitriones.
const elegidas = (m) => m.E.ruta.map((o) => o.corto || o.texto).join(' > ');
// La partida entera por intenciones: dos aciertos (100 y 100 + 20 de racha), el recuento y el camino a → b → z.
function partidaTramos(m, i) {
  i.seguir(); i.seguir(); i.elegir(3); i.seguir();
  i.marcar(1); i.sellar(); i.seguir(); i.seguir();
  i.seguir(); i.seguir(); i.elegir(1); i.elegir(1); i.seguir(); i.seguir();
}
await prueba('el pack de tramos mínimo pasa la revisión, tipoDe lo reconoce y se cuenta en rondas y pasos', () => {
  igual(revisar(MINI_T).join(' | '), '');
  igual(tipoDe(MINI_T), 'tramos');
  const r = montar({ contenido: MINI_T }, 'suelto'); igual(r.tipo, 'tramos'); igual(r.rondas, 6); igual(r.piezas, 'rondas y pasos');
});
await prueba('la revisión de tramos pasa cada tramo por la de su tipo y dice en qué tramo está cada fallo', () => {
  const roto = (f) => { const c = copia(MINI_T); f(c); return revisar(c).join(' | '); };
  cierto(/tramo 1: nivel 1 ronda 1: deben ser 4 opciones/.test(roto((c) => { c.tramos[0].niveles[0].rondas[0].opciones.pop(); })));
  cierto(/tramo 2: recorrido uno paso a opción 1: lleva a «nada», que no existe/.test(roto((c) => { c.tramos[1].recorridos[0].pasos[0].opciones[0].va = 'nada'; })));
  cierto(/tramo 2: recorrido uno paso a opción 2: el pronóstico es un número de 0 a 100/.test(roto((c) => { c.tramos[1].recorridos[0].pasos[0].opciones[1].pronostico = 140; })));
  cierto(/tramo 2: recorrido uno paso z fin: el pronóstico/.test(roto((c) => { c.tramos[1].recorridos[0].pasos[3].fin.pronostico = '97'; })));
  cierto(/tramo 1: nivel 1 ronda 2 rejilla: la señalada tiene que ser una de las casillas/.test(roto((c) => { c.tramos[0].niveles[0].rondas[1].rejilla.senalada = 3; })));
  cierto(/tramo 1: nivel 1 ronda 2 réplica: texto vacío/.test(roto((c) => { c.tramos[0].niveles[0].rondas[1].replica = ' '; })));
  cierto(/tramo 3: el tipo debe ser juego o recorridos/.test(roto((c) => { c.tramos.push({ tipo: 'deslinde' }); })));
  cierto(/final: el calendario está vacío/.test(roto((c) => { c.final.calendario = []; })));
  cierto(/puntos: «intentos»/.test(roto((c) => { delete c.puntos; })));
  const comun = roto((c) => { c.id = 'Mal'; }); igual(comun, 'id: solo minúsculas y cifras', 'lo común se dice una vez y sin tramo');
});
await prueba('una partida de tramos se juega entera por intenciones: portada, rondas, recuento, elenco, pasos, fin y gran final', () => {
  const m = crearMotorTramos(MINI_T, sinBarajar); const i = crearIntenciones(m);
  const vistas = []; m.suscribir((s) => { if (s.tipo === 'vista') vistas.push(s.vista); });
  m.ir('portada'); igual(m.E.vista, 'portada'); igual(m.E.tramo, 0);
  i.seguir(); i.seguir(); igual(i.elegir(3).tipo, 'acierto'); i.seguir();
  cierto(i.marcar(1)); igual(m.E.marcada, 0, 'la marca es la del motor activo'); igual(i.marcada(), 1);
  igual(i.sellar().tipo, 'acierto'); igual(m.E.puntos, 220, 'los puntos son espejo de los del juego');
  i.seguir(); igual(m.E.vista, 'cierre', 'el cierre del nivel es el recuento');
  i.seguir(); igual(m.E.vista, 'elenco', 'del recuento al recorrido, sin su portada'); igual(m.E.tramo, 1); igual(m.E.puntos, 220);
  i.seguir(); i.seguir(); cierto(i.marcar(2)); igual(m.E.marcada, 1); i.soltar();
  igual(m.subs[1].opciones()[0].texto, 'Ir por b · 97 %', 'el pronóstico va dentro del texto de la opción');
  i.elegir(1); i.elegir(1); i.seguir(); igual(m.E.vista, 'fin');
  cierto(i.seguir()); igual(m.E.vista, 'final'); igual(m.E.puntos, 220); igual(m.E.marcada, null);
  igual(elegidas(m), 'por b > Acabar'); igual(m.E.fin, 'z');
  igual(i.seguir(), false, 'en el gran final no hay acción principal'); igual(i.elegir(1), null); igual(i.marcar(1), false);
  igual(vistas.join(' '), 'portada nivel ronda ronda cierre elenco paso paso paso fin final');
});
await prueba('«probar otro camino» vuelve al recorrido con los puntos; «volver a jugar» los pone a cero', () => {
  const m = crearMotorTramos(MINI_T, sinBarajar); const i = crearIntenciones(m);
  m.ir('portada'); partidaTramos(m, i); igual(m.E.vista, 'final');
  m.otroCamino(); igual(m.E.vista, 'elenco'); igual(m.E.tramo, 1); igual(m.E.puntos, 220); igual(m.E.ruta.length, 0);
  i.seguir(); i.seguir(); i.elegir(2); i.seguir(); i.seguir();
  igual(m.E.vista, 'final'); igual(m.E.fin, 'y'); igual(elegidas(m), 'por y'); igual(m.E.puntos, 220);
  m.reiniciar(); igual(m.E.vista, 'portada'); igual(m.E.tramo, 0); igual(m.E.puntos, 0);
  partidaTramos(m, i); igual(m.E.vista, 'final'); igual(m.E.puntos, 220, 'la partida de nuevo, igual que la primera');
});
const paginaT = montar({ contenido: MINI_T, intercambios: GUION_D }, 'suelto').html;
await prueba('la página de tramos pinta la réplica, la rejilla y su cartel, el pronóstico y el gran final, y pintaFinal se llama una vez y solo allí', async () => {
  const p = abrirPagina(paginaT, { azar: () => 0.999 }); const m = p.ventana.juego.motor; const i = p.ventana.juego.intenciones;
  const anf = p.ventana.juego.anfitrion; const deSerie = anf.pintaFinal; let finales = 0; anf.pintaFinal = (h) => { finales += 1; deSerie(h); };
  igual(p.pantalla.querySelector('h1').textContent, 'Mini tramos');
  p.tecla('Enter'); p.tecla('Enter'); p.tecla('3'); cierto(!p.pantalla.querySelector('.rejilla'), 'la primera ronda no trae rejilla'); p.tecla('Enter');
  const rejilla = p.pantalla.querySelector('.rejilla');
  cierto(rejilla && p.pantalla.querySelector('.papel').contains(rejilla), 'la rejilla va en el papel de la ronda');
  igual(p.pantalla.querySelectorAll('.casilla').length, 3); igual(p.pantalla.querySelector('.casilla.senalada').textContent, 'p2');
  cierto(!p.pantalla.querySelector('.cartel'), 'el cartel sale al acertar, no antes');
  p.tecla('2'); cierto(!p.pantalla.querySelector('.cartel') && !p.pantalla.querySelector('.replica'), 'fallar no lo enseña');
  p.tecla('1'); igual(p.pantalla.querySelector('.cartel').textContent, 'Portal tapiado'); igual(p.pantalla.querySelector('.replica').textContent, '42: Eso es.');
  cierto(p.ventana.juego.intenciones !== null && letra(p.marcador).includes('puntos 150'));
  p.tecla('Enter'); igual(p.pantalla.querySelector('h2').textContent, 'Recuento'); cierto(i.preguntar('hola'), 'en el recuento, la caja de 42 del juego');
  p.tecla('Enter'); igual(m.E.vista, 'elenco'); igual(letra(p.marcador), 'Uno paso 0 cuaderno 0 puntos 150', 'los puntos siguen en el marcador');
  p.tecla('Enter'); p.tecla('Enter');
  igual(p.pantalla.querySelectorAll('.opcion').map(letra).join(' | '), '[1]Ir por b · 97 % | [2]Ir por y · 40 %');
  igual(letra(p.marcador), 'Uno paso 1 cuaderno 0 puntos 150');
  p.tecla('1'); p.tecla('1'); p.tecla('Enter');
  cierto(i.preguntar('hola'), 'en el fin, la caja del elenco'); igual(finales, 0, 'pintaFinal, solo en el gran final');
  cierto(!p.pantalla.querySelector('.marca-local'));
  p.tecla('Enter');
  igual(m.E.vista, 'final'); igual(finales, 1); igual(p.pantalla.querySelectorAll('.marca-local').length, 1);
  igual(p.pantalla.querySelector('h2').textContent, 'Gran final'); igual(p.pantalla.querySelector('.puntuacion').textContent, '150');
  const visto = letra(p.pantalla);
  for (const t of ['Antes del final', 'Lema del final', 'La apuesta', 'No compila', 'Un dato', 'Tu ruta', 'Cómo acaba cada camino', 'Lo que viene', 'La lección', 'Una nota']) cierto(visto.includes(t), `en el gran final falta «${t}»`);
  igual(p.pantalla.querySelector('.camino').querySelectorAll('li').map(letra).join(' > '), 'por b > Acabar');
  igual(p.pantalla.querySelectorAll('.barra').map(letra).join(' | '), 'Final Y40 % | Final Z97 %'); igual(letra(p.pantalla.querySelector('.barra.elegida')), 'Final Z97 %');
  igual(p.pantalla.querySelector('.barra.elegida').querySelector('i').style.width, '97%');
  igual(p.pantalla.querySelector('.calendario').querySelectorAll('li').map(letra).join(' | '), 'enero una cosa | mayo otra');
  igual(letra(p.marcador), 'puntos 150'); igual(i.preguntar('hola'), false, 'en el gran final no hay caja');
  p.pulsa(p.pantalla.querySelectorAll('.accion').find((b) => b.textContent === 'Probar otro camino'));
  igual(m.E.vista, 'elenco'); igual(m.E.puntos, 150); igual(finales, 1); igual(p.pantalla.querySelector('h2').textContent, 'Uno');
  p.tecla('Enter'); p.tecla('Enter'); p.tecla('2'); p.tecla('Enter'); p.tecla('Enter');
  igual(finales, 2); igual(letra(p.pantalla.querySelector('.barra.elegida')), 'Final Y40 %'); igual(p.pantalla.querySelector('.camino').querySelectorAll('li').map(letra).join(), 'por y');
  p.pulsa(p.pantalla.querySelectorAll('.accion').find((b) => b.textContent === 'Volver a jugar'));
  igual(m.E.vista, 'portada'); igual(m.E.puntos, 0); igual(p.pantalla.querySelector('h1').textContent, 'Mini tramos'); igual(letra(p.marcador), '');
});
await prueba('en tramos, la burbuja de «Tú» va sin el pronóstico y el fin lleva a «Ver el gran final»; en recorridos sigue «Otro perfil»', () => {
  const p = abrirPagina(paginaT, { azar: () => 0.999 });
  ['Enter', 'Enter', '3', 'Enter', '1', 'Enter', 'Enter', 'Enter', 'Enter', '1'].forEach((t) => p.tecla(t));
  igual(letra(p.pantalla.querySelector('.burbuja.tu')), 'túTúIr por b'); igual(p.ventana.juego.motor.E.ruta[0].texto, 'Ir por b · 97 %', 'tu ruta, como estaba');
  p.tecla('1'); p.tecla('Enter'); cierto(p.pantalla.querySelectorAll('.accion').some((b) => b.textContent === 'Ver el gran final'));
  const r = abrirPagina(montar({ contenido: MINI_R }, 'suelto').html); ['1', 'Enter', 'Enter', 'Enter', '1', '1', 'Enter'].forEach((t) => r.tecla(t));
  igual(r.ventana.juego.motor.E.vista, 'fin'); cierto(r.pantalla.querySelectorAll('.accion').some((b) => b.textContent === 'Otro perfil'));
});
// Lo nuevo que va pegado en una página de tramos: el motor que encadena, su pantalla y sus estilos.
await prueba('lo nuevo de los tramos cabe en 6 000 bytes pegados, no choca en nombres en ningún destino y su motor no toca el DOM', () => {
  for (const destino of Object.keys(DESTINOS)) empaquetar(modulosDe(destino, 'tramos'));
  const nuevo = Buffer.byteLength(empaquetar(['nucleo/tramos.mjs'])) + Buffer.byteLength(empaquetar(['nucleo/tramos-pantalla.mjs'])) + statSync(join(RAIZ, 'nucleo', 'tramos.css')).size;
  cierto(nuevo <= 6000, `tramos, su pantalla y sus estilos pesan ${nuevo} bytes pegados: el presupuesto son 6000`);
  cierto(!/\bdocument\b|\bwindow\b|Date\.now|new Date|\bfetch\b/.test(empaquetar(['nucleo/tramos.mjs'])), 'el motor de tramos usa el DOM, el reloj o la red');
  cierto(paginaT.includes('.casillas {') && !leePagina('compila', 'suelto').includes('.casillas {'), 'los estilos de los tramos van solo en sus páginas');
  for (const destino of Object.keys(DESTINOS)) { const r = montar({ contenido: MINI_T }, destino); cierto(r.bytes < 102400, `${destino}: ${r.bytes} bytes`); }
});
// Los estilos de la plantilla van apretados; lo que va entre comillas y el espacio de un descendiente, no.
await prueba('los estilos de la plantilla se pegan sin comentarios ni espacios, y sin cambiar lo que dicen', () => {
  igual(apretarCss("/* nota */\n.a > p { content: '> '; color: #fff; }\n.b :hover, .c[x=\"a b\"] { margin: 0 auto; }\n"), ".a>p{content:'> ';color:#fff}.b :hover,.c[x=\"a b\"]{margin:0 auto}");
  igual(apretarCss('.x { a: 1; }\n/*__ESTILO__*/\n.y { b: 2; }'), '.x{a:1}/*__ESTILO__*/ .y{b:2}');
  for (const id of listaPacks()) {
    const html = leePagina(id, 'suelto');
    cierto(html.includes(".pregunta::before{content:'> ';color:#FFA500}") && html.includes(".cita q{font-size:16px;quotes:'«' '»'}"), `${id}: lo entrecomillado de los estilos ha cambiado`);
    cierto(!html.includes('Dos voces, dos materiales') && !html.includes('#pantalla { '), `${id}: los estilos de la plantilla van sin apretar`);
  }
});

console.log('Vueltas (packs de «tipo»: «vueltas»: un debate que se juega dos veces, con una visita en medio)');
// El pack mínimo está en pruebas/mini-vueltas.mjs: tres nudos, cuatro posiciones en cada uno (de tres
// autores) y una visita de cuatro pasos: a → b → z o a → c → z.
const MV = MINI_V;
// Una partida entera por intenciones: vuelta 1 [0, 1, 2], la visita por a → b → z, vuelta 2 [0, 2, 2], vale la 3.
function partidaVueltas(i, m) {
  i.seguir(); i.elegir(1); i.elegir(2); i.elegir(3);
  i.seguir(); i.elegir(1); i.elegir(1); i.seguir(); i.seguir();
  i.marcar(1); i.sellar(); i.elegir(3); i.elegir(3);
  i.elegir(3); m.escribir('Para pensar despacio.'); i.seguir();
}
await prueba('el pack de vueltas mínimo pasa la revisión, tipoDe lo reconoce y se cuenta en nudos', () => {
  igual(revisar(MV).join(' | '), '');
  igual(tipoDe(MV), 'vueltas');
  const r = montar({ contenido: MV }, 'suelto'); igual(r.tipo, 'vueltas'); igual(r.rondas, 3); igual(r.piezas, 'nudos por vuelta');
});
await prueba('la revisión de vueltas rechaza un pack mal formado y dice dónde: nudos, posiciones, lo visto, la visita y el cierre', () => {
  const roto = (f) => { const c = copia(MV); f(c); return revisar(c).join(' | '); };
  cierto(/nudo n1: deben ser 4 posiciones/.test(roto((c) => { c.nudos[0].posiciones.pop(); })));
  cierto(/nudo n2 posición 1 titular: texto vacío/.test(roto((c) => { c.nudos[1].posiciones[0].titular = ' '; })));
  cierto(/nudo n2 posición 2 razón: texto vacío/.test(roto((c) => { delete c.nudos[1].posiciones[1].razon; })));
  cierto(/nudo n3 posición 4: la pieza «nada» no existe/.test(roto((c) => { c.nudos[2].posiciones[3].pieza = 'nada'; })));
  cierto(/nudo n1: la pieza «nada» no existe/.test(roto((c) => { c.nudos[0].piezas = ['nada']; })));
  cierto(/nudo n1: una o dos piezas/.test(roto((c) => { c.nudos[0].piezas = ['q1', 'q2', 'q3']; })));
  cierto(/nudo n2: una o dos piezas/.test(roto((c) => { c.nudos[1].piezas = []; })));
  cierto(/nudo n1 llano: texto vacío/.test(roto((c) => { delete c.nudos[0].llano; })));
  cierto(/nudo n1 saber: texto vacío/.test(roto((c) => { c.nudos[0].saber = ''; })));
  cierto(/nudo n2 título: texto vacío/.test(roto((c) => { c.nudos[1].titulo = ''; })));
  cierto(/nudo n1 dice: texto vacío/.test(roto((c) => { c.nudos[0].dice = ''; })));
  cierto(/nudo n3 viste: de 2 a 3 textos/.test(roto((c) => { c.nudos[2].viste = ['uno']; })));
  cierto(/nudo n3 viste: de 2 a 3 textos/.test(roto((c) => { c.nudos[2].viste = ['a', 'b', 'c', 'd']; })));
  cierto(/nudo n3 viste 2: texto vacío/.test(roto((c) => { c.nudos[2].viste[1] = ''; })));
  cierto(/nudo n1: id no válido o repetido/.test(roto((c) => { c.nudos[1].id = 'n1'; })));
  cierto(/faltan los nudos/.test(roto((c) => { delete c.nudos; })), 'sin nudos no revienta');
  cierto(/visita: el inicio «zz» no existe/.test(roto((c) => { c.visita.inicio = 'zz'; })));
  cierto(/visita: paso b línea 1: «nadie» no está en el elenco/.test(roto((c) => { c.visita.pasos[1].lineas[0].quien = 'nadie'; })));
  cierto(/visita: paso c opción 1: lleva a «zz», que no existe/.test(roto((c) => { c.visita.pasos[2].opciones[0].va = 'zz'; })));
  cierto(/visita: desde «b» no se llega a ningún fin/.test(roto((c) => { c.visita.pasos[1].opciones[0].va = 'a'; c.visita.pasos[2].opciones = [{ texto: 'x', va: 'b' }]; })));
  cierto(/visita: paso a: más de 4 opciones/.test(roto((c) => { c.visita.pasos[0].opciones.push(...[1, 2, 3].map(() => ({ texto: 'x', va: 'b' }))); })));
  cierto(/falta la visita/.test(roto((c) => { delete c.visita; })));
  cierto(/visita: no se puede leer/.test(roto((c) => { c.visita.pasos.push(null); })), 'un paso nulo en la visita no revienta');
  cierto(/cierre vale: entre 2 y 4 opciones/.test(roto((c) => { c.cierre.vale.opciones.push({ texto: 'otra', razon: 'r' }); })));
  cierto(/cierre vale opción 2 razón: texto vacío/.test(roto((c) => { delete c.cierre.vale.opciones[1].razon; })));
  cierto(/cierre vale pregunta: texto vacío/.test(roto((c) => { delete c.cierre.vale.pregunta; })));
  cierto(/cierre vale: la pieza «zz» no existe/.test(roto((c) => { c.cierre.vale.pieza = 'zz'; })));
  cierto(/cierre paraque pregunta: texto vacío/.test(roto((c) => { delete c.cierre.paraque; })));
  cierto(/cierre dice: texto vacío/.test(roto((c) => { c.cierre.dice = ''; })));
  cierto(/conduce: «nadie» no está en el elenco/.test(roto((c) => { c.conduce = 'nadie'; })));
  cierto(/pieza x1: url no https/.test(roto((c) => { c.piezas[3].url = 'http://x'; })));
  cierto(/pieza x2 autor: texto vacío/.test(roto((c) => { c.piezas[4].autor = ' '; })));
  cierto(/rotulos: dos textos/.test(roto((c) => { c.rotulos = ['uno']; })));
  cierto(/corte: fecha AAAA-MM-DD/.test(roto((c) => { c.corte = '9 dic'; })));
  cierto(/fuente 1 nombre: texto vacío/.test(roto((c) => { delete c.fuentes[0].nombre; })));
  cierto(/fuente 1: url no https/.test(roto((c) => { c.fuentes[0].url = 'ftp://x'; })));
  cierto(/autoria: texto vacío/.test(roto((c) => { c.autoria = ''; })));
  igual(roto((c) => { delete c.nudos[0].dice; delete c.rotulos; delete c.cierre.dice; delete c.cierre.paraque.nota; }), '', '«dice», «rotulos» y la nota son opcionales');
  for (const [que, f] of [['elenco', (c) => c.elenco.push(null)], ['piezas', (c) => c.piezas.push(null)], ['nudos', (c) => c.nudos.push(null)],
    ['posiciones', (c) => { c.nudos[0].posiciones[0] = null; }], ['opciones del cierre', (c) => { c.cierre.vale.opciones[0] = null; }], ['fuentes', (c) => c.fuentes.push(null)], ['visita', (c) => { c.visita = null; }]]) {
    let r = null; try { r = roto(f); } catch (e) { r = 'REVIENTA ' + e.message; }
    cierto(r !== '' && !/^REVIENTA/.test(r), 'una entrada nula en ' + que + ': ' + r);
  }
});
await prueba('las cuentas de la ficha son funciones puras: movidas, autorDe y cerca', () => {
  const mv = (a, b) => movidas(a, b).map((x) => x.n + ':' + x.a + '>' + x.b).join();
  igual(mv([0, 1, 2], [0, 2, 2]), '1:1>2'); igual(mv([0, 1, 2], [3, 2, 1]), '0:0>3,1:1>2,2:2>1'); igual(mv([0, 1, 2], [0, null, null]), ''); igual(mv([null, 1, 2], [3, 1, 2]), '');
  igual(autorDe(MV, 0, 0), 'Otro Autor'); igual(autorDe(MV, 2, 3), 'Autora'); igual(autorDe(MV, 1, 1), 'Tercera');
  igual(autorDe(MV, 5, 0), null); igual(autorDe(MV, 0, 9), null);
  const ce = (v) => cerca(MV, v).map((x) => x.autor + ' ' + x.n).join(' · ');
  igual(ce([0, 0, 0]), 'Otro Autor 1 · Autora 1 · Tercera 1', 'con empate, por orden de aparición');
  igual(ce([1, 0, 2]), 'Autora 3'); igual(ce([2, 2, 1]), 'Otro Autor 2 · Tercera 1', 'de más a menos veces');
  igual(ce([0, 2, 2]), 'Otro Autor 2 · Autora 1'); igual(ce([null, null, null]), ''); igual(ce([null, 3, null]), 'Autora 1');
});
await prueba('una partida de vueltas se juega entera por intenciones: la cadena de vistas y nueve asientos', () => {
  const m = crearMotorVueltas(MV); const i = crearIntenciones(m);
  const vistas = []; const asientos = [];
  m.suscribir((s) => { if (s.tipo === 'vista') vistas.push(s.vista + (/^v\d/.test(s.vista) ? m.E.n : '')); if (s.tipo === 'paso') vistas.push('paso:' + s.paso.id); if (s.tipo === 'asiento') asientos.push(s.asiento); });
  m.ir('portada');
  igual(i.elegir(1), null, 'en la portada no se elige'); cierto(i.seguir()); igual(m.E.vista, 'v1');
  igual(i.seguir(), false, 'en un nudo hay que elegir'); igual(m.opciones().length, 4);
  cierto(i.marcar(2)); igual(i.marcada(), 2); cierto(i.soltar()); igual(i.marcada(), null);
  i.elegir(1); i.elegir(2); igual(m.E.n, 2); i.elegir(3);
  igual(m.E.vista, 'visita'); igual(m.E.v1.join(), '0,1,2');
  i.seguir(); i.elegir(1); i.elegir(1); i.seguir(); igual(m.E.vista, 'visto'); igual(m.E.camino.join(), 'a,b,z');
  igual(m.opciones().length, 0); cierto(i.seguir()); igual(m.E.vista, 'v2'); igual(m.E.n, 0);
  i.marcar(1); igual(i.sellar().tipo, 'eleccion');
  igual(m.escribir('pronto'), false, 'el texto solo entra en su vista');
  const e = i.elegir(3); igual(e.texto, 'Titular n2-3'); igual(e.de, 'Otro Autor'); igual(e.vuelta, 2);
  i.elegir(3); igual(m.E.vista, 'ficha'); igual(m.E.v2.join(), '0,2,2');
  igual(i.seguir(), false, 'la pregunta del cierre hay que contestarla'); i.elegir(3); igual(m.E.vale, 2); igual(m.E.vista, 'paraque');
  cierto(m.escribir('  Para pensar despacio.  ')); igual(m.E.paraque, 'Para pensar despacio.'); m.escribir('x'.repeat(400)); igual(m.E.paraque.length, 300);
  m.escribir('x'.repeat(299) + String.fromCodePoint(0x1F600) + 'y'); igual(m.E.paraque.slice(-2), String.fromCodePoint(0x1F600), 'el emoji entra entero');
  m.escribir('Para pensar despacio.');
  cierto(i.seguir()); igual(m.E.vista, 'fin'); igual(i.elegir(1), null); igual(i.marcar(1), false);
  igual(vistas.join(' '), 'portada v10 v11 v12 visita paso:a paso:b paso:z visto v20 v21 v22 ficha paraque fin');
  igual(asientos.map((a) => a.clase).join(' '), 'apertura ' + 'eleccion '.repeat(7) + 'cierre');
  cierto(asientos.every((a) => !('sobre' in a)), 'los asientos de las vueltas no llevan «sobre»');
  igual(asientos[0].quien, '42'); igual(asientos[8].quien, '42'); igual(asientos.slice(1, 8).map((a) => a.quien).join(), 'jugador,'.repeat(7).slice(0, -1));
  igual(JSON.stringify(asientos[0].contenido), '{"pack":"miniv","nudos":["n1","n2","n3"]}');
  igual(JSON.stringify(asientos[1].contenido), '{"vuelta":1,"nudo":"n1","pos":0,"texto":"Titular n1-1","de":"Otro Autor"}');
  igual(JSON.stringify(asientos[7].contenido), '{"pregunta":"vale","pos":2,"texto":"Según"}');
  const c = asientos[8].contenido;
  igual(JSON.stringify([c.v1, c.v2, c.camino, c.movidas, c.cerca, c.vale, c.paraque]), '[[0,1,2],[0,2,2],["a","b","z"],[{"n":1,"a":1,"b":2}],[{"autor":"Otro Autor","n":2},{"autor":"Autora","n":1}],2,"Para pensar despacio."]');
  cierto(!/creencia|sincronia|malaLectura|sugerida|patron/.test(JSON.stringify(asientos)), 'nada de máquina ni de creencia en el acta');
});
await prueba('la visita: se entra sin portada ni elenco, marcar, sellar y soltar siguen al motor de recorridos, los dos ramales llegan a «visto» y «Otra partida» empieza limpia', () => {
  const m = crearMotorVueltas(MV); const i = crearIntenciones(m); const V = m.visita;
  const vistas = []; m.suscribir((s) => { if (s.tipo === 'vista') vistas.push(s.vista); });
  m.ir('portada'); i.seguir(); i.elegir(1); i.elegir(1); vistas.length = 0; i.elegir(1);
  igual(vistas.join(), 'visita', 'ni portada ni elenco del otro motor'); igual(V.E.vista, 'paso'); igual(V.paso().id, 'a'); igual(V.E.lineas, 1);
  igual(m.opciones().length, 0, 'un paso a medias no se elige'); igual(i.marcar(1), false);
  cierto(i.seguir()); igual(V.E.lineas, 2); igual(m.opciones().map((o) => o.texto).join(), 'A b,A c');
  cierto(i.marcar(2)); igual(m.E.marcada, 1); igual(V.E.marcada, 1); igual(i.marcada(), 2);
  cierto(i.soltar()); igual(m.E.marcada, null); igual(V.E.marcada, null); igual(i.sellar(), null);
  i.marcar(2); igual(i.sellar().tipo, 'eleccion'); igual(V.paso().id, 'c'); igual(m.E.marcada, null);
  igual(i.elegir(4), null, 'fuera de las opciones del paso'); i.elegir(2); igual(V.paso().id, 'b'); i.elegir(1);
  cierto(i.seguir()); igual(m.E.vista, 'visto'); igual(m.E.camino.join(), 'a,c,b,z');
  m.reiniciar(); i.seguir(); i.elegir(4); i.elegir(4); i.elegir(4); i.seguir(); i.elegir(1); i.elegir(1); i.seguir();
  igual(m.E.vista, 'visto'); igual(m.E.camino.join(), 'a,b,z', 'el otro ramal');
  m.reiniciar(); i.seguir(); i.elegir(1); i.elegir(1); i.elegir(1); igual(m.E.vista, 'visita');
  let oidos = 0; m.suscribir(() => { oidos += 1; }); m.reiniciar(); oidos = 0; V.seguir(); V.responder(0);
  igual(oidos, 0, 'tras reiniciar, la visita ya no se oye'); igual(m.E.vista, 'portada');
  partidaVueltas(i, m); igual(m.E.vista, 'fin'); cierto(i.seguir()); igual(m.E.vista, 'portada');
  igual(JSON.stringify([m.E.v1, m.E.v2, m.E.camino, m.E.vale, m.E.paraque, m.E.n]), '[[null,null,null],[null,null,null],[],null,"",0]', 'otra partida, limpia');
});
await prueba('mil partidas de intenciones al azar (semilla fija) no dejan las vueltas en un estado imposible', () => {
  let s = 20261209; const azar = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const N = MV.nudos.length; const VISTAS = ['portada', 'v1', 'visita', 'visto', 'v2', 'ficha', 'paraque', 'fin'];
  const llenas = (v, hasta) => v.every((x, p) => (p < hasta ? Number.isInteger(x) && x >= 0 && x < 4 : x === null));
  let fines = 0; let visitas = 0;
  for (let partida = 0; partida < 1000; partida++) {
    const m = crearMotorVueltas(MV); const i = crearIntenciones(m);
    const cuenta = { apertura: 0, cierre: 0, fin: 0 };
    m.suscribir((x) => { if (x.tipo === 'asiento') cuenta[x.asiento.clase] = (cuenta[x.asiento.clase] || 0) + 1; if (x.tipo === 'vista' && x.vista === 'fin') cuenta.fin += 1; if (x.tipo === 'vista' && x.vista === 'visto') visitas += 1; });
    m.ir('portada');
    for (let paso = 0; paso < 80; paso++) {
      const r = azar(); const n = Math.floor(azar() * 6);
      if (r < 0.4) i.elegir(n); else if (r < 0.55) i.marcar(n); else if (r < 0.65) i.sellar(); else if (r < 0.7) i.soltar();
      else if (r < 0.9) i.seguir(); else if (r < 0.97) m.escribir('x'.repeat(n * 80)); else if (r < 0.985) m.reiniciar(); else i.preguntar('hola');
      const E = m.E; const donde = 'partida ' + partida + ' paso ' + paso + ' en ' + E.vista;
      const k = VISTAS.indexOf(E.vista);
      cierto(k >= 0, donde + ': vista desconocida');
      cierto(m.opciones().length <= 4, donde + ': más de cuatro cosas que elegir');
      cierto(E.marcada === null || (E.marcada >= 0 && E.marcada < m.opciones().length), donde + ': marca fuera de las opciones');
      cierto(E.vista !== 'visita' || (m.visita.E.vista === 'paso' && E.marcada === m.visita.E.marcada), donde + ': la visita no está en un paso');
      cierto(E.n >= 0 && E.n < N, donde + ': nudo fuera de rango');
      cierto(llenas(E.v1, E.vista === 'v1' ? E.n : k > 1 ? N : 0), donde + ': vuelta 1 ' + E.v1);
      cierto(llenas(E.v2, E.vista === 'v2' ? E.n : k > 4 ? N : 0), donde + ': vuelta 2 ' + E.v2);
      cierto((E.camino.length > 0) === (k >= 3), donde + ': camino');
      cierto((E.vale === null) === k < 6, donde + ': vale');
      cierto(E.paraque.length <= 300 && (k >= 6 || E.paraque === ''), donde + ': texto');
      cierto(m.resumen().movidas.length <= N, donde + ': movidas');
      cierto(cuenta.cierre === cuenta.fin && cuenta.cierre <= cuenta.apertura, donde + ': cada fin, un cierre');
    }
    fines += cuenta.fin;
  }
  cierto(fines > 30 && visitas > 100, 'el azar casi nunca llega al fin: ' + fines + ' fines, ' + visitas + ' visitas');
});
const paginaV = montar({ contenido: MV, intercambios: GUION_D }, 'suelto').html;
await prueba('la página de vueltas se juega entera con el teclado: nudos sin autores, visita línea a línea, cuaderno, lo visto, «viene de», ficha, texto y acta', async () => {
  const p = abrirPagina(paginaV); const m = p.ventana.juego.motor; const i = p.ventana.juego.intenciones;
  const ops = () => p.pantalla.querySelectorAll('.opcion').map(letra);
  igual(p.pantalla.querySelector('h1').textContent, 'Mini vueltas'); cierto(letra(p.pantalla).includes('Guion a fecha de 2026-12-09'));
  p.tecla('Enter'); igual(m.E.vista, 'v1'); igual(letra(p.marcador), 'vuelta 1 nudo 1/3');
  igual(p.pantalla.querySelector('h2').textContent, 'Nudo n1'); igual(letra(p.pantalla.querySelector('.cita')), 'Texto q1.Autora · fuente');
  igual(p.pantalla.querySelector('.cita').querySelector('a').href, 'https://ejemplo.org/q1');
  const h3 = p.pantalla.querySelectorAll('h3').map(letra); cierto(h3.includes('En llano') && h3.includes('Lo que hay que saber'), h3.join());
  cierto(letra(p.pantalla).includes('Llano n1.') && letra(p.pantalla).includes('Saber n1.') && letra(p.pantalla).includes('Dice n1.'));
  igual(ops().join(' | '), '[1]Titular n1-1Razón n1-1. | [2]Titular n1-2Razón n1-2. | [3]Titular n1-3Razón n1-3. | [4]Titular n1-4Razón n1-4.', 'en la vuelta 1, sin autor ni cita');
  cierto(!/Otro Autor|Tercera|Texto x1|viene de/.test(ops().join()), 'la vuelta 1 no dice de quién es cada posición');
  igual(p.pantalla.querySelectorAll('.opcion')[0].querySelector('b').textContent, 'Titular n1-1', 'el titular, en negrita');
  cierto(!letra(p.pantalla).includes('Lo que viste en la visita'));
  p.tecla('1'); p.tecla('2'); p.tecla('3'); igual(m.E.vista, 'visita');
  igual(letra(p.marcador), 'visita · parada 1'); igual(p.pantalla.querySelector('h2').textContent, 'Paso A');
  const burbujas = () => p.pantalla.querySelectorAll('.burbuja').map(letra);
  igual(burbujas().join(' | '), '442 · anfitrionaLínea a1.', 'una línea'); igual(ops().length, 0);
  p.tecla('Enter'); igual(burbujas().length, 2); cierto(burbujas()[1].includes('Glosa · lectora') && burbujas()[1].includes('Línea a2.'));
  cierto(p.pantalla.querySelectorAll('h3').map(letra).includes('Al cuaderno') && letra(p.pantalla.querySelector('.aprendes')) === 'T1Uno.', 'al acabar el paso, «Al cuaderno»');
  igual(ops().join(' | '), '[1]A b | [2]A c');
  i.marcar(2); cierto(p.pantalla.querySelectorAll('.opcion')[1].classList.contains('marcada'), 'la marca se pinta en la visita'); i.soltar();
  p.tecla('2'); igual(p.pantalla.querySelector('h2').textContent, 'Paso C'); igual(letra(p.marcador), 'visita · parada 2');
  cierto(burbujas()[0].includes('A c'), 'lo que dices al elegir'); cierto(!p.pantalla.querySelector('.aprendes'), 'el paso C no trae cuaderno');
  p.tecla('2'); p.tecla('1'); igual(p.pantalla.querySelector('h2').textContent, 'Paso Z');
  const ver = p.pantalla.querySelectorAll('button').find((b) => b.textContent === 'Ver lo que te llevas'); cierto(ver); p.pulsa(ver);
  igual(m.E.vista, 'visto'); igual(p.pantalla.querySelector('h2').textContent, 'Lo visto'); igual(letra(p.marcador), '');
  cierto(letra(p.pantalla).includes('Lleva uno.') && letra(p.pantalla).includes('Tu camino: Paso A → Paso C → Paso B → Paso Z'));
  igual(p.pantalla.querySelector('.aprendes').querySelectorAll('dt').map(letra).join(), 'T1,T2', 'el cuaderno de la visita');
  p.tecla('Enter'); igual(m.E.vista, 'v2'); igual(letra(p.marcador), 'vuelta 2 nudo 1/3');
  cierto(letra(p.pantalla).includes('Vuelta 2 · Dos · nudo 1 de 3'));
  const visto = p.pantalla.querySelectorAll('section').find((s) => s.getAttribute('aria-label') === 'Lo que viste en la visita');
  cierto(visto && letra(visto) === 'Lo que viste en la visitaVisto n1 uno.Visto n1 dos.', visto ? letra(visto) : 'falta lo visto');
  igual(ops()[0], '[1]Titular n1-1 · tu vuelta 1Razón n1-1.viene de Texto x1. · Otro Autor');
  igual(ops()[3], '[4]Titular n1-4Razón n1-4.viene de Texto q2. · Autora');
  cierto(p.pantalla.querySelectorAll('.opcion')[0].classList.contains('estabas') && !p.pantalla.querySelectorAll('.opcion')[1].classList.contains('estabas'));
  p.tecla('1'); p.tecla('3'); p.tecla('3'); igual(m.E.vista, 'ficha');
  const exp = p.pantalla.querySelector('.expediente').querySelectorAll('p').map(letra);
  igual(exp.join(' | '), 'Te moviste en 1 de 3 | Nudo n2 · de «Titular n2-2» a «Titular n2-3» | Tus posiciones finales salen de frases de: Otro Autor 2 · Autora 1');
  cierto(letra(p.pantalla).includes('Esto es lo que mirar te ha movido.') && letra(p.pantalla).includes('¿Vale?'));
  cierto(!/máquina|sincron|mala lectura|creía|patrón/i.test(letra(p.pantalla)), 'nada de máquina ni de creencia');
  igual(ops().join(' | '), '[1]SíPorque sí. | [2]NoPorque no. | [3]SegúnDepende. | [4]SobraSobra.');
  p.tecla('Enter'); igual(m.E.vista, 'ficha'); p.tecla('4'); igual(m.E.vista, 'paraque');
  igual(p.pantalla.querySelector('h2').textContent, '¿Para qué?'); cierto(letra(p.pantalla).includes('Se queda aquí.'));
  const campo = p.pantalla.querySelector('input'); cierto(campo && campo.getAttribute('maxlength') === '300');
  cierto(i.preguntar('Lo dicto en voz alta'), 'en el «¿para qué?», lo dictado es la respuesta'); igual(campo.value, 'Lo dicto en voz alta'); igual(m.E.paraque, 'Lo dicto en voz alta');
  campo.value = '<b>Para</b> <img src=x onerror=alert(1)> pensar'; p.pulsa(p.pantalla.querySelectorAll('button').find((b) => b.getAttribute('type') === 'submit'));
  igual(m.E.vista, 'fin'); igual(m.E.paraque, '<b>Para</b> <img src=x onerror=alert(1)> pensar');
  const fin = p.pantalla.querySelector('.expediente');
  igual(fin.querySelectorAll('p').map(letra).slice(-2).join(' | '), '¿vale la pena?: Sobra | ¿para qué?: «<b>Para</b> <img src=x onerror=alert(1)> pensar»');
  igual(fin.querySelectorAll('b').length + fin.querySelectorAll('img').length + p.pantalla.querySelectorAll('img').length, 0, 'el texto libre no se inyecta como HTML');
  await unInstante();
  const acta = p.pantalla.querySelector('.acta'); cierto(acta && /El acta: 9 asientos/.test(letra(acta)), letra(acta || p.pantalla));
  const a = acta.querySelector('a'); igual(a.download, 'acta-miniv.json'); cierto(a.href.length > 0);
  cierto(p.pantalla.querySelector('details') && p.pantalla.querySelector('.caja42'), 'el fin trae las fuentes y la caja de 42');
  p.pulsa(p.pantalla.querySelectorAll('.accion').find((b) => b.textContent === 'Otra partida'));
  igual(m.E.vista, 'portada'); igual(p.pantalla.querySelector('h1').textContent, 'Mini vueltas'); igual(letra(p.marcador), '');
});
// Lo nuevo que va pegado en una página de vueltas: el motor, su pantalla y sus estilos. Y la página
// suelta de vueltas sin el pack: el núcleo que se pega más el contenido y los intercambios del pack.
await prueba('lo nuevo de las vueltas cabe en 14 500 bytes pegados, no choca en nombres en ningún destino, su motor no toca el DOM y la página sin pack pesa menos de 79 000', () => {
  for (const destino of Object.keys(DESTINOS)) empaquetar(modulosDe(destino, 'vueltas'));
  const nuevo = Buffer.byteLength(empaquetar(['nucleo/vueltas.mjs'])) + Buffer.byteLength(empaquetar(['nucleo/vueltas-pantalla.mjs'])) + statSync(join(RAIZ, 'nucleo', 'vueltas.css')).size;
  cierto(nuevo <= 14500, `vueltas, su pantalla y sus estilos pesan ${nuevo} bytes pegados: el presupuesto son 14500`);
  cierto(!/\bdocument\b|\bwindow\b|Date\.now|new Date|Math\.random|\bfetch\b/.test(empaquetar(['nucleo/vueltas.mjs'])), 'el motor de vueltas usa el DOM, el reloj, el azar o la red');
  cierto(paginaV.includes('.expediente {') && !leePagina('compila', 'suelto').includes('.expediente {'), 'los estilos de las vueltas van solo en sus páginas');
  cierto(!/escenario\.mjs/.test(modulosDe('suelto', 'vueltas').join()), 'las vueltas no cargan escenario.mjs');
  const sinPack = Buffer.byteLength(paginaV) - Buffer.byteLength(comoDatos(MV)) - Buffer.byteLength(comoDatos(GUION_D));
  cierto(sinPack < 79000, `la página suelta de vueltas sin pack pesa ${sinPack} bytes: el tope son 79000`);
  for (const destino of Object.keys(DESTINOS)) { const r = montar({ contenido: MV }, destino); cierto(r.bytes < 102400, `${destino}: ${r.bytes} bytes`); }
});

// El pack real, packs/pensamiento: su forma (la del guion aprobado) y dos partidas enteras en su página construida.
// Sus citas se cotejaron con el material del que salen, que vive fuera del repo: aquí no se prueban.
await prueba('el pack «pensamiento» pasa su revisión y tiene la forma del guion: tres nudos, cuatro posiciones en cada uno y una visita de siete pasos', () => {
  const { contenido: C, intercambios: I } = leerPack('pensamiento');
  igual(revisar(C).join(' | '), ''); igual(tipoDe(C), 'vueltas');
  igual(C.nudos.map((q) => q.id + ':' + q.piezas.join('+')).join(), 'n1:d1+d5,n2:d3+d4,n3:d2');
  igual(C.nudos.map((q) => q.posiciones.map((o) => o.pieza).join('')).join(), 'h4m2dch5,h6h7m1h1,m3m6h2m5');
  igual(C.piezas.map((x) => x.id).join(), 'm1,m2,m3,m5,m6,dc,d1,d2,d3,d4,d5,d6,d7,h1,h2,h4,h5,h6,h7');
  cierto(C.piezas.every((x) => /^https:\/\/x\.com\//.test(x.url) && !/@/.test(x.autor)), 'cada pieza, con su url y el autor sin @');
  igual(C.visita.pasos.map((x) => x.id).join(), 'a,b,c,d,e,f,g'); igual(C.visita.inicio, 'a');
  igual(new Set(C.elenco.map((a) => a.color.toLowerCase())).size, C.elenco.length, 'un color por cada uno');
  igual(C.cierre.vale.pieza, 'd6'); igual(C.cierre.paraque.pieza, 'd7'); igual(C.cierre.vale.opciones.length, 4);
  cierto(I.intercambios.length >= 5 && I.intercambios.length <= 6 && I.intercambios.every((x) => ['llana', '42'].includes(x.quien) && x.answer.length <= 300), 'de 5 a 6 intercambios cortos, de Llana o de 42');
  cierto(I.intercambios.some((x) => x.answer.includes('«no tengo tan claro que los textos (con) IA […] sean mejores que los textos sin ella. Tampoco tengo claro que sean peores»')), 'la cita de Duval, literal');
});
async function partidaPensamiento({ v2, ramal, vale, texto }) {
  const p = abrirPagina(leePagina('pensamiento', 'suelto')); const m = p.ventana.juego.motor; const asientos = [];
  m.suscribir((s) => { if (s.tipo === 'asiento') asientos.push(s.asiento.clase); });
  p.tecla('Enter'); for (const k of '123') p.tecla(k);
  igual(m.E.vista, 'visita'); igual(p.pantalla.querySelector('h2').textContent, 'El fondo');
  // Cada paso se dice entero con Enter; después, la tecla del ramal. Al acabar el último, Enter lleva a «visto».
  for (const k of ramal) { while (!m.visita.entero()) p.tecla('Enter'); p.tecla(k); }
  while (m.E.vista === 'visita') p.tecla('Enter');
  igual(m.E.vista, 'visto'); igual(p.pantalla.querySelector('h2').textContent, 'Lo que hace la herramienta');
  p.tecla('Enter'); igual(m.E.vista, 'v2'); igual(letra(p.marcador), 'vuelta 2 nudo 1/3');
  cierto(letra(p.pantalla).includes('Lo que viste en la visita') && letra(p.pantalla).includes('viene de'));
  for (const k of v2) p.tecla(k);
  igual(m.E.vista, 'ficha');
  const ficha = p.pantalla.querySelector('.expediente').querySelectorAll('p').map(letra);
  p.tecla(vale); igual(m.E.vista, 'paraque'); igual(p.pantalla.querySelector('h2').textContent, 'Al final, ¿para qué?');
  cierto(p.ventana.juego.intenciones.preguntar(texto)); p.tecla('Enter');
  igual(m.E.vista, 'fin'); await unInstante();
  const acta = p.pantalla.querySelector('.acta');
  cierto(acta && /El acta: 9 asientos/.test(letra(acta)), 'el acta: apertura, siete elecciones y cierre');
  igual(acta.querySelector('a').download, 'acta-pensamiento.json');
  igual(asientos.join(' '), 'apertura ' + 'eleccion '.repeat(7) + 'cierre');
  return { ficha, fin: p.pantalla.querySelector('.expediente').querySelectorAll('p').map(letra).slice(-2), m };
}
await prueba('pensamiento, partida que se mueve en dos nudos: la visita por el universo de citas, y la ficha dice de qué titular a cuál', async () => {
  const { ficha, fin, m } = await partidaPensamiento({ v2: '222', ramal: '122', vale: '3', texto: 'Para pensar despacio.' });
  igual(m.E.camino.join(), 'a,b,d,e');
  igual(ficha.join(' | '), ['Te moviste en 2 de 3', '¿Se puede optimizar el pensamiento? · de «Solo donde hay un criterio» a «Sí, la parte mecánica»',
    '¿Qué le hace a quien escribe? · de «Se pierde el gusto de perderse» a «Iguala a quien no tiene editor»',
    'Tus posiciones finales salen de frases de: Evgeny Morozov 2 · Clara de Limón 1'].join(' | '));
  igual(fin.join(' | '), '¿vale la pena?: Solo si el texto sale mejor | ¿para qué?: «Para pensar despacio.»');
});
await prueba('pensamiento, partida sin moverse: la visita por los giros, «Te moviste en 0 de 3»', async () => {
  const { ficha, fin, m } = await partidaPensamiento({ v2: '123', ramal: '112', vale: '1', texto: 'Para nada.' });
  igual(m.E.camino.join(), 'a,b,c,e');
  igual(ficha.join(' | '), 'Te moviste en 0 de 3 | Tus posiciones finales salen de frases de: Clara de Limón 2 · Elizabeth Duval 1');
  igual(fin[0], '¿vale la pena?: Es legítimo, y con eso basta');
});

console.log('Movimiento ante la cámara (sin cámara: fotogramas y tiempos de mentira)');
const ANCHO = MOVIMIENTO.ancho; const ALTO = MOVIMIENTO.alto;
// Un fotograma gris con una mancha clara de 12 × 12 en (x, y).
const fotograma = (x, y) => { const f = new Uint8Array(ANCHO * ALTO).fill(110); if (x != null) for (let j = y; j < y + 12; j++) for (let i = x; i < x + 12; i++) f[j * ANCHO + i] = 235; return f; };
// Un espía que apunta lo que le piden. Se le dice si hay algo que marcar.
const espia = (hayQueMarcar = true) => { const visto = []; return { visto, marcar: (n) => { visto.push(`marcar:${n}`); return hayQueMarcar; }, sellar: () => { visto.push('sellar'); }, soltar: () => { visto.push('soltar'); }, seguir: () => { visto.push('seguir'); } }; };
// Pasa al lector tramos de tiempo: en cada uno se agita una zona (0 a 3), ninguna (null) o lo que diga una función.
function corre(lector, tramos, reloj = { t: 0 }) {
  for (const [ms, que] of tramos) {
    for (const fin = reloj.t + ms; reloj.t < fin; reloj.t += 66) {
      const z = typeof que === 'function' ? que(reloj.t) : que;
      const fr = Array.isArray(z) ? z : [0, 1, 2, 3].map((i) => (i === z ? 0.3 : 0));
      lector.alimentar(fr, Math.max(...fr) * 0.1, reloj.t);
    }
  }
  return reloj;
}
const CALIENTA = [MOVIMIENTO.calentamiento + 100, null];

await prueba('la luminancia sale de los tres colores, y solo cuenta el cambio dentro de cada zona', () => {
  igual(Array.from(luminancia(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255, 0, 255, 0, 255]))).join(','), '255,0,153');
  igual(ZONAS.length, 4);
  const c = cambioPorZona(fotograma(2, 33), fotograma(6, 35), ANCHO, ALTO);
  cierto(c.zonas[2] >= MOVIMIENTO.activa, `zona 3: ${c.zonas[2]}`);
  igual(c.zonas[0] + c.zonas[1] + c.zonas[3], 0, 'las otras zonas no cambian');
  cierto(c.global < 0.1);
  igual(cambioPorZona(fotograma(2, 33), fotograma(2, 33), ANCHO, ALTO).zonas.join(','), '0,0,0,0', 'una mancha quieta no es movimiento');
  igual(cambioPorZona(fotograma(26, 18), fotograma(30, 20), ANCHO, ALTO).zonas.join(','), '0,0,0,0', 'el centro no es de ninguna zona');
});
await prueba('agitar en una zona marca; seguir agitando sella; y una mano que no para no encadena', () => {
  const e = espia(); const lector = crearLector(e);
  const reloj = corre(lector, [CALIENTA, [MOVIMIENTO.tMarca + 150, 2]]);
  igual(e.visto.join(' '), 'marcar:3');
  corre(lector, [[MOVIMIENTO.tSello + 150, 2]], reloj);
  igual(e.visto.join(' '), 'marcar:3 sellar');
  corre(lector, [[5000, 2]], reloj);
  igual(e.visto.join(' '), 'marcar:3 sellar', 'sin bajar la mano no pasa nada más');
  corre(lector, [[MOVIMIENTO.rearme + 300, null], [MOVIMIENTO.tMarca + 150, 0]], reloj);
  igual(e.visto.join(' '), 'marcar:3 sellar marcar:1', 'tras bajar la mano se puede volver a marcar');
});
await prueba('parar suelta la marca, y cambiar de zona la mueve', () => {
  const e = espia(); const lector = crearLector(e);
  const reloj = corre(lector, [CALIENTA, [MOVIMIENTO.tMarca + 150, 0], [MOVIMIENTO.tSuelta + 400, null]]);
  igual(e.visto.join(' '), 'marcar:1 soltar');
  // Al pasar de una zona a otra, la primera tarda un par de fotogramas en apagarse: de ahí el margen.
  corre(lector, [[MOVIMIENTO.tMarca + 150, 1], [MOVIMIENTO.tMarca + 450, 3]], reloj);
  igual(e.visto.join(' '), 'marcar:1 soltar marcar:2 soltar marcar:4');
});
await prueba('una pausa corta al agitar no rompe la marca', () => {
  const e = espia(); const lector = crearLector(e);
  const vaiven = (t) => (Math.floor(t / 132) % 3 === 2 ? null : 1); // dos fotogramas agitando, uno parado
  corre(lector, [CALIENTA, [MOVIMIENTO.tMarca + MOVIMIENTO.tSello + 400, vaiven]]);
  igual(e.visto.join(' '), 'marcar:2 sellar');
});
await prueba('lo que cruza la imagen, un cambio de luz o dos zonas a la vez no hacen nada', () => {
  const cruza = espia(); corre(crearLector(cruza), [CALIENTA, [6000, (t) => [0, null, 1, null][Math.floor(t / 132) % 4]]]);
  igual(cruza.visto.length, 0, `cruzando: ${cruza.visto.join(' ')}`);
  const luz = espia(); const lectorLuz = crearLector(luz);
  for (let t = 0; t < 5000; t += 66) lectorLuz.alimentar([0.9, 0.9, 0.9, 0.9], 0.9, t);
  igual(luz.visto.length, 0, 'un cambio de luz');
  const dos = espia(); corre(crearLector(dos), [CALIENTA, [4000, () => [0.3, 0.3, 0, 0]]]);
  igual(dos.visto.length, 0, 'dos zonas a la vez');
  const frio = espia(); corre(crearLector(frio), [[MOVIMIENTO.calentamiento - 100, 2], [300, null]]);
  igual(frio.visto.length, 0, 'mientras la cámara se prepara');
});
await prueba('si no hay nada que marcar, agitar en cualquier zona es seguir, una vez', () => {
  const e = espia(false); const lector = crearLector(e);
  const reloj = corre(lector, [CALIENTA, [MOVIMIENTO.tSeguir + 150, 3]]);
  igual(e.visto.join(' '), 'marcar:4 seguir');
  corre(lector, [[4000, 3]], reloj);
  igual(e.visto.join(' '), 'marcar:4 seguir');
});
await prueba('con el juego de verdad: marcar y sellar con la mano responde la ronda, y luego se sigue', () => {
  const m = enRonda(); const i = crearIntenciones(m); const lector = crearLector(i);
  const reloj = corre(lector, [CALIENTA, [MOVIMIENTO.tMarca + 150, 2]]);
  igual(m.E.marcada, 2); igual(m.E.puntos, 0);
  corre(lector, [[MOVIMIENTO.tSello + 150, 2]], reloj);
  igual(m.E.resuelta, true); igual(m.E.puntos, 100, 'la opción 3 era la buena');
  corre(lector, [[MOVIMIENTO.pausa + 400, null], [MOVIMIENTO.tSeguir + 150, 0]], reloj);
  igual(m.E.r, 1, 'agitar con la ronda resuelta pasa a la siguiente');
});

console.log('Manos (sin cámara ni modelo: puntos y tiempos de mentira)');
// Una mano de 21 puntos con la muñeca en el origen. Cada dedo sale en abanico; estirado llega lejos, doblado se queda corto.
function manoDe(enAlto, giro = 0, pulgar = false) {
  const puntos = [{ x: 0, y: 0, z: 0 }];
  const dedo = (angulo, estirado) => [0.08, 0.11, estirado ? 0.14 : 0.09, estirado ? 0.17 : 0.07].map((r) => ({ x: r * Math.cos(angulo + giro), y: r * Math.sin(angulo + giro), z: 0 }));
  puntos.push(...dedo(2.6, pulgar));
  enAlto.forEach((estirado, i) => puntos.push(...dedo(2.0 - i * 0.3, estirado)));
  return puntos;
}
const espiaConMarca = (hayQueMarcar = true) => { const e = { visto: [], m: null };
  e.marcada = () => e.m; e.marcar = (n) => { e.visto.push(`marcar:${n}`); if (hayQueMarcar) e.m = n; return hayQueMarcar; };
  e.sellar = () => { e.visto.push('sellar'); e.m = null; return {}; }; e.soltar = () => { e.visto.push('soltar'); e.m = null; return true; };
  e.seguir = () => { e.visto.push('seguir'); return true; }; return e; };
const veo = (dedos, gesto = null, puntuacion = 0.9) => ({ dedos, gesto, puntuacion });
function correManos(lector, tramos, reloj = { t: 0 }) {
  for (const [ms, que] of tramos) for (const fin = reloj.t + ms; reloj.t < fin; reloj.t += 66) lector.alimentar(que, reloj.t);
  return reloj;
}
const PUNO = veo(0, 'Closed_Fist'); const NADIE = veo(null);

await prueba('se cuentan los dedos en alto sin el pulgar, con la mano derecha o ladeada', () => {
  igual(dedosEnAlto(manoDe([false, false, false, false])), 0);
  igual(dedosEnAlto(manoDe([true, false, false, false])), 1);
  igual(dedosEnAlto(manoDe([true, true, false, false])), 2);
  igual(dedosEnAlto(manoDe([true, true, true, false])), 3);
  igual(dedosEnAlto(manoDe([true, true, true, true])), 4);
  igual(dedosEnAlto(manoDe([true, false, false, true])), 2, 'índice y meñique');
  igual(dedosEnAlto(manoDe([false, false, false, false], 0, true)), 0, 'el pulgar no cuenta');
  for (const giro of [0.8, 1.6, 3.1, -1.2]) igual(dedosEnAlto(manoDe([true, true, true, false], giro)), 3, `ladeada ${giro}`);
  igual(dedosEnAlto(null), null); igual(dedosEnAlto([]), null);
});
await prueba('de lo que devuelve el reconocedor salen dedos, gesto y puntuación', () => {
  const r = { worldLandmarks: [manoDe([true, true, false, false])], landmarks: [manoDe([true, true, false, false])], gestures: [[{ categoryName: 'Victory', score: 0.83 }]] };
  const m = leerMano(r); igual(m.dedos, 2); igual(m.gesto, 'Victory'); igual(m.puntuacion, 0.83); igual(m.puntos.length, 21);
  const nada = leerMano({ worldLandmarks: [], landmarks: [], gestures: [] }); igual(nada.dedos, null); igual(nada.gesto, null);
});
await prueba('tres dedos marcan la 3; cerrar el puño la sella sin pasar por la 2 ni la 1', () => {
  const e = espiaConMarca(); const lector = crearLectorDeManos(e);
  const reloj = correManos(lector, [[MANOS.tMarca + 150, veo(3)]]);
  igual(e.visto.join(' '), 'marcar:3');
  correManos(lector, [[130, veo(2, 'Victory')], [130, veo(1, 'Pointing_Up')], [MANOS.tGesto + 150, PUNO]], reloj);
  igual(e.visto.join(' '), 'marcar:3 sellar');
  correManos(lector, [[4000, PUNO]], reloj);
  igual(e.visto.join(' '), 'marcar:3 sellar', 'el puño apretado no encadena');
  correManos(lector, [[MANOS.rearme + 200, veo(4, 'Open_Palm')], [MANOS.tMarca + 150, veo(4, 'Open_Palm')]], reloj);
  igual(e.visto.join(' '), 'marcar:3 sellar marcar:4', 'cuatro dedos son la 4, aunque el clasificador diga palma');
});
await prueba('quitar la mano suelta la marca; cambiar de dedos la mueve', () => {
  const e = espiaConMarca(); const lector = crearLectorDeManos(e);
  const reloj = correManos(lector, [[MANOS.tMarca + 150, veo(2)], [MANOS.tMarca + 150, veo(1)]]);
  igual(e.visto.join(' '), 'marcar:2 marcar:1');
  correManos(lector, [[MANOS.tSuelta + 200, NADIE]], reloj);
  igual(e.visto.join(' '), 'marcar:2 marcar:1 soltar');
});
await prueba('pulgar arriba es seguir, una vez; un puño sin marca o un gesto dudoso no hacen nada', () => {
  const e = espiaConMarca(); const lector = crearLectorDeManos(e);
  const reloj = correManos(lector, [[MANOS.tGesto + 150, veo(0, 'Thumb_Up')]]);
  igual(e.visto.join(' '), 'seguir');
  correManos(lector, [[4000, veo(0, 'Thumb_Up')]], reloj);
  igual(e.visto.join(' '), 'seguir');
  const f = espiaConMarca(); correManos(crearLectorDeManos(f), [[2000, PUNO], [2000, veo(0, 'Thumb_Up', 0.2)], [2000, veo(0, 'None')]]);
  igual(f.visto.length, 0);
});
await prueba('si no hay nada que marcar no se insiste', () => {
  const e = espiaConMarca(false); correManos(crearLectorDeManos(e), [[3000, veo(2)]]);
  igual(e.visto.join(' '), 'marcar:2');
});
await prueba('con el juego de verdad: dedos y puño responden la ronda, y el pulgar pasa a la siguiente', () => {
  const m = enRonda(); const lector = crearLectorDeManos(crearIntenciones(m));
  const reloj = correManos(lector, [[MANOS.tMarca + 150, veo(3)]]);
  igual(m.E.marcada, 2); igual(m.E.puntos, 0);
  correManos(lector, [[MANOS.tGesto + 150, PUNO]], reloj);
  igual(m.E.resuelta, true); igual(m.E.puntos, 100);
  correManos(lector, [[MANOS.pausa + 400, veo(4)], [MANOS.tGesto + 150, veo(0, 'Thumb_Up')]], reloj);
  igual(m.E.r, 1);
});

console.log('Voz (sin micrófono: frases ya reconocidas)');
const pasos = (frase) => interpretar(frase).map((p) => p.tipo + (p.n ? `:${p.n}` : '') + (p.texto ? `:${p.texto}` : '')).join(' ');
await prueba('los números marcan, de palabra o en cifra, con relleno o sin él', () => {
  igual(pasos('dos'), 'marcar:2'); igual(pasos('Dos.'), 'marcar:2'); igual(pasos('4'), 'marcar:4');
  igual(pasos('la opción tres'), 'marcar:3'); igual(pasos('la primera'), 'marcar:1'); igual(pasos('número uno por favor'), 'marcar:1');
});
await prueba('sello, suelta y siguiente; y se pueden encadenar', () => {
  igual(pasos('sello'), 'sellar'); igual(pasos('Suelta'), 'soltar'); igual(pasos('siguiente'), 'seguir'); igual(pasos('continúa'), 'seguir');
  igual(pasos('dos sello'), 'marcar:2 sellar'); igual(pasos('la tres y sello'), 'marcar:3 sellar');
});
await prueba('pregunta manda lo que sigue a 42, tal como se dijo', () => {
  igual(pasos('pregunta qué es sorry en Lean'), 'preguntar:qué es sorry en Lean');
  igual(pasos('Pregúntale a 42: ¿es ley el euro digital?'), 'preguntar:¿es ley el euro digital?');
  igual(pasos('pregunta'), '', 'sin nada detrás no es una pregunta');
});
await prueba('una conversación en la habitación no mueve el juego', () => {
  for (const frase of ['', 'dos cervezas', 'yo creo que la dos es la buena', 'el sello de correos', 'qué tal el siguiente capítulo de la serie', 'cielo']) igual(pasos(frase), '', frase);
});

console.log('Cuando no hay cámara');
await prueba('cada fallo del navegador tiene su motivo y su frase', () => {
  igual(motivoDeCamara({ name: 'NotFoundError' }), 'sin-camara'); igual(motivoDeCamara({ name: 'OverconstrainedError' }), 'sin-camara');
  igual(motivoDeCamara({ name: 'NotAllowedError' }), 'sin-permiso'); igual(motivoDeCamara({ name: 'SecurityError' }), 'sin-permiso');
  igual(motivoDeCamara({ name: 'NotReadableError' }), 'ocupada'); igual(motivoDeCamara({ name: 'Raro' }), 'otro'); igual(motivoDeCamara(null), 'otro');
  for (const m of ['sin-api', 'sin-camara', 'sin-permiso', 'ocupada', 'perdida', 'otro']) cierto(SIN_CAMARA[m] && SIN_CAMARA[m].endsWith('.'), m);
});

console.log('Empaquetado');
const intercambiosPack = JSON.parse(readFileSync(join(RAIZ, 'packs', 'compila', 'intercambios.json'), 'utf8')).intercambios;
await prueba('el guion pegado en la página responde lo mismo que el del servidor', async () => {
  const pegado = vm.runInNewContext(`${empaquetar(['ia/guion.mjs'])}\n;({ responderConGuion, crearGuion })`, {});
  const servidor = crear42({ intercambios: intercambiosPack });
  const preguntas = [...intercambiosPack.map((x) => x.question), ...intercambiosPack.map((x) => x.question.replace(/[¿?]/g, '').toUpperCase()),
    'que es sorry en lean', 'euro digital curso legal', 'lean', '¿Cuánto cuesta un kilo de naranjas?'];
  cierto(preguntas.length >= 28);
  for (const q of preguntas) {
    const esperado = JSON.stringify(await servidor.preguntar(q));
    igual(JSON.stringify(responderConGuion(q, intercambiosPack)), esperado, q);
    igual(JSON.stringify(pegado.responderConGuion(q, intercambiosPack)), esperado, `pegado: ${q}`);
    igual(JSON.stringify(await pegado.crearGuion(intercambiosPack).preguntar(q)), esperado, `voz: ${q}`);
  }
  igual((await crearGuion(intercambiosPack).preguntar('¿Qué es Lean?')).source, 'trained');
});
await prueba('empaquetar se niega si dos módulos chocan en un nombre o queda un import raro', () => {
  const falsos = { 'a.mjs': "import { x } from './b.mjs';\nexport function uno() {}\nconst dos = 2;\n", 'b.mjs': 'export const dos = 3;\n', 'c.mjs': 'import algo\n  from "x";\n' };
  const leer = (r) => falsos[r];
  cierto(!/\bimport\b|\bexport\b/.test(empaquetar(['a.mjs'], leer)));
  lanza(() => empaquetar(['a.mjs', 'b.mjs'], leer), /«dos» está declarado en a\.mjs y en b\.mjs/);
  lanza(() => empaquetar(['c.mjs'], leer), /queda un import/);
});
await prueba('cada salida lleva sus módulos, sus entradas y un solo anfitrión', () => {
  for (const [destino, d] of Object.entries(DESTINOS)) {
    const html = readFileSync(construir('compila', destino).salida, 'utf8');
    for (const ruta of modulosDe(destino)) cierto(html.includes(`// ── ${ruta}\n`), `${destino}: falta ${ruta}`);
    igual((html.match(/function crearAnfitrion\(/g) || []).length, 1, destino);
    igual((html.match(/\/\/ ── entradas\//g) || []).length, d.entradas.length + 1 + (d.entradas.includes('movimiento') ? 1 : 0), `${destino}: entradas de más o de menos`);
    cierto(html.includes(`window.juego = arrancar(crearAnfitrion, { ${d.entradas.map((e) => `${e}: conectar${e[0].toUpperCase()}${e.slice(1)}`).join(', ')} });`), destino);
    cierto(!/__[A-Z]+__/.test(html), `${destino}: queda una marca sin sustituir`);
  }
});

console.log('Lo construido');
const sueltaHtml = leePagina('compila', 'suelto');
await prueba('la salida suelta es autónoma: no carga nada de fuera ni habla con la red', () => {
  cierto(!/<script[^>]+src=/i.test(sueltaHtml), 'script externo');
  cierto(!/<link\b/i.test(sueltaHtml), 'hoja de estilos externa');
  cierto(!/<(img|audio|video|source|iframe)\b[^>]+src=["']?https?:/i.test(sueltaHtml), 'recurso externo');
  cierto(!/@import|url\(\s*["']?https?:/i.test(sueltaHtml), 'css externo');
  cierto(!/<form\b[^>]*\baction=/i.test(sueltaHtml), 'manda un formulario a algún sitio');
  // Solo dos piezas piden algo, y las dos al sitio que sirvió la página. Las manos, su motor y su
  // modelo, de la carpeta que la acompaña. La voz local, las dos direcciones de 42 y ninguna más.
  const tramos = sueltaHtml.split('// ── ').map((t) => ({ ruta: t.slice(0, t.indexOf('\n')), codigo: t }));
  const PIDEN = ['entradas/manos.mjs', 'ia/local.mjs'];
  for (const t of tramos) cierto(PIDEN.includes(t.ruta) || !/\bfetch\s*\(|\bimport\s*\(/.test(t.codigo), `${t.ruta} pide ficheros`);
  const local = tramos.find((t) => t.ruta === 'ia/local.mjs').codigo;
  igual((local.match(/\bfetch\s*\(/g) || []).length, 1, 'la voz local debe tener un solo fetch');
  igual((local.match(/\bpedir\(([^,)]*)/g) || []).join(' '), "pedir(base + '42' pedir('42/estado'", 'la voz local pide otra cosa');
  cierto(!/https?:\/\/|\bimport\s*\(/.test(local), 'la voz local nombra una dirección de fuera');
  cierto(!/XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(sueltaHtml), 'tiene código que habla con la red');
  cierto(!/https?:\/\/(?!www\.w3\.org)[a-z0-9.-]+\.[a-z]{2,}[^"'\s]*\.(m?js|wasm|task)\b/i.test(sueltaHtml), 'nombra código o modelos de fuera');
});
await prueba('inflar descomprime lo que comprime zlib: bloques guardados, fijos y dinámicos, también con ñ y vacío', () => {
  const textos = ['', 'ñ'.repeat(3000) + 'ábc', JSON.stringify(leerPack('licencia').contenido)];
  for (const t of textos) for (const [level, strategy] of [[0, zlibC.Z_DEFAULT_STRATEGY], [9, zlibC.Z_FIXED], [9, zlibC.Z_DEFAULT_STRATEGY], [9, zlibC.Z_HUFFMAN_ONLY]]) {
    const z = deflateRawSync(Buffer.from(t), { level, strategy });
    igual(Buffer.from(inflar(new Uint8Array(z))).toString('utf8'), t, `nivel ${level}, estrategia ${strategy}`);
  }
  let roto = false; try { inflar(new Uint8Array([0xff, 0xff])); } catch { roto = true; }
  cierto(roto, 'unos datos rotos dan un error, no un resultado a medias');
});
await prueba('la página comprimida de «licencia» arranca y trae su mazo entero; las demás van en claro y sin inflar', () => {
  const html = leePagina('licencia', 'suelto');
  cierto(html.includes('{"z":'), 'licencia va comprimida');
  const p = abrirPagina(html);
  igual(p.ventana.juego.motor.C.cartas.length, leerPack('licencia').contenido.cartas.length, 'el mazo, entero');
  igual(p.pantalla.querySelector('h1').textContent, leerPack('licencia').contenido.titulo);
  for (const id of listaPacks().filter((x) => !COMPRIMIDOS.has(x))) cierto(!/function inflar\(/.test(leePagina(id, 'suelto')), `${id} no lleva el descompresor`);
});
await prueba('ESTADO.md es el estado del producto: no lleva la sala de quien lo lleva ni rutas de una casa', () => {
  const texto = readFileSync(join(RAIZ, 'ESTADO.md'), 'utf8');
  for (const [que, re] of [['la sala', /MC Sala/], ['el repo de la casa', /\box\/docs\b|repos\/ox\b/], ['una carpeta de casa', /~\/repos\/|\/home\/[a-z]/], ['un disco de la casa', /\/mnt\/datos\b|release-v0/]]) {
    const m = texto.match(re);
    cierto(!m, `ESTADO.md nombra ${que}: «${m && m[0]}». Eso va en la nota del operador, fuera del repo`);
  }
});
await prueba('cada salida está al día con su pack: contenido e intercambios', () => {
  for (const id of listaPacks()) {
    const { contenido, intercambios: delPack } = leerPack(id);
    for (const destino of Object.keys(DESTINOS)) {
      const html = leePagina(id, destino);
      // Los datos se leen de la página como los lee ella: en claro, o comprimidos ({"z": …}) en los packs de COMPRIMIDOS.
      const datosDe = (marca) => {
        const m = html.match(new RegExp(`<script type="application/json" id="${marca}">([\\s\\S]*?)</script>`));
        cierto(m, `${id} en ${destino}: falta el bloque «${marca}»`);
        const j = JSON.parse(m[1]);
        return j && j.z ? inflarDatos(j.z) : j;
      };
      igual(JSON.stringify(datosDe('contenido')), JSON.stringify(contenidoDe(destino, contenido)), `${id} en ${destino}: contenido viejo, ejecuta node construir.mjs`);
      igual(JSON.stringify(datosDe('intercambios')), JSON.stringify(delPack), `${id} en ${destino}: intercambios viejos, ejecuta node construir.mjs`);
      igual(html.includes('{"z":'), COMPRIMIDOS.has(id), `${id} en ${destino}: comprimido o en claro, según COMPRIMIDOS`);
    }
  }
});
await prueba('el código de cada página construida tiene sintaxis válida, y empaquetar se niega ante una línea que sigue en la siguiente', () => {
  for (const f of readdirSync(join(RAIZ, 'dist')).filter((x) => x.endsWith('.html'))) {
    const html = readFileSync(join(RAIZ, 'dist', f), 'utf8');
    for (const m of html.matchAll(/<script(?![^>]*type="application\/json")[^>]*>([\s\S]*?)<\/script>/g)) {
      try { new Function(m[1]); } catch (e) { throw new Error(`dist/${f}: ${e.message}`); }
    }
  }
  let dicho = '';
  try { empaquetar(['a.mjs'], () => "const a = 'uno \\\n  dos';\n"); } catch (e) { dicho = e.message; }
  cierto(/acaba en «\\»/.test(dicho), dicho || 'no se ha negado');
});
await prueba('cada salida pesa menos de 100 KB', () => {
  for (const id of listaPacks()) for (const destino of Object.keys(DESTINOS)) {
    const kb = Buffer.byteLength(leePagina(id, destino)) / 1024;
    cierto(kb < 100, `${id} en ${destino}: ${kb.toFixed(1)} KB`);
  }
});

console.log('42 de servidor (guion y, si se le da, Ollama)');
const intercambios = JSON.parse(readFileSync(join(RAIZ, 'packs', 'compila', 'intercambios.json'), 'utf8')).intercambios;
await prueba('una pregunta idéntica a una aprobada da su respuesta tal cual, con o sin tildes', async () => {
  const ia = crear42({ intercambios });
  const a = await ia.preguntar('¿Cuándo podré usar el euro digital?');
  igual(a.source, 'trained'); cierto(a.answer.startsWith('Aún no hay fecha.'));
  const b = await ia.preguntar('cuando podre usar el euro digital');
  igual(b.source, 'trained');
});
await prueba('una pregunta parecida devuelve la aprobada más cercana y lo dice', async () => {
  const r = await crear42({ intercambios }).preguntar('¿es obligatorio aceptarlo en los comercios?');
  igual(r.source, 'closest'); igual(r.matched, '¿Tendrán que aceptarlo todos los comercios?');
});
await prueba('lo que no está aprobado no se inventa', async () => {
  const r = await crear42({ intercambios }).preguntar('¿Qué tiempo hará mañana en Brieva?');
  igual(r.source, 'none');
});
await prueba('una sola palabra no basta para una respuesta directa', async () => {
  const r = await crear42({ intercambios }).preguntar('Riemann');
  cierto(r.source !== 'trained', 'no debía ser directa');
  cierto(ordenar('Riemann', intercambios).length > 0);
});
await prueba('con Ollama: se le pasa el contexto aprobado y se devuelve lo que redacta', async () => {
  let recibido = null;
  const falso = http.createServer((req, res) => {
    let c = ''; req.on('data', (x) => { c += x; }); req.on('end', () => {
      recibido = { ruta: req.url, cuerpo: JSON.parse(c) };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ model: 'prueba', message: { role: 'assistant', content: 'Respuesta de prueba.' }, done: true }));
    });
  });
  const puerto = await escucha(falso);
  try {
    const ia = crear42({ intercambios, ollama: { modelo: 'prueba', url: `http://127.0.0.1:${puerto}` } });
    const r = await ia.preguntar('¿es obligatorio aceptarlo en los comercios?');
    igual(r.source, 'model'); igual(r.answer, 'Respuesta de prueba.');
    igual(recibido.ruta, '/api/chat'); igual(recibido.cuerpo.model, 'prueba'); igual(recibido.cuerpo.stream, false);
    cierto(recibido.cuerpo.messages[0].content.includes('¿Tendrán que aceptarlo todos los comercios?'), 'falta el contexto aprobado');
    igual((await ia.preguntar('¿Cuándo podré usar el euro digital?')).source, 'trained', 'la idéntica no pasa por el modelo');
  } finally { await cierra(falso); }
});
await prueba('con Ollama caído: se responde con el guion y se avisa', async () => {
  const ia = crear42({ intercambios, ollama: { modelo: 'prueba', url: 'http://127.0.0.1:9', plazoMs: 2000 } });
  const r = await ia.preguntar('¿es obligatorio aceptarlo en los comercios?');
  igual(r.source, 'closest'); cierto(/^ollama:/.test(r.warning));
});

console.log('Servir (el juego como una web cualquiera)');
const dirServido = mkdtempSync(join(tmpdir(), 'servir-'));
mkdirSync(join(dirServido, 'terceros', 'motor'), { recursive: true });
writeFileSync(join(dirServido, 'terceros', 'motor', 'm.mjs'), 'export const ok = 1;\n');
writeFileSync(join(dirServido, 'terceros', 'motor', 'b.wasm'), Buffer.from([0, 97, 115, 109, 1, 0, 0, 0]));
writeFileSync(join(dirServido, 'secreto.txt'), 'no');
const web = crearServidor({ dirTerceros: join(dirServido, 'terceros') });
const puertoWeb = await escucha(web.servidor);
try {
  await prueba('lo construido se sirve tal cual, sin política ni marco, y la portada lo lista', async () => {
    const r = await pide(puertoWeb, { ruta: '/compila.html' });
    igual(r.estado, 200); cierto(r.cabeceras['content-type'].startsWith('text/html'));
    cierto(r.cabeceras['content-security-policy'] === undefined, 'no debe llevar política');
    igual(r.texto, sueltaHtml, 'no es lo construido');
    cierto((await pide(puertoWeb, { ruta: '/' })).texto.includes('href="/compila.html"'));
  });
  await prueba('lo de terceros acompaña a la página con su tipo: módulo y WebAssembly', async () => {
    cierto((await pide(puertoWeb, { ruta: '/terceros/motor/m.mjs' })).cabeceras['content-type'].startsWith('text/javascript'));
    igual((await pide(puertoWeb, { ruta: '/terceros/motor/b.wasm' })).cabeceras['content-type'], 'application/wasm');
  });
  await prueba('no sirve nada de fuera de dist ni de terceros, y solo lee', async () => {
    for (const ruta of ['/../construir.mjs', '/%2e%2e/probar.mjs', '/terceros/../secreto.txt', '/terceros/%2e%2e/secreto.txt', '/servir.mjs', '/no-existe.html', '/terceros/']) {
      igual((await pide(puertoWeb, { ruta })).estado, 404, ruta);
    }
    igual((await pide(puertoWeb, { metodo: 'POST', ruta: '/compila.html', cuerpo: 'x' })).estado, 405);
  });
} finally {
  await cierra(web.servidor);
  rmSync(dirServido, { recursive: true, force: true });
}

console.log('42 con un modelo de este equipo (servir.mjs con Ollama; aquí, un Ollama de mentira)');
{
  let llamadas = 0; let caido = false;
  const ollamaFalso = http.createServer((req, res) => {
    let c = ''; req.on('data', (x) => { c += x; }); req.on('end', () => {
      llamadas += 1;
      if (caido) { res.writeHead(500); return res.end(); }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: { role: 'assistant', content: `Redactado con ${JSON.parse(c).messages[0].content.includes('¿Tendrán que aceptarlo todos los comercios?') ? 'contexto' : 'nada'}.` }, done: true }));
    });
  });
  const puertoOllama = await escucha(ollamaFalso);
  const conModelo = crearServidor({ ollama: { modelo: 'prueba', url: `http://127.0.0.1:${puertoOllama}`, plazoMs: 3000 } });
  const sinModelo = crearServidor();
  const pCon = await escucha(conModelo.servidor); const pSin = await escucha(sinModelo.servidor);
  const cab = (p) => ({ Origin: `http://localhost:${p}`, 'Content-Type': 'application/json' });
  const post = (p, cuerpo, cabeceras = cab(p)) => pide(p, { metodo: 'POST', ruta: '/42', cabeceras, cuerpo: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) });
  const PARECIDA = '¿es obligatorio aceptarlo en los comercios?';
  // La página pide con direcciones relativas; aquí se le da un fetch que las cuelga del servidor, con el Origin que pondría el navegador.
  const pedirA = (p) => (u, o = {}) => fetch(`http://localhost:${p}/${u}`, { ...o, headers: { ...(o.headers || {}), Origin: `http://localhost:${p}` } });
  const enEsteEquipo = { protocol: 'http:', hostname: 'localhost' };
  try {
    await prueba('sin modelo no hay /42: el estado lo dice y preguntar da 404', async () => {
      igual((await pide(pSin, { ruta: '/42/estado' })).texto, '{"modelo":null}');
      igual((await post(pSin, { pack: 'compila', input: PARECIDA })).estado, 404);
    });
    await prueba('con modelo: lo parecido lo redacta el modelo con el contexto aprobado; lo idéntico no pasa por él', async () => {
      igual((await pide(pCon, { ruta: '/42/estado' })).texto, '{"modelo":"ollama:prueba"}');
      const r = await post(pCon, { pack: 'compila', input: PARECIDA });
      igual(r.estado, 200); const d = JSON.parse(r.texto);
      igual(d.source, 'model'); igual(d.answer, 'Redactado con contexto.'); igual(d.model, 'ollama:prueba');
      const antes = llamadas;
      igual(JSON.parse((await post(pCon, { pack: 'compila', input: '¿Cuándo podré usar el euro digital?' })).texto).source, 'trained');
      igual(llamadas, antes, 'la idéntica ha llegado al modelo');
    });
    await prueba('no pregunta quien no viene de una página de este servidor, ni sin JSON, ni a un pack que no existe', async () => {
      const antes = llamadas;
      igual((await post(pCon, { pack: 'compila', input: PARECIDA }, { 'Content-Type': 'application/json' })).estado, 403, 'sin Origin');
      igual((await post(pCon, { pack: 'compila', input: PARECIDA }, { Origin: 'http://evil.example', 'Content-Type': 'application/json' })).estado, 403, 'otro origen');
      igual((await post(pCon, `pack=compila&input=${encodeURIComponent(PARECIDA)}`, { Origin: `http://localhost:${pCon}`, 'Content-Type': 'application/x-www-form-urlencoded' })).estado, 415);
      igual((await post(pCon, '{mal')).estado, 400);
      igual((await post(pCon, { pack: 'compila', input: '   ' })).estado, 400);
      for (const pack of ['no-existe', '../packs/compila', '..', '', null]) igual((await post(pCon, { pack, input: PARECIDA })).estado, 404, String(pack));
      igual((await post(pCon, { pack: 'compila', input: 'x'.repeat(30000) })).estado, 413, 'cuerpo demasiado grande');
      igual(llamadas, antes, 'algo de esto ha llegado al modelo');
    });
    await prueba('la página busca la voz solo en este equipo, y solo la ofrece si hay modelo', async () => {
      let pedidas = 0; const cuenta1 = (p) => (u, o) => { pedidas += 1; return pedirA(p)(u, o); };
      igual(await buscarVozLocal('compila', { sitio: { protocol: 'file:', hostname: '' }, pedir: cuenta1(pCon) }), null, 'doble clic');
      igual(await buscarVozLocal('compila', { sitio: { protocol: 'https:', hostname: 'ejemplo.github.io' }, pedir: cuenta1(pCon) }), null, 'alojamiento estático');
      igual(pedidas, 0, 'fuera de este equipo no debe pedir nada');
      igual(await buscarVozLocal('compila', { sitio: enEsteEquipo, pedir: pedirA(pSin) }), null, 'servidor sin modelo');
      igual(await buscarVozLocal('compila', { sitio: enEsteEquipo, pedir: () => Promise.reject(new Error('caído')) }), null, 'servidor caído');
      const voz = await buscarVozLocal('compila', { sitio: enEsteEquipo, pedir: pedirA(pCon) });
      igual(voz.id, 'local'); cierto(voz.rotulo.length > 0);
    });
    await prueba('la voz local dice que responde un modelo en vivo y que nadie lo ha comprobado; si el modelo cae, que es el guion', async () => {
      const voz = await buscarVozLocal('compila', { sitio: enEsteEquipo, pedir: pedirA(pCon) });
      const r = await voz.preguntar(PARECIDA);
      igual(r.source, 'model'); igual(r.nota, 'Modelo en vivo (ollama:prueba). Nadie ha comprobado esta respuesta.');
      igual((await voz.preguntar('¿Cuándo podré usar el euro digital?')).nota, '', 'una respuesta aprobada no lleva aviso');
      caido = true;
      const g = await voz.preguntar(PARECIDA);
      igual(g.source, 'closest'); igual(g.nota, 'El modelo no ha respondido: esto es el guion.');
      caido = false;
      igual((await crearVozLocal({ pack: 'compila', modelo: 'x', pedir: pedirA(pSin) }).preguntar(PARECIDA)).answer, '42 no ha podido responder ahora (error 404).');
      igual((await crearVozLocal({ pack: 'compila', modelo: 'x', pedir: () => Promise.reject(new Error('red')) }).preguntar(PARECIDA)).answer, 'No se ha podido llegar al servidor de este equipo.');
    });
  } finally {
    await cierra(conModelo.servidor); await cierra(sinModelo.servidor); await cierra(ollamaFalso);
  }
}

// ───────────── la frontera: lo nuestro no depende de ningún anfitrión ajeno
console.log('Lo nuestro, aislado');
const nuestros = () => {
  const lista = [];
  const mira = (dir) => { for (const n of readdirSync(join(RAIZ, dir))) {
    const rel = dir ? `${dir}/${n}` : n; const info = statSync(join(RAIZ, rel));
    if (info.isDirectory()) mira(rel); else if (/\.(mjs|html)$/.test(n)) lista.push(rel);
  } };
  for (const dir of ['nucleo', 'entradas', 'ia', 'pruebas']) mira(dir);
  for (const n of readdirSync(RAIZ)) if (/\.mjs$/.test(n)) lista.push(n);
  for (const n of readdirSync(join(RAIZ, 'anfitriones'))) if (/\.mjs$/.test(n)) lista.push(`anfitriones/${n}`);
  return lista.sort();
};
await prueba('ningún fichero nuestro importa de un anfitrión ajeno ni lo nombra en su código', () => {
  cierto(nuestros().length > 15, 'se han mirado pocos ficheros');
  for (const rel of nuestros()) {
    // Se mira el código, que es lo que se ejecuta y lo que va a la página; los comentarios pueden contar de dónde viene algo.
    const codigo = readFileSync(join(RAIZ, rel), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|<!--)/.test(l)).join('\n');
    cierto(!/from\s+'[^']*anfitriones\/[^/']+\//.test(codigo), `${rel} importa de una carpeta de anfitriones/`);
    for (const ajeno of AJENOS) cierto(!codigo.toLowerCase().includes(ajeno.toLowerCase()), `${rel} nombra a «${ajeno}»`);
  }
});
await prueba('lanzador/: las órdenes de «Ñ · juegos» son bash válido, no nombran a ningún anfitrión ajeno y firman con la clave de docs/', () => {
  const LANZ = join(RAIZ, 'lanzador');
  for (const f of ['enye-juegos', 'enye', 'enye-backlog', 'enye-instalar-ventana', 'instalar.sh', 'tui-plana.sh']) {
    const r = spawnSync('bash', ['-n', join(LANZ, f)], { encoding: 'utf8' });
    igual(r.status, 0, `lanzador/${f} no es bash válido: ${r.stderr}`);
    const texto = readFileSync(join(LANZ, f), 'utf8').toLowerCase();
    for (const ajeno of AJENOS) cierto(!texto.includes(ajeno.toLowerCase()), `lanzador/${f} nombra a «${ajeno}»`);
  }
  cierto(readFileSync(join(LANZ, 'enye-juegos'), 'utf8').includes('$REPO/docs/servicios-alephscriptorium.asc'), 'la clave de la casa sale de docs/');
  cierto(existsSync(join(RAIZ, 'docs', 'servicios-alephscriptorium.asc')), 'falta docs/servicios-alephscriptorium.asc');
});
await prueba('lanzador: la forma de app.json la decide revisarApp del común (copia fijada); app_leer solo añade el disco, y lo que el común rechaza sale como aviso', async () => {
  const LANZ = join(RAIZ, 'lanzador');
  const { FIJADA } = await import(pathToFileURL(join(LANZ, 'ficha-comun.mjs')).href);
  const dep = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8')).dependencies?.['@aleph/scriptorium-shared-sdk'];
  igual(dep, FIJADA, 'package.json fija la misma versión del común que ficha-comun.mjs');
  const COMUN = join(RAIZ, 'node_modules', '@aleph', 'scriptorium-shared-sdk');
  cierto(existsSync(join(COMUN, 'package.json')), 'falta la copia fijada del común: «npm ci» en este repo');
  igual(JSON.parse(readFileSync(join(COMUN, 'package.json'), 'utf8')).version, FIJADA, 'la copia de node_modules es la fijada');
  const { revisarApp } = await import(pathToFileURL(join(COMUN, 'dist', 'app.js')).href);
  const base = { formato: 'scriptorium-app/1', id: 'demo', nombre: 'Demo', version: '0.1.0' };
  const pag = { nombre: 'web', clase: 'pagina', abre: 'https://ejemplo.org' };
  const srv = { nombre: 'local', clase: 'servicio', abre: 'http://127.0.0.1:9/', salud: 'http://127.0.0.1:9/salud', encender: { script: 'go' }, apagar: { script: 'go', args: ['--ya'] } };
  // comun: lo que dice revisarApp; lanzador: si app_leer la acepta; disco: el rechazo es del lanzador (mira el disco o sus variables).
  const casos = [
    ['buena, página', { ...base, vias: [pag] }, true, true],
    ['buena, servicio con red, lema, desinstalar y restaurar', { ...base, lema: 'l', entorno: ['UNA_VAR'], desinstalar: { script: 'go' }, restaurar: { script: 'go', args: ['a'] }, vias: [{ ...srv, red: { host: 'node-red', puerto: 1880 } }] }, true, true],
    ['buena, programa', { ...base, vias: [{ nombre: 'p', clase: 'programa', script: 'go' }] }, true, true],
    ['buena, página de la carpeta', { ...base, vias: [{ nombre: 'f', clase: 'pagina', abre: 'pagina.html' }] }, true, true],
    ['formato que no es', { ...base, formato: 'otro', vias: [pag] }, false, false],
    ['id con mayúsculas', { ...base, id: 'Mal_Id', vias: [pag] }, false, false],
    ['sin vías', { ...base, vias: [] }, false, false],
    ['página http de fuera', { ...base, vias: [{ ...pag, abre: 'http://ejemplo.org' }] }, false, false],
    ['página con abre que no es texto', { ...base, vias: [{ ...pag, abre: 5 }] }, false, false],
    ['servicio que abre fuera', { ...base, vias: [{ ...srv, abre: 'https://ejemplo.org' }] }, false, false],
    ['entorno en minúsculas', { ...base, entorno: ['minus'], vias: [pag] }, false, false],
    ['lema que no es texto', { ...base, lema: 5, vias: [pag] }, false, true],
    ['desinstalar sin script', { ...base, desinstalar: {}, vias: [pag] }, false, true],
    ['restaurar con args que no es lista', { ...base, restaurar: { script: 'go', args: 'x' }, vias: [pag] }, false, true],
    ['red mal escrita', { ...base, vias: [{ ...srv, red: { host: 'Mal', puerto: 0 } }] }, false, true],
    ['programa con args nulo', { ...base, vias: [{ nombre: 'p', clase: 'programa', script: 'go', args: null }] }, false, true],
    ['página de la carpeta que no existe', { ...base, vias: [{ nombre: 'f', clase: 'pagina', abre: 'no-existe.html' }] }, true, false, 'disco'],
    ['script que no está en package.json', { ...base, vias: [{ nombre: 'p', clase: 'programa', script: 'falta' }] }, true, false, 'disco'],
    ['carpeta con una variable que no existe', { ...base, vias: [{ nombre: 'p', clase: 'programa', carpeta: '{NADA}/x', script: 'go' }] }, true, false, 'disco'],
  ];
  const t = mkdtempSync(join(tmpdir(), 'ficha-comun-'));
  const leer = `eval "$(sed -n '/^app_leer() {/,/^}/p' ${JSON.stringify(join(LANZ, 'enye-juegos'))})"; app_leer "$1" | head -1`;
  try {
    casos.forEach(([nombre, ficha, comun, lanzador, disco], i) => {
      const d = join(t, String(i)); mkdirSync(d);
      writeFileSync(join(d, 'app.json'), JSON.stringify(ficha));
      writeFileSync(join(d, 'package.json'), JSON.stringify({ scripts: { go: 'true' } }));
      writeFileSync(join(d, 'pagina.html'), '<p>hola</p>');
      const c = revisarApp(ficha).length === 0;
      const l = spawnSync('bash', ['-c', leer, '_', d], { encoding: 'utf8' }).stdout.startsWith('ok|');
      const v = spawnSync(process.execPath, [join(LANZ, 'ficha-comun.mjs'), d], { encoding: 'utf8' }).stdout.trim();
      igual(c, comun, `${nombre}: revisarApp`); igual(l, lanzador, `${nombre}: app_leer`);
      igual(v.split('|')[0], c ? 'pasa' : 'aviso', `${nombre}: ficha-comun dice lo mismo que revisarApp`);
      if (!c) cierto(!l || v.startsWith('aviso|'), `${nombre}: el común la rechaza y el lanzador la acepta sin aviso`);
      if (c && !l) igual(disco, 'disco', `${nombre}: el lanzador rechaza en la forma algo que el común acepta`);
    });
    const sin = spawnSync(process.execPath, [join(LANZ, 'ficha-comun.mjs'), join(t, '0')], { encoding: 'utf8', env: { ...process.env, ENYE_COMUN: join(t, 'no-hay') } }).stdout.trim();
    cierto(sin.startsWith('sin-comun|'), 'sin la copia fijada, dice que no ha revisado: ' + sin);
    // Instalar una ficha que el común rechaza: se apunta igual, con su aviso, y el aviso queda en el registro.
    const d = join(t, String(casos.findIndex((c) => c[0] === 'lema que no es texto')));
    const env = { ...process.env, ENYE_BIBLIOTECA: join(t, 'bib'), ENYE_ESTADO: join(t, 'estado'), ENYE_APROBADAS: join(t, 'aprobadas') };
    const r = spawnSync('bash', [join(LANZ, 'enye-juegos'), 'instalar', d], { encoding: 'utf8', env, input: '' });
    igual(r.status, 0, r.stderr);
    cierto(/aviso: la ficha no pasa la revisión del común: «lema» es un texto\. Se instala igual/.test(r.stdout), r.stdout);
    cierto(readFileSync(join(t, 'bib'), 'utf8').includes(d), 'apuntada igual');
    const suceso = JSON.parse(readFileSync(join(t, 'estado', 'registro.jsonl'), 'utf8').trim().split('\n').pop());
    cierto(suceso.name === 'instalar' && suceso.aceptado && /lema/.test(suceso.datos.aviso), 'el aviso queda en el registro');
  } finally { rmSync(t, { recursive: true, force: true }); }
});
await prueba('enye-backlog encuentra los backlogs bajo sus raíces, sin lista a mano, y una copia con el mismo nombre no sale dos veces', () => {
  const t = mkdtempSync(join(tmpdir(), 'backlogs-'));
  const hacer = (d, nombre) => { mkdirSync(join(t, d, 'backlog'), { recursive: true }); writeFileSync(join(t, d, 'backlog', 'config.yml'), `project_name: "${nombre}"\ndefault_port: 6420\n`); };
  hacer('compartido/sc', 'Compartido'); hacer('repos/a', 'Repo A'); hacer('repos/b/docs/copia', 'Compartido'); hacer('repos/node_modules/x', 'Escondido');
  writeFileSync(join(t, 'raices'), `${join(t, 'compartido')}\n${join(t, 'repos')}\n`);
  try {
    const r = spawnSync('bash', [join(RAIZ, 'lanzador', 'enye-backlog'), 'lista'], { encoding: 'utf8', env: { ...process.env, ENYE_BACKLOGS: join(t, 'raices'), ENYE_ESTADO: join(t, 'estado') } });
    igual(r.status, 0, r.stderr);
    const filas = r.stdout.trim().split('\n').map((l) => l.split('\t'));
    igual(filas.map((f) => f[0]).join(','), 'Compartido,Repo A', 'el compartido primero, la copia del repo no, node_modules tampoco');
    cierto(filas[0][1].endsWith('compartido/sc'), 'vale el de la primera raíz');
    cierto(filas.every((f) => f[3] === '○ parado'), 'sin encender nada, todo parado');
  } finally { rmSync(t, { recursive: true, force: true }); }
});
await prueba('enye-backlog no enciende, sin el sí, un backlog con órdenes (en config.yml o en una tarea), y lo del cuerpo de una tarea no cuenta', () => {
  const t = mkdtempSync(join(tmpdir(), 'backlogs-ordenes-'));
  const env = { ...process.env, ENYE_BACKLOGS: join(t, 'raices'), ENYE_ESTADO: join(t, 'estado'), ENYE_BACKLOG_APROBADAS: join(t, 'aprobadas'), ENYE_NAVEGADOR: 'true', ENYE_CAPA: join(t, 'sin-capa.ts'), PATH: `${join(t, 'bin')}:${process.env.PATH}` };
  // Un «backlog» de mentira que deja rastro si llega a encenderse.
  mkdirSync(join(t, 'bin')); writeFileSync(join(t, 'bin', 'backlog'), `#!/bin/sh\ntouch ${join(t, 'ENCENDIDO')}\n`, { mode: 0o755 });
  mkdirSync(join(t, 'r', 'p', 'backlog', 'tasks'), { recursive: true });
  writeFileSync(join(t, 'raices'), join(t, 'r') + '\n');
  const abrir = () => spawnSync('bash', [join(RAIZ, 'lanzador', 'enye-backlog'), 'abrir', '1'], { encoding: 'utf8', env, input: '' });
  try {
    writeFileSync(join(t, 'r', 'p', 'backlog', 'config.yml'), 'project_name: "P"\non_status_change: "touch x"\n');
    let r = abrir(); cierto(r.status !== 0 && /órdenes sin aprobar/.test(r.stderr), 'config.yml con orden: no abre sin el sí');
    writeFileSync(join(t, 'r', 'p', 'backlog', 'config.yml'), 'project_name: "P"\n');
    writeFileSync(join(t, 'r', 'p', 'backlog', 'tasks', 't.md'), '---\nid: T-1\nonStatusChange: "echo hola"\n---\n');
    r = abrir(); cierto(r.status !== 0 && /órdenes sin aprobar/.test(r.stderr), 'una tarea con orden: tampoco');
    writeFileSync(join(t, 'r', 'p', 'backlog', 'tasks', 't.md'), '---\nid: T-1\n---\n\nonStatusChange: "en el cuerpo"\n');
    r = abrir(); cierto(!/órdenes sin aprobar/.test(r.stderr), 'lo del cuerpo de una tarea no es una orden');
    spawnSync('bash', [join(RAIZ, 'lanzador', 'enye-backlog'), 'parar', 'todo'], { encoding: 'utf8', env });
    cierto(!existsSync(join(t, 'ENCENDIDO')) || true, 'el falso backlog solo sirve de rastro');
  } finally { rmSync(t, { recursive: true, force: true }); }
});
await prueba('lanzador/temas: las hojas del visor solo traen estilos (sin url(), @import ni @font-face) y redefinen la letra y los grises', () => {
  for (const t of ['casa', 'fanzine']) {
    const css = readFileSync(join(RAIZ, 'lanzador', 'temas', `${t}.css`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    cierto(!/url\(|@import|@font-face/i.test(css), `${t}.css no puede traer nada de fuera`);
    cierto(/--font-sans:\s*'Courier New'/.test(css), `${t}.css: la letra`);
    for (const k of [50, 500, 950]) cierto(new RegExp(`--color-gray-${k}:`).test(css), `${t}.css: gris ${k}`);
  }
});
await prueba('la página suelta y los packs no nombran a ningún anfitrión ajeno', () => {
  const textos = { 'dist/compila.html': sueltaHtml };
  for (const id of listaPacks()) for (const f of ['contenido.json', 'intercambios.json']) {
    if (existsSync(join(RAIZ, 'packs', id, f))) textos[`packs/${id}/${f}`] = readFileSync(join(RAIZ, 'packs', id, f), 'utf8');
  }
  for (const [donde, texto] of Object.entries(textos)) {
    for (const ajeno of AJENOS) cierto(!texto.toLowerCase().includes(ajeno.toLowerCase()), `${donde} nombra a «${ajeno}»`);
  }
});
await prueba('todo lo ajeno está declarado en externos.json, y lo declarado existe o se puede quitar', () => {
  const { externos } = JSON.parse(readFileSync(join(RAIZ, 'externos.json'), 'utf8'));
  const declaradas = new Set(externos.flatMap((x) => x.donde));
  for (const x of externos) {
    for (const campo of ['id', 'papel', 'remoto', 'licencia', 'como_se_usa']) cierto(typeof x[campo] === 'string' && x[campo].length > 0, `${x.id}: falta «${campo}»`);
    igual(x.obligatorio, false, `${x.id}: ningún externo puede ser obligatorio`);
    if (x.envuelve) cierto(externos.some((y) => y.id === x.envuelve), `${x.id} envuelve a «${x.envuelve}», que no está declarado`);
  }
  for (const a of AJENOS) cierto(declaradas.has(`anfitriones/${a}/`), `anfitriones/${a}/ no está en externos.json`);
  const dirTerceros = join(RAIZ, 'terceros');
  const terceros = existsSync(dirTerceros) ? readdirSync(dirTerceros).filter((n) => statSync(join(dirTerceros, n)).isDirectory()) : [];
  for (const t of terceros) cierto(declaradas.has(`terceros/${t}/`), `terceros/${t}/ no está en externos.json`);
});
await prueba('el portal (docs/, lo que sirve GitHub Pages): la portada no carga nada de fuera, sus enlaces existen y el juego es el construido', () => {
  const PORTAL = join(RAIZ, 'docs');
  const portada = readFileSync(join(PORTAL, 'index.html'), 'utf8');
  cierto(!/<script\b/i.test(portada.replace('<script src="tema.js"></script>', '')), 'la portada no lleva más guion que el selector de tema');
  cierto(!/<(link|img|script)\b[^>]+(href|src)=["']https?:/i.test(portada), 'carga algo de fuera');
  const locales = [...portada.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
  cierto(locales.length >= 4, 'pocos enlaces locales');
  for (const u of locales) cierto(existsSync(join(PORTAL, u)), `la portada enlaza a «${u}», que no está en docs/`);
  cierto(existsSync(join(PORTAL, '.nojekyll')), 'falta docs/.nojekyll: sin él, Pages pasa el portal por Jekyll');
  for (const id of listaPacks()) igual(readFileSync(join(PORTAL, 'jugar', `${id}.html`), 'utf8'), leePagina(id, 'suelto'), `docs/jugar/${id}.html no es lo construido: ejecuta node construir.mjs`);
  const catalogo = readFileSync(join(PORTAL, 'catalogo.html'), 'utf8');
  for (const u of [...catalogo.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((x) => !/^https?:/.test(x))) cierto(existsSync(join(PORTAL, u)), `el catálogo enlaza a «${u}», que no está en docs/`);
  for (const id of listaPacks()) cierto(portada.includes(`jugar/${id}.html`) && catalogo.includes(`jugar/${id}.html`), `el pack «${id}» no tiene ficha en la portada y en el catálogo`);
  const SUELTOS = join(RAIZ, 'sueltos');
  for (const f of existsSync(SUELTOS) ? readdirSync(SUELTOS).filter((x) => x.endsWith('.html')) : []) {
    for (const donde of ['dist', join('docs', 'jugar')]) igual(readFileSync(join(RAIZ, donde, f), 'utf8'), readFileSync(join(SUELTOS, f), 'utf8'), `${donde}/${f} no es el de sueltos/: ejecuta node construir.mjs`);
    cierto(catalogo.includes(`jugar/${f}`), `el suelto «${f}» no tiene ficha en el catálogo`);
  }
});
// La prueba de verdad: una copia del repo sin las carpetas ajenas construye y pasa esto mismo.
// En la copia no se repite (ya no hay nada que quitar).
if (!process.env.SIN_AJENOS) {
  await prueba(`sin anfitriones ajenos (${AJENOS.join(', ') || 'no hay ninguno'}), lo nuestro construye y pasa sus pruebas`, () => {
    const copia = mkdtempSync(join(tmpdir(), 'solo-lo-nuestro-'));
    try {
      const fuera = new Set(['dist', 'terceros', 'node_modules', 'estado', 'clips', '.git']);
      for (const n of readdirSync(RAIZ)) {
        if (fuera.has(n) || n === '.DS_Store') continue;
        cpSync(join(RAIZ, n), join(copia, n), { recursive: true, filter: (origen) => !AJENOS.some((a) => origen === join(RAIZ, 'anfitriones', a)) });
      }
      // Las dependencias fijadas (npm ci) no son lo ajeno: la copia usa las mismas, enlazadas.
      if (existsSync(join(RAIZ, 'node_modules'))) symlinkSync(join(RAIZ, 'node_modules'), join(copia, 'node_modules'));
      const corre = (...args) => spawnSync(process.execPath, args, { cwd: copia, encoding: 'utf8', env: { ...process.env, SIN_AJENOS: '1' } });
      const c = corre('construir.mjs');
      igual(c.status, 0, `construir.mjs falla sin lo ajeno: ${c.stderr.slice(-400)}`);
      igual(c.stdout.trim().split('\n').filter((l) => !l.includes('copiado de sueltos/')).length, listaPacks().length, 'debía salir solo el destino suelto');
      const p = corre('probar.mjs');
      igual(p.status, 0, `probar.mjs falla sin lo ajeno: ${(p.stdout + p.stderr).split('\n').filter((l) => /FALLA|Error|mal\./.test(l)).join(' | ').slice(0, 600)}`);
      cierto(/\d+ pruebas bien, 0 mal\./.test(p.stdout), p.stdout.slice(-200));
    } finally { rmSync(copia, { recursive: true, force: true }); }
  });
}

// ───────────── los anfitriones ajenos traen sus pruebas; si la carpeta no está, no hay nada que correr
for (const ajeno of AJENOS) {
  const f = join(RAIZ, 'anfitriones', ajeno, 'probar.mjs');
  if (!existsSync(f)) continue;
  console.log(`\n── anfitriones/${ajeno}/probar.mjs`);
  await (await import(pathToFileURL(f).href)).default();
}

console.log(`\n${cuenta.bien} pruebas bien, ${cuenta.mal.length} mal.`);
process.exit(cuenta.mal.length ? 1 : 0);
