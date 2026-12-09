// mini-vueltas.mjs — un pack de vueltas mínimo para las pruebas, sin tocar packs/. Lo usan probar.mjs
// y las pruebas de los anfitriones que quieran ver un pack de vueltas en su página.
//
// Tres nudos, cada uno con cuatro posiciones. Las posiciones salen de piezas de tres autores:
//   n1: x1 (Otro Autor) x2 (Autora) h1 (Tercera) q2 (Autora)
//   n2: x2 h1 x1 q3      n3: h1 x1 x2 q1
// La visita: a → b → z o a → c → z (c también lleva a b). z es el fin. a trae «T1» al cuaderno; b, «T2».

const pieza = (id, autor = 'Autora') => ({ id, autor, texto: 'Texto ' + id + '.', url: 'https://ejemplo.org/' + id });
const nudo = (id, piezas, de) => ({
  id, titulo: 'Nudo ' + id, piezas, llano: 'Llano ' + id + '.', saber: 'Saber ' + id + '.',
  posiciones: de.map((p, i) => ({ titular: 'Titular ' + id + '-' + (i + 1), razon: 'Razón ' + id + '-' + (i + 1) + '.', pieza: p })),
  viste: ['Visto ' + id + ' uno.', 'Visto ' + id + ' dos.'],
});
const linea = (quien, dice) => ({ quien, dice });

export const MINI_V = {
  id: 'miniv', tipo: 'vueltas', titulo: 'Mini vueltas', lema: 'l', corte: '2026-12-09', avisoGuion: 'Guion de ejemplo.', portada: ['p1', 'p2'],
  rotulos: ['Uno', 'Dos'],
  elenco: [{ id: '42', nombre: '42', rol: 'anfitriona', hace: 'h', color: '#ffa500' },
    { id: 'glosa', nombre: 'Glosa', rol: 'lectora', hace: 'h', color: '#1f7bbf' }, { id: 'fiel', nombre: 'Fiel', rol: 'fiel', hace: 'h', color: '#6a4fc7' }],
  piezas: [pieza('q1'), pieza('q2'), pieza('q3'), pieza('x1', 'Otro Autor'), pieza('x2'), pieza('h1', 'Tercera'), pieza('v'), pieza('pq')],
  nudos: [{ ...nudo('n1', ['q1'], ['x1', 'x2', 'h1', 'q2']), dice: 'Dice n1.' }, nudo('n2', ['q2', 'q3'], ['x2', 'h1', 'x1', 'q3']), nudo('n3', ['q3'], ['h1', 'x1', 'x2', 'q1'])],
  visita: {
    inicio: 'a',
    pasos: [
      { id: 'a', titulo: 'Paso A', lineas: [linea('42', 'Línea a1.'), linea('glosa', 'Línea a2.')], aprendes: [{ termino: 'T1', es: 'Uno.' }], opciones: [{ texto: 'A b', va: 'b' }, { texto: 'A c', va: 'c' }] },
      { id: 'b', titulo: 'Paso B', lineas: [linea('fiel', 'Línea b1.')], aprendes: [{ termino: 'T2', es: 'Dos.' }], opciones: [{ texto: 'B z', va: 'z' }] },
      { id: 'c', titulo: 'Paso C', lineas: [linea('glosa', 'Línea c1.')], opciones: [{ texto: 'C z', va: 'z' }, { texto: 'C b', va: 'b' }] },
      { id: 'z', titulo: 'Paso Z', lineas: [linea('42', 'Línea z1.')], fin: { titulo: 'Lo visto', texto: 'Texto del fin.', llevas: ['Lleva uno.', 'Lleva dos.'] } },
    ],
  },
  cierre: {
    dice: 'Esto es lo que mirar te ha movido.',
    vale: { pregunta: '¿Vale?', pieza: 'v', opciones: [{ texto: 'Sí', razon: 'Porque sí.' }, { texto: 'No', razon: 'Porque no.' }, { texto: 'Según', razon: 'Depende.' }, { texto: 'Sobra', razon: 'Sobra.' }] },
    paraque: { pregunta: '¿Para qué?', pieza: 'pq', nota: 'Se queda aquí.' },
  },
  fuentes: [{ nombre: 'f', url: 'https://ejemplo.org/f', sostiene: 's' }],
};
