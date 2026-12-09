# Vestidor de skills · p. ej. traje-sdk (su traje asistente-ensayistico), visto desde ñ

Para ñ, el tipo es **vestidor de skills de consola**: un paquete de skills que un agente de consola (p. ej.
Claude Code) se pone y sigue sobre una carpeta de trabajo. **traje-sdk** es el que hay hoy, el ejemplo, y su
traje **asistente-ensayistico** es el que usa la vuelta 3 de un pack de vueltas. Todo lo que es solo suyo vive en
esta carpeta, que se puede borrar sin romper nada más. Otro vestidor entraría igual: su carpeta en
`anfitriones/`.

No es un sitio donde corra la página: aquí no hay `destino.mjs`. Hay un exportador y sus pruebas.

## La vuelta 3

«Optimizando el pensamiento» enseña, en su visita, una herramienta para leer, contar y fichar textos, sin
tocarla. traje-sdk ha publicado una skill que hace cosas parecidas en una consola. La vuelta 3 es seguir la
partida con ella:

1. Jugar la partida y, al final, descargar el acta (`acta-pensamiento.json`).
2. Con este repo, convertir el acta y el corpus del pack en una carpeta «mundo»:

   ```bash
   node anfitriones/vestidor/exportar-mundo.mjs pensamiento --acta acta-pensamiento.json --salida ../mundo-pensamiento
   ```

3. En esa carpeta, ponerse el traje y pedirle cosas en orden. El guion está en `VUELTA-3.md`, dentro del mundo.

Guía para quien juega: [`docs/pensamiento/vuelta-3.md`](../../docs/pensamiento/vuelta-3.md).

## El exportador

`exportar-mundo.mjs <pack> [--acta fichero.json] [--salida carpeta]`. Sin dependencias. Por defecto escribe en
`anfitriones/vestidor/salida/mundo-<pack>/` (ignorada por git). No escribe en una carpeta que ya tenga algo.

Vale para cualquier pack de tipo `vueltas`; con otro tipo sale con error y lo dice. Deja la forma que pide el
traje (su `reference/mundo.md`):

| Fichero | Qué lleva |
|---|---|
| `CALIBRACION.md` | Qué es el mundo (el corpus de un debate, piezas cortas), idiomas, cómo se cita (autor, fecha si se sabe, enlace; el lugar es la pieza) y que el fondo es pequeño a propósito |
| `fondo/<autor>/<año>-<titulo-corto>.md` | Las piezas de cada autor, literales, con su id y su enlace. Las que comparten enlace (un tuit o un hilo) van en un fichero. Nada de guion |
| `hipotesis.md` | Con `--acta`, la posición de la vuelta 2 en cada nudo (titular y razón, y la cita de la que sale), dónde se movió, el camino de la visita, «¿vale la pena?» y «¿para qué?», cada una con su «tumba: …». Sin acta, una plantilla con los nudos y sus citas |
| `VUELTA-3.md` | Cómo ponerse el traje y siete peticiones en orden con sus gestos (fondo, ficha, giros, universo, cruce, cotejo, tumbar), y los límites. Los nombres salen del fondo del pack: no hay ninguno escrito a mano |

Tres decisiones, para quien lo mantenga:

- **Lo que es fondo.** Solo las piezas del pack (`piezas`): citas con autor y enlace. Las posiciones (titular y
  razón), lo que se explica en cada nudo, la visita, lo que dice el elenco y lo que dicen las fuentes del pack es
  guion y no entra. Una prueba lo comprueba frase a frase.
- **La fecha.** Sale del identificador del enlace cuando es un tuit (los de X llevan dentro el momento en que se
  publicaron). Si el enlace lo comparten piezas de varios autores, es el de un hilo: la fecha es la del tuit
  del que cuelga y las respuestas son de ese día o de después, y el fichero lo dice. Sin fecha, el año del corte.
- **El acta.** Se lee la última partida que trae. Un acta que no es JSON, de otro pack, a medias o con basura
  no para nada: el mundo sale, `hipotesis.md` dice qué falta y lo que falta queda en blanco.

## Lo que pide traje-sdk

Leído en su copia local, v0.2.0 (commit `636a52b`, 9 de diciembre de 2026):

- El paquete es `@aleph/traje-sdk`, en el registro de la forja. En el `.npmrc`:
  `@aleph:registry=https://git.alephscriptorium.eu/api/packages/aleph/npm/`. Después,
  `npx traje-sdk ponerse asistente-ensayistico --runtime claude`.
- El traje es una skill: instrucciones y plantillas. Sin interfaz ni base de datos.
- No se ha usado todavía con textos de verdad: en traje-sdk solo están probados su contador de nombres y el
  ciclo `ponerse`/`quitarse`.
- Sale de lo que Evgeny Morozov contó en público de su programa, el que enseña la visita del juego. No usa código
  suyo ni tiene relación con él ni su aval (`armarios/PROCEDENCIA.md` de traje-sdk).
- Su `package.json` dice `UNLICENSED`. ñ no copia nada suyo: escribe una carpeta con la forma que el traje lee.

Declarado en [`externos.json`](../../externos.json).

## Pruebas

`node anfitriones/vestidor/probar.mjs`, o `node probar.mjs` desde la raíz, que las corre detrás de las del kit.
Usan el pack real, `packs/pensamiento`. Generan el mundo en un directorio temporal, con acta y sin ella, y
comprueban: la forma, que cada texto del fondo es literal del pack, que no hay guion en el fondo, que
`hipotesis.md` trae las tres posiciones del acta con la cita de la que salen, que un acta rota no revienta, que
vale para el pack de vueltas mínimo de las pruebas sin nombrar a nadie del pack real y que rechaza otros tipos.

## Sin comprobar

- Nadie ha jugado la vuelta 3 con el traje puesto de verdad: no se ha instalado el paquete desde el registro ni se
  ha pedido ningún gesto sobre un mundo exportado.
- Cómo lee el traje un fondo de tuits (sin páginas ni notas): `CALIBRACION.md` le dice que el lugar es la pieza,
  pero no se ha visto qué hace con eso.
