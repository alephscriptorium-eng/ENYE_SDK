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
| **Pack** | ¿A qué se juega? | Tres tipos: test («¿Compila?», `packs/compila/`), recorridos («Fabricando consenso», `packs/consenso/`) y deslinde («Licenciando el consenso», `packs/licencia/`) |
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
      motor["motor<br>estado y puntos"]
      pantallas["pantallas"]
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

## Las tres dinámicas, una línea

Para quien mantenga el motor. ñ tiene tres maneras de jugar y son una progresión, no tres motores
sueltos: cada una añade una cosa a la anterior.

| Dinámica | Motor | Qué se hace | Qué añade |
|---|---|---|---|
| Test | `nucleo/motor.mjs` | Responder una ronda hasta acertar; fallar cuesta | El acierto, el fallo y el marcador |
| Recorrido | `nucleo/recorrido.mjs` | Avanzar por pasos y elegir camino; no se falla | Los pasos, el elenco y la elección sin acierto |
| Deslinde | `nucleo/deslinde.mjs` | Llevar cada carta a su zona y decidir lo que no tiene zona | La mesa, la carta de decisión y el acta |

Los tres hablan igual con las intenciones (`responder`, `marcar`, `soltar`, `sellar`, `seguir` y
`E.marcada`) y avisan igual (`suscribir`), así que entradas y voces no distinguen uno de otro.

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

### El acta vale para las tres

`nucleo/acta.mjs` no sabe a qué se juega. La clase de un asiento es una palabra abierta; solo cuatro
tienen regla (`apertura`, `cierre`, `reemplazo`, `lapida`). El deslinde usa `hecho`, `eleccion` y
`acuerdo`. El motor no escribe en el acta: avisa con `{ tipo: 'asiento', asiento }` y quien lo monta
le pone partida y fecha y lo da de alta.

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

Bytes el 4 de diciembre de 2026. «Pegado» es lo que llega a la página: sin las líneas de comentario.

| Módulo | En el repo | Pegado |
|---|---|---|
| `nucleo/motor.mjs` | 4 017 | 3 255 |
| `nucleo/recorrido.mjs` | 4 716 | 3 398 |
| `nucleo/deslinde.mjs` | 8 871 | 5 830 |
| `nucleo/acta.mjs` | 10 414 | 6 173 |

Una página suelta lleva 54 581 bytes que no dependen del juego (plantilla, guion, intenciones, entradas,
anfitrión y arranque). Una de deslinde sumaría el motor de recorridos, el deslinde y el acta: 15 401
bytes, 69 982 en total. Hasta el tope de 102 400 quedan **32 418 bytes para la pantalla, el pack y
sus intercambios**. Las dos pantallas que hay pesan unos 11 300 cada una; con una así, al pack le
quedarían unos 21 000, menos que lo que ocupa «Fabricando consenso» (32 581 con sus intercambios).
Cargar también `motor.mjs` quitaría otros 3 255.

Hay una prueba que vigila que el deslinde y el acta no pasen de 12,5 KB pegados entre los dos (hoy,
12 318 bytes: quedan 482; nació en 12 KB y la revisión del contrato añadió comprobaciones al acta). Y el acta no cabe hoy en la página suelta de «Fabricando consenso», que está
a 478 bytes del tope: darle acta a ese pack pide antes aligerarlo.

### Encadenar tramos: el otro caso que pide lo mismo

`sueltos/laligagate.html` es un test y un recorrido en una sola partida: seis rondas con el esquema
del pack de test y, detrás, un «elige tu aventura» de nodos con opciones, cada una con su pronóstico.
Hoy no puede ser un pack, porque hay un tipo por pack. Es lo mismo que necesita el deslinde (carta de
hecho ≈ ronda, niebla ≈ recorrido), y la respuesta es una sola. **Construido en la rama `tramos`
(`nucleo/tramos.mjs`, `nucleo/tramos-pantalla.mjs`, `revisarTramos`; ver `ESTADO.md`); el suelto aún no
está convertido.** Lo que sigue es la propuesta tal como se escribió; lo que se decidió al construirlo:
las pantallas no se abren (cada una recibe una fachada de su motor que no le avisa de la vista con la
que su tramo acaba), el recuento es el cierre del último nivel, el recorrido entra por su vista
`elenco`, el pronóstico se pinta dentro del texto de la opción y el gran final es la vista `final` del
motor de tramos.

- **Qué hay ya.** El deslinde es un motor que aloja a otro: crea un motor de recorridos, le pasa las
  cinco intenciones mientras dura una niebla, copia su `marcada`, reenvía sus avisos y traduce sus
  vistas. Son unas doce líneas, y están dentro de `deslinde.mjs`, no aparte.
- **Si sirve para «preguntas y luego recorrido», sin mesa.** La técnica sí; el fichero no:
  `deslinde.mjs` es la mesa. Y en ese pack `motor.mjs` se cargaría entero y con provecho, porque ahí
  sí valen su marcador, su racha y su orden de rondas.
- **Qué faltaría.** Una pieza que gobierne, p. ej. `nucleo/tramos.mjs`: un motor de fuera con las
  mismas cinco intenciones, que crea el motor de cada tramo, delega en el que toca, avisa de lo que
  este avise y pasa al siguiente cuando acaba. En los datos, `"tipo": "tramos"` y una lista
  `tramos: [{ tipo: "juego", niveles, puntos }, { tipo: "recorridos", recorridos }]`, con lo común
  (id, título, elenco, fuentes) arriba; la revisión pasaría cada tramo por la que ya existe, como
  hace `revisarDeslinde` con la niebla. El deslinde podría entonces dejar sus doce líneas y usar esa
  pieza para la niebla.
- **Lo que hay que resolver antes.** Cada motor acaba a su manera (`motor.mjs` se queda en `final`;
  `recorrido.mjs` vuelve a su portada) y los dos empiezan por una portada propia: la pieza tiene que
  saberlo. El segundo tramo necesita leer lo que dejó el primero (el suelto enseña los puntos en el
  gran final). Y las pantallas: `pantallas.mjs` y `escenario.mjs` se suscriben cada una a un motor y
  pintan la página entera; alojar las dos en una pide abrirlas, que es el cambio de diseño aparcado
  en `PLAN.md`. En peso cabría: 54 581 de base, los dos motores (6 653) y las dos pantallas (22 628)
  dejan unos 18 500 bytes para el pack y la pieza nueva.

**El pronóstico cabe como campo opcional de una opción de recorrido.** `revisarRecorridos` solo mira
`texto` y `va` de cada opción y deja pasar lo demás; el motor entrega la opción entera en
`opciones()` y en el aviso `eleccion`. Así viaja ya el `motivo` de la niebla. Añadir `pronostico` no
rompe nada de lo que hay. Habría que tocar: una línea en la revisión (si viene, un número de 0 a
100) y la pantalla que lo pinte, que es `escenario.mjs` y hoy está a 478 bytes del tope con
«Fabricando consenso». El pronóstico de cada final (`fin.pronostico`) cabe igual; la pantalla que
los compara todos en barras no existe.

**Qué habría que salvar para convertir ese suelto en pack** (sin hacerlo):

- Opciones de ronda: `t` → `texto`, `ok` → `correcta`, `r` → `porque`. La opción correcta no trae `r`
  y el pack pide un porqué en las cuatro: hay que escribir seis.
- `sello: ['no', 'No compila']` → `{ tono, texto }`. Los puntos ya coinciden (100, 50, 20, 0 y racha 20).
- `contexto` y `replica` no tienen campo en una ronda. `extra` es HTML, y en una ronda llama a una
  función que cambia la página (el portal tapiado): un pack son datos, sin marcado ni código.
- El nivel pide `nombre`, `caso` y `fuentes` con `https`; el suelto solo cita fuentes al final.
- Los nodos son funciones enlazadas con `ir: function`; en un pack son pasos con `id` y opciones con
  `va`. `cuando`, `escena` y `pregunta` pasan a `titulo` y `lineas`, y cada línea la dice alguien de
  un elenco que el suelto no tiene.
- `corto` (el nombre de la opción en «tu ruta») y `torcido` no tienen campo.
- Los cinco finales (`nombre`, `texto`, `porque`, `sello`, `p`) pasan a pasos con
  `fin: { titulo, texto, llevas }`: `llevas` es obligatorio y no existe allí; `porque`, `sello` y `p`
  no tienen sitio.
- Un recorrido pide además `perfil`, `necesidad`, `persona` y `sostiene` en cada fuente, y el pack,
  `lema`, `avisoGuion` y `portada`.
- Dos pantallas sin equivalente: el recuento entre los dos tramos y el gran final (barras, calendario
  y apuesta). «Probar otro camino» vuelve al primer nodo conservando los puntos.
- No trae intercambios para 42.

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
entradas/            teclado · movimiento · manos · voz · camara (lo común de las de cámara)
ia/                  guion · local · cuarentaydos
anfitriones/         suelto.mjs  ·  oasis/ (red P2P, ajena: se puede borrar)
externos.json        todo lo que no es nuestro, declarado
terceros/            mediapipe/ (ajeno, fijado) · traer-modelo.mjs
construir.mjs        packs + código → dist/
servir.mjs           dist/ como una web, en esta máquina; con un modelo, también /42
probar.mjs           las pruebas del kit y, detrás, las de cada anfitrión ajeno
pruebas/             arnes.mjs · navegador.py · MANUAL.md · listo.mjs
medidas/  notas/     qué deja hacer cada sitio · de dónde salió cada idea
dist/                lo construido: lo que la gente abre
docs/                el portal, lo que sirve GitHub Pages: portada, jugar/ (copia de la página suelta) y los esquemas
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
- **Las pantallas** son un solo módulo de 254 líneas pensado para este tipo de ronda. Un tipo de ronda
  nuevo (arrastrar, clasificar) pide abrirlas; está aparcado en `PLAN.md`.
