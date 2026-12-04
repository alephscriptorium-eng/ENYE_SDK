// mini-tramos.mjs — un pack de tramos mínimo para las pruebas, sin tocar packs/. Lo usan probar.mjs
// y las pruebas de los anfitriones que quieran ver un pack de tramos en su página.
//
// Es MINI (el juego de preguntas de probar.mjs, aquí en un nivel de dos rondas con lo que pide su
// pantalla) seguido de un recorrido como el primero de MINI_R, con pronósticos y nombres cortos. La
// segunda ronda trae réplica y rejilla. El camino a → b → z acaba en «Final Z» (97 %); a → y, en
// «Final Y» (40 %).

const opcionesDe = (buena) => [0, 1, 2, 3].map((i) => ({ texto: `opción ${i}`, porque: `porque ${i}`, correcta: i === buena }));
const rondaDe = (buena, mas) => ({ titulo: 't', dice: 'd', pregunta: 'p', leccion: 'l', sello: { texto: 's', tono: 'ok' }, opciones: opcionesDe(buena), ...mas });
const linea = (quien, dice = 'hola') => ({ quien, dice });
const fuente = { nombre: 'f', url: 'https://x', sostiene: 's' };
const fin = (titulo, pronostico) => ({ titulo, texto: 't', llevas: ['x'], pronostico });

export const MINI_T = {
  id: 'minit', tipo: 'tramos', titulo: 'Mini tramos', lema: 'l', corte: '2026-12-04', avisoGuion: 'Guion de ejemplo.', portada: ['p'], reglas: 'r',
  puntos: { intentos: [100, 50, 20, 0], racha: 20 }, preguntas: ['q'],
  elenco: [{ id: '42', nombre: '42', rol: 'guía', hace: 'h', color: '#ffa500' }, { id: 'letra', nombre: 'Letra', rol: 'jurista', hace: 'h', color: '#444444' }],
  tramos: [
    { tipo: 'juego', niveles: [{ id: 'n1', nombre: 'N', caso: 'c', entradilla: ['e'], sugerencias: ['s'], fuentes: [fuente],
      rondas: [rondaDe(2), rondaDe(0, { replica: 'Eso es.', rejilla: { placa: 'Portales', nota: 'Uno está tapiado.', casillas: ['p1', 'p2', 'p3'], senalada: 1, cartel: 'Portal tapiado' } })],
      cierre: { titulo: 'Recuento', preguntas: ['q'], bloques: [{ rotulo: 'b', texto: 't' }], nota: 'n' } }] },
    { tipo: 'recorridos', recorridos: [
      { id: 'uno', perfil: 'Uno', necesidad: 'n', persona: { nombre: 'A', quien: 'q' }, entradilla: 'e', elenco: ['42', 'letra'], inicio: 'a', sugerencias: ['s'], fuentes: [fuente],
        pasos: [
          { id: 'a', titulo: 'A', lineas: [linea('42'), linea('letra')], opciones: [{ texto: 'Ir por b', corto: 'por b', va: 'b', pronostico: 97 }, { texto: 'Ir por y', corto: 'por y', va: 'y', pronostico: 40 }] },
          { id: 'b', titulo: 'B', lineas: [linea('letra')], opciones: [{ texto: 'Acabar', va: 'z' }] },
          { id: 'y', titulo: 'Y', lineas: [linea('42')], fin: fin('Final Y', 40) },
          { id: 'z', titulo: 'Z', lineas: [linea('42')], fin: fin('Final Z', 97) },
        ] },
    ] },
  ],
  final: { antetitulo: 'Antes del final', titulo: 'Gran final', lema: 'Lema del final', apuesta: 'La apuesta', dato: 'Un dato', sello: { tono: 'no', texto: 'No compila' },
    barras: 'Cómo acaba cada camino', calendarioTitulo: 'Lo que viene', calendario: [{ cuando: 'enero', que: 'una cosa' }, { cuando: 'mayo', que: 'otra' }], leccion: 'La lección', nota: 'Una nota' },
};
