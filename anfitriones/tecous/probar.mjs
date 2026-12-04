#!/usr/bin/env node
// probar.mjs — las pruebas del puente con el widget TCU, contra la cola simulada.
// Las corre `node probar.mjs` desde la raíz, detrás de las del kit.

import { cuenta, igual, cierto, prueba } from '../../pruebas/arnes.mjs';
import { crearPuente, sugerenciaPara, EVENTOS_TCU } from './puente.mjs';
import { crearColaSimulada } from './simulador.mjs';
import { conCapaLegal } from './anfitrion.mjs';
import { crearLibro } from '../../nucleo/libro.mjs';
import { montar, leerPack } from '../../construir.mjs';

export default async function probarTcu() {
  console.log('Puente con el widget TCU (cola simulada, según su documentación pública)');
  await prueba('sin widget en la página, el puente no hace nada y no rompe', () => {
    const p = crearPuente({});
    igual(p.estado.hay, false); igual(p.aceptar(), false);
  });
  await prueba('lo empujado antes de cargar se procesa al llegar, y ready trae el documento vigente', () => {
    const cola = crearColaSimulada({ documento: 'snap-7' }); const sucesos = [];
    cola.push(['init', { apiKey: 'pk_live_prueba' }]);
    const p = crearPuente({ cola, alCambiar: (s) => sucesos.push(s.tipo) });
    igual(p.estado.listo, false);
    cola.cargar();
    igual(p.estado.listo, true); igual(p.estado.documento, 'snap-7'); igual(cola.getState().initialized, true);
    igual(sucesos.join(), 'listo');
  });
  await prueba('quien se suscribe tarde recibe ready igualmente', () => {
    const cola = crearColaSimulada(); cola.push(['init', { apiKey: 'pk_live_prueba' }]); cola.cargar();
    igual(crearPuente({ cola }).estado.documento, 'snap-1');
  });
  await prueba('si el documento cambia con la página abierta, el puente lo marca', () => {
    const cola = crearColaSimulada(); cola.push(['init', { apiKey: 'pk_live_prueba' }]); cola.cargar();
    const p = crearPuente({ cola });
    cola.publicar('snap-2');
    igual(p.estado.cambiado, true); igual(p.estado.documento, 'snap-2');
  });
  await prueba('abrir un panel del widget sugiere por dónde entrar en ñ', () => {
    const cola = crearColaSimulada(); cola.push(['init', { apiKey: 'pk_live_prueba' }]); cola.cargar();
    const vistos = []; crearPuente({ cola, alCambiar: (s) => { if (s.tipo === 'panel') vistos.push(`${s.panel}:${s.porPersona}:${sugerenciaPara(s.panel)}`); } });
    cola.abrirPanel('terms'); cola.abrirPanel('accessibility', 'api'); cola.abrirPanel('feedback');
    igual(vistos.join(' '), 'terms:true:recorrido accessibility:false:entradas feedback:true:null');
  });
  await prueba('la aceptación solo sale si alguien la pide, y vuelve con su registro', () => {
    const cola = crearColaSimulada(); cola.push(['init', { apiKey: 'pk_live_prueba' }]); cola.cargar();
    const p = crearPuente({ cola });
    cola.abrirPanel('terms'); igual(p.estado.aceptaciones.length, 0, 'un recorrido no acepta nada por sí solo');
    cierto(p.aceptar()); igual(p.estado.aceptaciones.join(), 'audit-1');
  });
  await prueba('una clave que no es pk_ da error no reintentable', () => {
    const cola = crearColaSimulada(); const p = crearPuente({ cola });
    cola.push(['init', { apiKey: 'sk_live_nunca_en_el_navegador' }]); cola.cargar();
    igual(p.estado.listo, false); igual(p.estado.error.reintentable, false);
  });
  await prueba('el puente escucha los cinco eventos documentados y ninguno más', () => {
    const pedidos = []; crearPuente({ cola: { push: (c) => pedidos.push(c[1]) } });
    igual(pedidos.sort().join(), [...EVENTOS_TCU].sort().join());
  });
  await prueba('la página de este destino se construye y, con la cola simulada, el cierre del acta lleva el documento', async () => {
    const { html } = montar(leerPack('licencia'), 'tecous');
    cierto(html.includes('crearAnfitrion = conCapaLegal(crearAnfitrion);\nwindow.juego = arrancar(crearAnfitrion, '), 'el anfitrión no va envuelto');
    for (const m of ['suelto', 'tecous/puente', 'tecous/simulador', 'tecous/anfitrion']) cierto(html.includes(`// ── anfitriones/${m}.mjs\n`), `falta ${m}`);
    cierto(!/cdn\.tecous|<script[^>]+src=/.test(html), 'la página no carga nada de fuera');
    // Sin navegador: el anfitrión envuelto es uno de mentira, y el motor, uno que solo avisa de sus asientos.
    const anfitrion = conCapaLegal(() => ({ id: 'falso' }), { cola: crearColaSimulada({ documento: 'snap-9' }) })({});
    igual(anfitrion.id, 'falso');
    const oyentes = []; const motor = { C: { obra: 'repo' }, suscribir: (f) => oyentes.push(f) };
    const libro = crearLibro(motor, { alCerrar: anfitrion.alCerrar });
    for (const asiento of [{ clase: 'apertura', quien: '42', contenido: {} }, { clase: 'cierre', quien: '42', contenido: { cobertura: 90 } }]) oyentes.forEach((f) => f({ tipo: 'asiento', asiento }));
    await libro.alDia();
    igual(libro.fallos.join(' | '), '');
    const [apertura, cierre] = libro.registro().asientos;
    igual(cierre.clase, 'cierre'); igual(cierre.contenido.capaLegal, 'snap-9'); igual(cierre.contenido.cobertura, 90);
    cierto(!('capaLegal' in apertura.contenido), 'solo el cierre lo lleva');
  });
}

if (process.argv[1] && process.argv[1].endsWith('anfitriones/tecous/probar.mjs')) { await probarTcu(); console.log(`\n${cuenta.bien} pruebas bien, ${cuenta.mal.length} mal.`); process.exit(cuenta.mal.length ? 1 : 0); }
