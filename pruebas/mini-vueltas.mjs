// mini-vueltas.mjs — un pack de vueltas mínimo para las pruebas, sin tocar packs/. Lo usan probar.mjs
// y las pruebas de los anfitriones que quieran ver un pack de vueltas en su página.
//
// Tres preguntas y cinco paradigmas (a, b, c, d, e), así que la creencia ocupa dos hojas: a, b, c y
// «Otro»; d, e y «No lo sé». Las opciones, por pregunta:
//   q1: a b c d    q2: b a e c    q3: c d a b
// Elegir siempre «a» en la vuelta 1 es [0, 1, 2].

const pieza = (id, autor = 'Autora') => ({ id, autor, texto: 'Texto ' + id + '.', url: 'https://ejemplo.org/' + id });
const paradigma = (id, color, contra, origen = ['x1']) => ({ id, nombre: 'Par ' + id.toUpperCase(), rol: 'rol ' + id, hace: 'h', color, sostiene: 'Sostiene ' + id + '.', origen, contra });
const pregunta = (id, des) => ({ id, pieza: id, disputa: 'Disputa ' + id, dice: 'Dice ' + id + '.', opciones: des.map((de) => ({ texto: 'Frase ' + id + de, de })) });

export const MINI_V = {
  id: 'miniv', tipo: 'vueltas', titulo: 'Mini vueltas', lema: 'l', corte: '2026-12-09', avisoGuion: 'Guion de ejemplo.', portada: ['p1', 'p2'],
  rotulos: ['Uno', 'Dos'],
  elenco: [{ id: '42', nombre: '42', rol: 'anfitriona', hace: 'h', color: '#ffa500' },
    paradigma('a', '#66ccff', 'b', ['x1', 'x2']), paradigma('b', '#ff7b6e', 'a'), paradigma('c', '#9f9f40', 'a', ['x2']), paradigma('d', '#cc99ff', ['a', 'b']), paradigma('e', '#7bd88f', 'c')],
  piezas: [pieza('q1'), pieza('q2'), pieza('q3'), pieza('x1', 'Otro Autor'), pieza('x2'), pieza('h1'), pieza('v'), pieza('pq')],
  citados: [{ nombre: 'Montaigne', piezas: ['x1'] }, { nombre: 'Auerbach', piezas: ['x2', 'q1'] }],
  preguntas: [pregunta('q1', ['a', 'b', 'c', 'd']), pregunta('q2', ['b', 'a', 'e', 'c']), pregunta('q3', ['c', 'd', 'a', 'b'])],
  creencia: { dice: 'Con quién.', otro: 'Otro', nose: 'No lo sé' },
  taller: { dice: 'Ahora con herramienta.', movio: { rotulo: 'Ocupa dos sitios:', piezas: ['h1', 'x2'] } },
  cierre: { vale: { pieza: 'v', opciones: ['Sí', 'No', 'Solo donde me moví', 'La pregunta sobra'] }, paraque: { pieza: 'pq', nota: 'Se queda aquí.' } },
  fuentes: [{ nombre: 'f', url: 'https://ejemplo.org/f', sostiene: 's' }],
};
