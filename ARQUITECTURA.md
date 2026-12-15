# Arquitectura · Ñ_SDK

Cómo está hecho ñ y por qué. Para quien baja el repo y quiere entenderlo antes de tocarlo. Cómo
arrancarlo está en [`README.md`](README.md); qué falta por hacer, en [`ESTADO.md`](ESTADO.md); las
reglas para trabajar aquí, en [`AGENTS.md`](AGENTS.md).

## La idea

Un juego de preguntas es contenido más unas reglas. Todo lo demás cambia según dónde y cómo se
juegue: con qué se maneja, quién responde cuando preguntas y qué sitio lo aloja. ñ separa esas cuatro
cosas para que cambiar una no obligue a tocar las otras.

| Pieza | Pregunta que responde | Hoy hay |
|---|---|---|
| **Pack** | ¿A qué se juega? | Cinco tipos: test («¿Compila?», `packs/compila/`), recorridos («Fabricando consenso», `packs/consenso/`), deslinde («Licenciando el consenso», `packs/licencia/`), tramos («¿Compila? #LaLigaGate», `packs/laligagate/`) y vueltas («¿Optimizar el pensamiento?», `packs/pensamiento/`) |
| **Entradas** | ¿Quién lo maneja? | Teclado y ratón · agitar ante la cámara · dedos · voz |
| **Voces de 42** | ¿Quién responde? | Guion en la página · modelo local (Ollama) |
| **Anfitriones** | ¿Dónde corre? | Suelto (doble clic o web) · Red P2P (p. ej. Oasis) · junto a una capa legal (p. ej. TECOUS), simulada |

En medio está el **núcleo**: el motor que lleva la partida y los puntos, las pantallas que la pintan y
el contrato por el que todo lo demás le habla.

## El mapa

```mermaid
flowchart LR
  subgraph nuestro["Lo nuestro"]
    pack["packs/&lt;id&gt;/<br>contenido · intercambios"]
    entradas["entradas/<br>teclado · movimiento · manos · voz"]
    subgraph nucleo["nucleo/"]
      intenciones["intenciones<br>(el contrato)"]
      motor["motores, uno por tipo<br>motor · recorrido · deslinde · tramos · vueltas"]
      pantallas["pantallas, una por tipo<br>pantallas · escenario · mesa · tramos · vueltas"]
    end
    ia["ia/<br>guion · local · cuarentaydos"]
    suelto["anfitriones/suelto.mjs"]
    construir["construir.mjs"]
    servir["servir.mjs"]
  end
  subgraph ajeno["Lo de otros"]
    oasis["Red P2P, p. ej. Oasis<br>anfitriones/oasis/<br>destino · anfitrión · simulador"]
    terceros["terceros/mediapipe/"]
  end
  dist["dist/<br>un HTML por pack y destino"]

  entradas -->|"seis intenciones"| intenciones --> motor
  motor -->|"avisa"| pantallas
  pantallas -->|"puntos y voces"| suelto
  suelto --> ia
  pack --> construir
  nucleo --> construir
  construir --> dist
  oasis -.->|"destino.mjs"| construir
  servir --> dist
  entradas -.->|"al encender «Dedos»"| terceros
```

Las flechas continuas son dependencias del kit. Las de puntos son enganches opcionales: se pueden
quitar y el resto sigue funcionando.

## Cómo se arma una página

No hay empaquetador ni dependencias. `construir.mjs` hace esto por cada pack y cada destino:

1. Lee `packs/<id>/contenido.json` y lo pasa por `revisar` (`nucleo/contenido.mjs`). Si no pasa, no construye.
2. Pega, en orden, los módulos que tocan: los comunes, las entradas del destino, sus voces de 42, su
   anfitrión y el arranque. Les quita `import` y `export` y los mete en un único `<script>`.
3. Mete el contenido y los intercambios como datos (`<script type="application/json">`).
4. Lo vuelca todo en `nucleo/plantilla.html` y escribe **un solo fichero HTML autónomo**.

Por eso la página se abre con doble clic, sin red y sin servidor, y por eso cabe dentro de un sitio que
la selle con una política estricta. El precio son tres normas para los módulos: cada `import` en una
línea, exportar solo con `export function` o `export const`, y ningún nombre de primer nivel repetido
entre módulos. `construir.mjs` falla si alguna se rompe.

Los mismos módulos se importan tal cual desde las pruebas: lo que se prueba es lo que se pega.

`dist/` va dentro del repo a propósito: quien lo baja puede jugar sin instalar nada. Una prueba falla si
`dist/` se queda atrás respecto al pack o al código.

## Los cuatro contratos

Son pequeños, y todo el diseño cuelga de ellos.

### 1 · Intenciones: lo único que una entrada puede decir

`nucleo/intenciones.mjs`. El juego no sabe si le habla una tecla, una mano o una voz.

| Intención | Qué hace |
|---|---|
| `elegir(n)` | Responde con la opción n (1 a 4). Si falla, cuesta puntos |
| `marcar(n)` | Resalta la opción n sin responder. No cuesta nada |
| `sellar()` | Responde con la opción marcada |
| `soltar()` | Quita la marca |
| `seguir()` | La acción principal de la pantalla: empezar, siguiente ronda, ver el resumen |
| `preguntar(texto)` | Manda el texto a 42 |

Una entrada puede leer una sola cosa: `marcada()`.

La decisión que importa: **los gestos y la voz nunca llaman a `elegir`; marcan y luego sellan.** Fallar
cuesta puntos y rompe la racha, y un gesto mal leído no puede costarle la ronda a nadie. Solo el
teclado y el ratón responden de un golpe.

### 2 · Entrada: `conectarX(intenciones, contexto)`

Un fichero en `entradas/` que exporta `conectarNombre`. Recibe las intenciones y un `contexto` con lo
poco que necesita de la página: `interruptor(…)` para poner su botón en la barra, `ajustes(…)` para sus
números (que se pueden cambiar desde la dirección con `?ajuste&tMarca=800`) y `toma`/`deja` para
recursos que solo puede tener una a la vez, como la cámara.

Cada entrada separa lo que **lee** (cámara, micrófono) de lo que **decide** (un lector puro que
convierte lecturas y tiempos en intenciones). El lector se prueba sin dispositivo. Todas menos el
teclado nacen apagadas y se encienden con su botón.

### 3 · Voz de 42: `{ id, rotulo, preguntar(texto) }`

`preguntar` devuelve una promesa con
`{ answer, source: 'trained' | 'closest' | 'model' | 'none', similarity, matched, nota?, warning? }`.

| Voz | Dónde vive | Qué hace |
|---|---|---|
| Guion (`ia/guion.mjs`) | Dentro de la página | Busca entre los intercambios aprobados del pack. Sin red |
| Local (`ia/local.mjs`) | En la página, pregunta a `servir.mjs` | Un modelo de Ollama redacta con esos intercambios como contexto |
| El 42 del nodo | En el anfitrión de la red P2P | Pregunta al nodo que aloja el juego (p. ej. un Oasis) |

`source` dice cuánto fiarse: `trained` y `closest` son respuestas aprobadas por alguien; `model` es
texto de un modelo en vivo y la página avisa de que nadie lo ha comprobado. Es el lema del juego
hecho contrato: 42 afirma, tú compruebas. Lo que devuelve un modelo se pinta siempre como texto, nunca
como marcado.

`ia/cuarentaydos.mjs` es la parte de servidor: el guion más Ollama, con caída al guion si el modelo
falla. No sabe en qué sitio corre; quien lo monta le da su presentación.

### 4 · Anfitrión: `crearAnfitrion({ C, motor, guion })`

Devuelve `{ id, voces, pintaFinal(hoja), alReiniciar() }`. Decide las dos cosas que dependen del
sitio: **a dónde van los puntos** y **qué voces tiene 42**.

| Anfitrión | Puntos | Voces |
|---|---|---|
| Suelto | La mejor marca, en el navegador. No sale de él | Guion; y el modelo local si `servir.mjs` lo ofrece |
| Red P2P (p. ej. Oasis) | Formulario al salón de la fama del nodo | Guion; y el 42 del nodo |

Cada página lleva un solo anfitrión.

## El pack

Un juego es una carpeta en `packs/` con datos, sin código:

- `contenido.json`: título, portada, reglas, puntos y niveles. Cada nivel trae rondas, un cierre,
  preguntas sugeridas para 42 y sus fuentes (con `https`). Cada ronda es una afirmación de 42, una
  pregunta, **cuatro opciones con exactamente una correcta**, y el porqué de cada una.
- `intercambios.json`: lo que 42 sabe. Pares pregunta-respuesta ya aprobados.
- `thumbnail.svg`: la miniatura, para los anfitriones que la piden.

El `id` es el nombre de la carpeta: minúsculas y cifras. Lo que exige cada campo está en
`nucleo/contenido.mjs` y cabe en una pantalla.

«¿Compila?» es la demostración: dos niveles, uno sobre validar con Lean y otro sobre el euro digital.
Quien traiga otro pack no necesita nada de él.

## Las dinámicas, una línea

Para quien mantenga el motor. ñ tiene tres maneras de jugar que son una progresión, no tres motores
sueltos: cada una añade una cosa a la anterior. Un cuarto tipo de pack, «tramos», no es una dinámica
más: encadena en una partida tramos de las que ya hay. El quinto, «vueltas» (9 de diciembre de 2026),
sí lo es: contesta los mismos nudos dos veces, con una visita en medio, y no se falla.

| Dinámica | Motor | Qué se hace | Qué añade |
|---|---|---|---|
| Test | `nucleo/motor.mjs` | Responder una ronda hasta acertar; fallar cuesta | El acierto, el fallo y el marcador |
| Recorrido | `nucleo/recorrido.mjs` | Avanzar por pasos y elegir camino; no se falla | Los pasos, el elenco y la elección sin acierto |
| Deslinde | `nucleo/deslinde.mjs` | Llevar cada carta a su zona y decidir lo que no tiene zona | La mesa, la carta de decisión y el acta |
| Tramos | `nucleo/tramos.mjs` | Jugar un test y, detrás, un recorrido, en una sola partida | El paso de un tramo a otro, el pronóstico y el gran final |
| Vueltas | `nucleo/vueltas.mjs` | Contestar los mismos nudos dos veces, con una visita (un recorrido alojado) en medio; no se falla | Lo visto en la segunda vuelta, la cita de la que viene cada posición y la ficha |

Los cinco hablan igual con las intenciones (`responder`, `marcar`, `soltar`, `sellar`, `seguir` y
`E.marcada`) y avisan igual (`suscribir`), así que entradas y voces no distinguen uno de otro.

| Tipo de pack | `"tipo"` | Motor y pantalla | Ejemplo |
|---|---|---|---|
| Test | (sin tipo) | `motor.mjs` · `pantallas.mjs` | `packs/compila/` |
| Recorridos | `recorridos` | `recorrido.mjs` · `escenario.mjs` (con `charla.mjs`) | `packs/consenso/` |
| Deslinde | `deslinde` | `recorrido.mjs`, `deslinde.mjs`, `acta.mjs`, `libro.mjs` · `mesa.mjs` (con `charla.mjs`) | `packs/licencia/` |
| Tramos | `tramos` | `motor.mjs`, `recorrido.mjs`, `tramos.mjs` · `pantallas.mjs`, `escenario.mjs`, `tramos-pantalla.mjs` | `packs/laligagate/` |
| Vueltas | `vueltas` | `recorrido.mjs`, `vueltas.mjs`, `acta.mjs`, `libro.mjs` · `vueltas-pantalla.mjs` (con `charla.mjs`) | `packs/pensamiento/` |

**El deslinde tiene contrato, pantalla y montaje.** Su entrada en `POR_TIPO` (`construir.mjs`) pega
el motor de recorridos, `deslinde.mjs`, `acta.mjs`, `libro.mjs` (quien escribe el acta: oye los
asientos y pone la partida y la fecha), `charla.mjs` (la conversación, las opciones y la caja de
preguntas, que comparte con `escenario.mjs`) y `mesa.mjs` (la pantalla), con los estilos de
`mesa.css` solo en sus páginas. El acta vive en la memoria de la página y se descarga como JSON.

### Qué toma el deslinde de cada motor

- **De `recorrido.mjs`, todo: lo carga y lo usa sin tocarlo.** Una carta en la niebla trae un
  recorrido con la forma de siempre (pasos, líneas, opciones, fin). El deslinde crea un motor de
  recorridos con las nieblas del pack y, mientras dura una, le pasa las intenciones y reenvía sus
  avisos. Solo se salta su portada y su pantalla de elenco. La revisión del pack hace lo mismo:
  `revisarDeslinde` pasa cada niebla por `revisarRecorridos`. La elección que queda escrita es la
  última opción tomada, la que lleva al fin, con su motivo.
- **De `motor.mjs`, la regla, no el fichero.** Una carta de hecho se juega como una ronda: se responde
  hasta acertar, cada fallo cuesta, lo fallado no se repite, y los avisos se llaman igual (`acierto`,
  `fallo`, `marca`). No se carga `motor.mjs` porque de sus 3 255 bytes solo valdría la respuesta
  (unos 900): su marcador sube con racha y la cobertura baja; baraja las opciones y las zonas no se
  mueven de su tecla; y recorre niveles en orden, mientras que aquí las cartas las saca quien juega.
  Usarlo pediría engañarlo (un azar fijo, puntos que no se miran, vistas que se saltan) y pesaría más.
- **Nuevo de verdad:** la mesa (un mazo, una mano de hasta cuatro cartas y cuatro zonas), la carta de
  decisión (consecuencias del elenco y opciones con motivo, sin acierto), el papel en tres capas y los
  asientos que se emiten para el acta.

### El acta vale para todos los tipos

`nucleo/acta.mjs` no sabe a qué se juega. La clase de un asiento es una palabra abierta; solo cuatro
tienen regla (`apertura`, `cierre`, `reemplazo`, `lapida`). El deslinde usa `hecho`, `eleccion` y
`acuerdo`; las vueltas (`vueltas.mjs`), `apertura`, `eleccion` y `cierre`, sin `sobre`. El motor no
escribe en el acta: avisa con `{ tipo: 'asiento', asiento }` y quien lo monta le pone partida y fecha
y lo da de alta.

Los dos motores viejos no emiten asientos, y **no hace falta cambiarlos para que dejen acta**: ya
avisan de todo lo que habría que escribir. Bastaría un oído en el montaje, o tres líneas en cada uno:

| Motor | Momento (ya avisa) | Asiento |
|---|---|---|
| `motor.mjs` | `seguir` en la portada (vista `nivel`, la primera vez) | `apertura`: el pack y sus reglas de puntos |
| | `responder` con acierto (aviso `acierto`; `E.n`, `E.r` y `E.fallos` dicen cuál y con cuántos fallos) | `ronda`: nivel, ronda, fallos y puntos |
| | `seguir` en el último cierre (vista `final`) | `cierre`: puntos y mejor racha |
| `recorrido.mjs` | `responder` en la portada (aviso `eleccion` con `recorrido`) | `apertura`: el perfil elegido |
| | `responder` en un paso (aviso `eleccion` con `opcion`; `E.paso` aún es el paso de salida) | `eleccion`: paso, opciones y la elegida. Para llevar motivo, la opción tendría que traerlo, como en la niebla |
| | `seguir` al acabar (vista `fin`) | `cierre`: el camino y lo que te llevas |

En un test o un recorrido los asientos no llevarían `sobre`: ese campo nombra una pieza de la obra,
y dos partidas no pueden dar de alta la misma. Dos personas sí pueden responder la misma ronda.

### Los pesos, medidos

Bytes medidos de nuevo el 9 de diciembre de 2026, en la rama `juego/pensamiento`. «Pegado» es lo que llega a la página: sin las
líneas de comentario, la sangría ni las líneas en blanco. Los estilos de `nucleo/plantilla.html` llegan
apretados (`apretarCss` en `construir.mjs`: sin comentarios ni espacios de sobra, lo entrecomillado
intacto): 2 454 bytes menos por página. Los de cada tipo (`mesa.css`, `tramos.css`) y los del
anfitrión van como están.

| Módulo | En el repo | Pegado |
|---|---|---|
| `nucleo/motor.mjs` | 4 017 | 2 889 |
| `nucleo/recorrido.mjs` | 4 790 | 3 055 |
| `nucleo/deslinde.mjs` | 9 269 | 5 255 |
| `nucleo/acta.mjs` | 11 117 | 6 277 |
| `nucleo/tramos.mjs` | 4 555 | 2 397 |
| `nucleo/tramos-pantalla.mjs` | 4 391 | 3 028 |
| `nucleo/pantallas.mjs` | 12 123 | 10 396 |
| `nucleo/escenario.mjs` | 6 707 | 5 149 |
| `nucleo/charla.mjs` | 8 012 | 5 893 |
| `nucleo/vueltas.mjs` | 7 938 | 4 308 |
| `nucleo/vueltas-pantalla.mjs` | 10 937 | 7 819 |
| `nucleo/vueltas.css` | 554 | 554 |

Una página suelta lleva unos 51 100 bytes que no dependen del juego (plantilla, guion, intenciones,
entradas, voz local, anfitrión y arranque). Lo que queda para el pack (contenido e intercambios) en la
página suelta de cada uno, que es la más pesada de los tres destinos:

| Pack | Página sin pack | Pack | Página | Hasta 102 400 |
|---|---|---|---|---|
| `compila` (test) | 62 069 | 22 728 | 84 797 | 17 603 |
| `consenso` (recorridos) | 62 970 | 32 581 | 95 551 | 6 849 |
| `licencia` (deslinde) | 80 452 | 20 715 | 101 167 | 1 233 |
| `laligagate` (tramos) | 82 244 | 19 673 | 101 917 | 483 |
| `pensamiento` (vueltas) | 78 434 | 19 766 | 98 200 | 4 200 |

En la red P2P y en la capa legal las páginas pesan menos (la de `laligagate`, 87 029 y 96 024): no
llevan gestos ni voz local, o llevan menos.

Hay una prueba que vigila que el deslinde y el acta no pasen de 12,5 KB pegados entre los dos (hoy,
11 532 bytes). Y el acta cabría hoy en la página suelta de «Fabricando consenso» por poco: le quedan 6 849
bytes y el acta pegada pesa 6 277.

### Encadenar tramos: el tipo «tramos»

Un pack `"tipo": "tramos"` encadena en una partida varios tramos, cada uno de un tipo que ya existe.
El primero es `packs/laligagate/`: seis rondas de test y, detrás, un recorrido con pronóstico que
acaba en un gran final. Nació del suelto `sueltos/laligagate.html`, que ya no está (sigue en el
historial de git: `git show 0d72200:sueltos/laligagate.html`).

- **Datos.** Arriba, lo común: `id`, `titulo`, `lema`, `corte` (AAAA-MM-DD, obligatorio),
  `avisoGuion`, `portada`, `reglas`, `puntos`, `preguntas` y `elenco`. Después, `tramos: [{ tipo:
  "juego", niveles }, { tipo: "recorridos", recorridos }]`, y `final`, el gran final (`titulo`,
  `apuesta`, `barras`, `calendarioTitulo`, `calendario`, `leccion`; y si se quiere `antetitulo`,
  `lema`, `dato`, `sello`, `nota`). Cada tramo se juega con `{ ...lo común, ...el tramo }`.
- **Campos nuevos, opcionales.** `ronda.replica`: lo que contesta 42 al acertar (lo pinta
  `pantallas.mjs`, «42: …», y vale también en un pack de test). `ronda.rejilla`: casillas, una
  señalada y un cartel que sale al acertar (el portal tapiado). En un recorrido, `pronostico` (0–100)
  y `corto` en cada opción, y `pronostico` en cada fin: con él se pintan las barras del gran final.
- **Revisión.** `revisarTramos` pasa cada tramo por la revisión de su tipo, como hace
  `revisarDeslinde` con la niebla, y cada fallo dice en qué tramo está. Mira además los puntos, la
  réplica, la rejilla, los pronósticos y el final.
- **Motor.** `crearMotorTramos` crea `motor.mjs` y `recorrido.mjs` sin tocarlos, les pasa las
  intenciones mientras son el tramo activo y reenvía sus avisos. `E.vista`, `E.marcada` y `E.puntos`
  son espejo del activo; `E.ruta` son las opciones elegidas y `E.fin`, el final al que se llegó. El
  pronóstico se pinta dentro del texto de la opción («… · 97 %»), así `escenario.mjs` lo enseña sin
  saber que existe.
- **Cadena de vistas.** Portada → nivel → rondas → cierre del nivel, que es el recuento → elenco del
  primer recorrido (se salta la portada de recorridos) → pasos → fin → gran final, la vista `final`
  del motor de tramos. Solo se anda el primer recorrido del tramo.
- **Pantallas.** No se abren. `tramos-pantalla.mjs` monta `pantallas.mjs` y `escenario.mjs`, cada una
  con una fachada de su motor que no le avisa de la vista con la que su tramo acaba (`final` en el
  test, `portada` en el recorrido). Pinta la rejilla, los puntos en el marcador del recorrido y el gran
  final: apuesta, «tu ruta», barras, calendario y lección, con `pintaFinal` del anfitrión y dos
  salidas, «Probar otro camino» (vuelve al recorrido con los puntos) y «Volver a jugar».
  Si ningún fin lleva pronóstico (un recorrido que enseña, como `packs/verificar/`), no hay barras y
  su título no se pinta.
- **Peso.** Lo nuevo pegado (motor, pantalla y `tramos.css`) son 5 962 bytes, con un presupuesto de
  6 000 que vigila una prueba. Los estilos van solo en las páginas de tramos.
- **Lo que se lee raro y no se toca sin abrir las pantallas.** El botón del último recuento dice «Ver
  mi puntuación» y lleva al recorrido; el fin del recorrido ofrece «Otro perfil» y lleva al gran
  final; lo que dices en un paso («Tú») lleva el pronóstico pegado.
- **El deslinde** podría usar esta pieza para su niebla y dejar sus doce líneas propias. No está hecho.

### Un debate que se juega dos veces: el tipo «vueltas»

Un pack `"tipo": "vueltas"` es un debate en dos vueltas, con una visita guionizada en medio, que acaba
en una ficha, sin aciertos ni puntos. El de hoy es `packs/pensamiento/` («¿Optimizar el pensamiento?»,
9 de diciembre de 2026): tres nudos con las preguntas de Elizabeth Duval, cuatro posiciones en cada uno y
una visita de cinco pasos por dentro del programa que Evgeny Morozov se hizo para escribir su ensayo.

Se rehízo el 9 de diciembre de 2026 (0.6.0), por decisión del dueño: se retira el flujo de la primera
versión (la creencia, la máquina que sugería lo coherente con tu patrón, la sincronía y la mala lectura)
y su pack, «Moscas a cañonazos». Las actas de aquel pack no valen con este contrato.

- **Datos.** Los dice el comentario de `revisarVueltas` (`nucleo/contenido.mjs`): `elenco` (como en
  los recorridos; quien conduce, `conduce`, «42» si no se dice), `piezas` (las citas, tal cual, con
  autor y url https), `nudos` (`{ id, titulo, piezas (1 o 2), llano, saber, dice?, posiciones, viste }`,
  con exactamente cuatro posiciones `{ titular, razon, pieza }` y de 2 a 3 textos en `viste`),
  `visita` (`{ inicio, pasos }`, un recorrido de los de siempre), `cierre` (`dice?`, `vale` con
  `pregunta`, `pieza` y de 2 a 4 opciones `{ texto, razon }`, y `paraque` con `pregunta`, `pieza` y
  `nota?`) y `fuentes`. Opcionales: `rotulos` (el nombre de cada vuelta), `sugerencias` y `autoria`.
  La visita pasa por `revisarRecorridos` con un pack fabricado, y sus fallos salen con «visita: »
  delante, como los de un tramo.
- **Cadena de vistas.** Portada → `v1` (una por nudo, `E.n`) → `visita` (sus pasos) → `visto` →
  `v2` → `ficha` (con la pregunta de si vale la pena) → `paraque` (texto) → `fin` → portada.
- **Motor: aloja la visita en el motor de recorridos**, sin tocarlo, con la técnica del deslinde y su
  niebla: `crearMotorRecorridos({ ...C, recorridos: [{ fuentes: C.fuentes, ...C.visita }] })`. Se entra
  sin portada ni elenco (`reiniciar`, `responder(0)`, `ir('visita')`, `seguir`); mientras dura, las
  intenciones (`opciones`, `responder`, `marcar`, `soltar`, `seguir`) van a ese motor, `E.marcada`
  es espejo de la suya, sus pasos se reenvían como `{ tipo: 'paso' }` y sus líneas y marcas tal cual; su
  fin lleva a `visto` y deja el camino en `E.camino`. El submotor se expone como `motor.visita`.
  Habla igual con las intenciones y avisa con `vista`, `paso`, `linea`, `eleccion`, `marca`,
  `paraque` y `asiento`. El texto del «¿para qué?» entra con `motor.escribir(texto)` o con la intención
  `preguntar` en su vista, recortado a 300 puntos de código; no sale de la página.
- **Las cuentas de la ficha son funciones puras**, exportadas y probadas: `movidas(v1, v2)` (los nudos
  donde cambiaste, con la posición de antes y la de después), `autorDe(C, n, pos)` (el autor de la cita
  de la que sale una posición) y `cerca(C, v2)` (de qué autores salen tus posiciones finales, de más a
  menos veces).
- **Acta.** `acta.mjs` y `libro.mjs`, como en el deslinde: una `apertura` (`{ pack, nudos }`), una
  `eleccion` por respuesta (`{ vuelta, nudo, pos, texto, de }`: el titular y el autor de su pieza; la del
  cierre, `{ pregunta: 'vale', pos, texto }`) y un `cierre` con `v1`, `v2`, el camino de la visita,
  `movidas`, `cerca`, `vale` y `paraque`. Con tres nudos, nueve asientos. Sin `sobre`. Los pasos de la
  visita no dejan asiento: van en el cierre.
- **Pantalla.** `vueltas-pantalla.mjs` no carga `escenario.mjs`: usa dos charlas de `charla.mjs`, la
  de las vueltas y la de la visita (con su `trae`, que pinta «Al cuaderno»), y un solo oyente que reparte
  vistas, pasos, líneas y marcas a la que toque. En la vuelta 1 cada posición es su titular y su razón,
  sin autor; en la vuelta 2, además, la cita de la que viene, tu elección de la vuelta 1 marcada y «Lo que
  viste en la visita». Marcador: «vuelta N nudo n/3» y, en la visita, «visita · parada N». Como la mesa,
  no llama a `pintaFinal`: en la red P2P no hay formulario de puntos que pintar.
- **Peso.** Lo nuevo pegado (motor, pantalla y `vueltas.css`) son 12 681 bytes, con un presupuesto de
  14 500 que vigila una prueba. La página suelta de vueltas sin pack (la del pack mínimo de las pruebas,
  menos su contenido y sus intercambios) pesa 78 406 bytes, con un tope de 79 000 que vigila otra. La
  página suelta de `pensamiento` pesa 98 200 bytes (pack pegado, 19 766; quedan 4 200); en la red P2P,
  83 069, y con la capa legal, 92 033. Ningún módulo compartido ha cambiado: las otras cuatro páginas pesan
  lo mismo que antes.

## La frontera: lo nuestro y lo de otros

ñ nació dentro del simulador de un producto ajeno, una red P2P llamada Oasis, y ya no depende de él. Para que siga siendo
así hay una regla y una prueba.

**La regla.** Un anfitrión ajeno es el producto de otro. Vive entero en una carpeta de `anfitriones/`
y se engancha por dos ficheros que el kit busca sin saber su nombre:

- `destino.mjs`: qué página hay que sacarle (su anfitrión, sus entradas, su ruta de salida y, si
  necesita que el contenido diga algo suyo, un retoque).
- `probar.mjs`: sus pruebas, que `probar.mjs` de la raíz corre detrás de las del kit.

La carpeta puede importar del kit. El kit no importa de ella ni la nombra en su código, y los packs
tampoco.

**La prueba.** `probar.mjs` copia el repo sin esas carpetas y comprueba que construye y pasa. Otras
dos pruebas vigilan que ningún fichero nuestro importe o nombre a un anfitrión ajeno.

`terceros/` es otra cosa: código de otros que se usa tal cual (el motor de MediaPipe), fijado, con su
versión y la suma de cada fichero. `anfitriones/oasis/` es código nuestro sobre el producto de otro.

### Los externos, con nombre

Para ñ, el tipo de anfitrión es **red P2P**: un nodo que aloja el juego, guarda los puntos en su red y
tiene su propio 42. **Oasis** es la red P2P que hay hoy, el ejemplo; el kit no sabe cuál es. En el
scriptorium Oasis no se toca directamente: lo trae **O_SDK**, el mundo hermano que lo envuelve. Así
que la cadena es `ñ → red P2P → O_SDK → Oasis`:

| Externo | Qué es para ñ | Cómo se usa |
|---|---|---|
| **O_SDK** | El vendor de la red P2P dentro del ecosistema | Leído, no incluido. Hoy se porta como upstream: comparten el perfil «upstream» |
| **Oasis** (`epsylon/oasis`) | La red P2P de hoy: el producto de terceros que O_SDK envuelve | Leído, no incluido. De él salen el perfil «upstream» y la «propuesta» de PR |
| **MediaPipe** | El motor de «Dedos» | Incluido tal cual en `terceros/`, fijado |

Hay un matiz que conviene no perder: O_SDK va siguiendo a upstream con retraso, y lo que deja hacer a
un juego cambia de una versión a otra. Por eso `anfitriones/oasis/` mira a los dos, y no solo a O_SDK.

Hoy coinciden. Mirado el 3 de diciembre de 2026, O_SDK lleva Oasis 1.3.8 (y según su `CHANGELOG.md`
es lo desplegado en `pub.escrivivir.co`), y esa versión sella los juegos con la misma política, letra
a letra, que upstream 1.4.3. Por eso el simulador tiene dos perfiles y no tres: «upstream», que es lo
que hay hoy en los dos, y «propuesta», lo que pediríamos en un PR. Hubo un perfil «fork» para la
1.2.3, que no sellaba nada; se retiró ese día.

La lista vive en [`externos.json`](externos.json), con remoto, licencia y versión leída de cada uno.
Ninguno es submódulo ni dependencia: ñ no necesita bajar nada de ellos para construir, probar o jugar.
Una prueba falla si aparece una carpeta ajena que no esté declarada ahí.

## Red y privacidad, por diseño

- **La página base no habla con nadie.** Se juega entera sin una petición de red.
- **Solo dos piezas piden algo**, y solo al sitio que sirvió la página: las manos (su motor y su
  modelo, al encenderlas) y la voz local (`42` y `42/estado`, y solo en `localhost`). Hay una prueba
  que cuenta esos `fetch`.
- **Nada se baja en ejecución de un CDN.** Lo de terceros va dentro del repo.
- **Cámara y micrófono nacen apagados.** La imagen se mira y se tira; no sale de la página.
- **Los secretos no viajan.** La dirección de Ollama y el modelo viven en el entorno de quien arranca
  el servidor. `POST /42` solo acepta peticiones nacidas en una página de ese mismo servidor.
- **La página base pesa menos de 100 KB.** Lo pesado (15 MB de motor de manos) se pide solo si
  alguien lo enciende.

## Qué funciona dónde

No todo cabe en todas partes, y el diseño lo asume: cada destino lleva solo las entradas que le caben.

| | Doble clic | Web servida | Red P2P (p. ej. Oasis) |
|---|---|---|---|
| Teclado y ratón | sí | sí | sí |
| 42 de guion | sí | sí | sí |
| Agitar (sin modelo) | sí | sí | sí |
| Dedos (MediaPipe) | no: el motor hay que servirlo | sí | no va en su página |
| Voz | sí | sí | no va en su página |
| 42 con modelo local | no | sí, en `localhost` | no |

La voz está escrita y probada con frases ya reconocidas; con un micrófono de verdad, no. Las medidas
que hay detrás, anfitrión por anfitrión, están en [`medidas/LEEME.md`](medidas/LEEME.md).

## Cómo se extiende

| Quieres | Haces | Tocas el núcleo |
|---|---|---|
| Otro juego | Una carpeta en `packs/` con su `contenido.json` | No |
| Otra forma de manejarlo | Un fichero en `entradas/` que exporte `conectarNombre` y solo use intenciones; añadirlo a las `entradas` de un destino | No |
| Otra voz de 42 | Un fichero en `ia/` con `{ id, rotulo, preguntar }`; nombrarlo en las `voces` del destino y sumarlo en su anfitrión | No |
| Otro sitio propio | Un anfitrión en `anfitriones/` y su destino en `construir.mjs` | No |
| El producto de otro | Una carpeta en `anfitriones/` con `destino.mjs` y `probar.mjs` | No, ni `construir.mjs` |

Si algo de esta tabla te obliga a tocar el motor o las pantallas, el contrato se ha quedado corto: eso
es un cambio de diseño y va primero a [`PLAN.md`](PLAN.md).

## Carpetas

```
packs/<id>/          el juego, como datos
nucleo/              motor · intenciones · pantallas · dom · arranque · contenido (revisar) · plantilla.html
                     y por tipo: recorrido · escenario · charla · deslinde · mesa · acta · libro · tramos · vueltas
entradas/            teclado · movimiento · manos · voz · camara (lo común de las de cámara)
ia/                  guion · local · cuarentaydos
anfitriones/         suelto.mjs  ·  oasis/ (red P2P, ajena: se puede borrar)  ·  vestidor/ (exporta un pack de vueltas a un vestidor de skills)
externos.json        todo lo que no es nuestro, declarado
terceros/            mediapipe/ (ajeno, fijado) · traer-modelo.mjs
construir.mjs        packs + código → dist/
servir.mjs           dist/ como una web, en esta máquina; con un modelo, también /42
probar.mjs           las pruebas del kit y, detrás, las de cada anfitrión ajeno
pruebas/             arnes.mjs · navegador.py · MANUAL.md · listo.mjs
medidas/  notas/     qué deja hacer cada sitio · de dónde salió cada idea
dist/                lo construido: lo que la gente abre
docs/                el portal, lo que sirve GitHub Pages: portada, catálogo, jugar/ (copia de la página suelta),
                     los esquemas, licenciando/ (el plan del juego 3) y pensamiento/ (la guía de sesión y la vuelta 3 del juego 5)
```

## De dónde viene, para no perderse

Los documentos nombran dos repos hermanos que no hacen falta para nada: `m_sdk/oasis-sim`, el
simulador de Oasis del que nació ñ, y `o_sdk`, que es O_SDK en local. El primero aparece como
historia; el segundo, como externo. La forma de
las respuestas de 42 y los dos umbrales del guion se tomaron de cómo responde el 42 de Oasis; está
contado en [`anfitriones/oasis/LEEME.md`](anfitriones/oasis/LEEME.md).

## Decisiones abiertas

- **Entrar del todo en el ecosistema.** Está la capa mínima: licencia, `externos.json`, nombre de
  paquete, `.npmrc`, `CHANGELOG.md`. Falta lo que los hermanos tienen y aquí pediría instalar algo: el
  método como paquete (`@alephscript/skills-scriptorium`), el portal en `docs/` y el alta como
  submódulo en `scriptorium/codebase`. Es el paso 5 del plan.
- **Un 42 con Claude** (paso 4 del plan): un anfitrión más, el artefacto, que no tiene cámara.
- **`dist/oasis/`** sale junto a lo nuestro en `dist/`.
- **Las pantallas** del test son un solo módulo de 255 líneas pensado para este tipo de ronda. Un tipo
  de ronda nuevo (arrastrar, clasificar) pide abrirlas; la idea está en `PLAN.md`, «Aparcado»
  («Pinza y arrastrar a dos cajas»).

### Datos comprimidos en la página (packs grandes)

Un pack que ya no cabe en los 100 KB en claro se pone en `COMPRIMIDOS` (`construir.mjs`). Sus dos bloques de datos
(`#contenido` e `#intercambios`) llevan `{"z": "<base64 de DEFLATE crudo>"}` en vez del JSON, y su página lleva además
`nucleo/inflar.mjs`, un inflate mínimo (RFC 1951) y síncrono. `arrancar()` reconoce la forma `{z}` y llama a
`inflarDatos` solo si está en la página (con `typeof`, que no falla si no lo está). Ventaja: sigue siendo un fichero,
sin red y sin cambiar el contrato síncrono de `arrancar()`. Coste: el inflate (unos 1,5 KB) en esas páginas, y que el
JSON no se lee a ojo en el HTML. Hoy: «licencia», de 102 269 a 93 979 bytes con una carta más.

