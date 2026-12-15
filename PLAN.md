# Plan · Ñ_SDK

Escrito el 2 de diciembre de 2026, al cerrar la investigación. Este fichero cambia poco: lo que está
hecho y lo que toca ahora vive en [`ESTADO.md`](ESTADO.md).

> **Vocabulario.** El tipo de anfitrión se llama **red P2P**; **Oasis** es la que hay hoy (p. ej.), y
> llega por O_SDK. Donde este documento dice «Oasis» a secas, léase «la red P2P, hoy Oasis».

## En una frase

ñ es el juego separado de su anfitrión: un núcleo común y tres capas que se cambian sin tocarlo.

| Capa | Pregunta que responde | Piezas |
|---|---|---|
| Entradas | ¿Quién lo maneja? | Teclado y ratón · movimiento ante la cámara · manos · voz |
| 42 | ¿Quién responde? | Guion · Ollama · Claude |
| Anfitriones | ¿Dónde corre? | Doble clic · web (local o Pages) · Oasis · artefacto de Claude |

Oasis pasa a ser un anfitrión más. No se pierde: su simulador, sus perfiles y el camino de PR a
upstream vienen enteros. Desde el 3 de diciembre de 2026 todo eso vive en `anfitriones/oasis/` y el
kit no depende de ello (apartado 5).

## 1 · De dónde sale

Todo parte de `m_sdk/oasis-sim`: 1 529 líneas de código sin dependencias y 28 pruebas en verde el
2 de diciembre de 2026. Ya es HTML5 y JavaScript sin más; lo que cambia es que el juego deja de
necesitar el marco de Oasis.

| Hoy en `m_sdk/oasis-sim` | Pasa a | Qué cambia |
|---|---|---|
| `contenido/compila.json`, `contenido/intercambios.json` | `packs/compila/` | Nada |
| `construir.mjs` (`revisar`, `construir`) | `nucleo/` y `construir.mjs` | Genera una salida por anfitrión |
| `plantilla/compila.html` (472 líneas) | `nucleo/` (motor y pantallas), `entradas/teclado`, `anfitriones/oasis/anfitrion` | Se separa. Unas 17 líneas tocan Oasis |
| `lib/ia.mjs` (132 líneas) | `ia/guion` y `ia/cuarentaydos` | El buscador corre también dentro de la página |
| `lib/juegos.mjs`, `lib/perfiles.mjs`, `registro.json`, `PR-UPSTREAM.md`, `exportar-escuela.mjs` | `anfitriones/oasis/` | Nada |
| `lean/` | `packs/compila/lean/` | Nada. Es del pack, no de Oasis |
| `servidor.mjs` (311 líneas) | `anfitriones/oasis/simulador/` | Gana los tipos `.mjs`, `.wasm` y `.task`. Lo que tuvo de «web cualquiera» (`/libre`) es ahora `servir.mjs`, del kit |
| `probar.mjs` (28 pruebas) | `probar.mjs` (el kit) y `anfitriones/oasis/probar.mjs` (Oasis) | Crece y se parte |

El buscador de 42 (`normalizar`, `terminos`, `ordenar`) son funciones puras. Dentro de la página,
«Preguntar a 42» deja de necesitar servidor y funciona en todos los anfitriones, también en Oasis
upstream sin tocar su CSP. El parche 2 de `PR-UPSTREAM.md` (`connect-src 'self'` y `POST /games/ai`)
queda solo para quien quiera un modelo de verdad dentro de Oasis.

## 2 · El contrato

### Intenciones

Una entrada solo puede decirle al juego una de estas cosas. El juego no sabe si vino de una tecla,
una mano o la voz.

| Intención | Qué hace | Quién la emite |
|---|---|---|
| `elegir(n)` | Responde con la opción en la posición n (1 a 4). Si falla cuesta puntos, como hoy | Teclas 1–4, ratón |
| `marcar(n)` | Resalta la opción n sin responder. No cuesta nada | Movimiento, manos, voz |
| `sellar()` | Responde con la opción marcada | Puño; mantener la marca; «sello» |
| `soltar()` | Quita la marca | Palma abierta, mano fuera; «suelta» |
| `seguir()` | Pulsa la acción principal de la pantalla (Empezar, Siguiente ronda, Ver el resumen) | Enter, pulgar arriba, «siguiente» |
| `preguntar(texto)` | Manda el texto a 42 | Formulario, dictado |

Aparcada: `desplazar(dy)`.

**Los gestos y la voz nunca emiten `elegir`: marcan y luego sellan.** Fallar cuesta puntos (100, 50,
20, 0 según los intentos, y se pierde la racha), y un gesto mal leído no puede costarle la ronda a
nadie. El juego de hoy no tiene «atrás»: lo que hace falta es poder soltar la marca.

### 42

Una sola pregunta con la misma respuesta que da hoy `crear42().preguntar`:
`{ answer, source: 'trained' | 'closest' | 'model' | 'none', similarity, matched, warning? }`.

| Voz de 42 | Dónde vive | Estado |
|---|---|---|
| Guion | En la página: busca entre los intercambios aprobados del pack | El código existe; se mueve |
| Ollama | Servidor local (`OLLAMA_URL`, `OLLAMA_MODEL`): `servir.mjs` la monta en `/42` y la página la descubre (`ia/local.mjs`) | Existe; probado solo contra un servidor falso |
| Oasis | `POST /games/ai` del perfil «propuesta» | Existe en el simulador; no en Oasis |
| Claude | Capacidad `sample` de un artefacto | Nueva (paso 4) |

Cuando responde un modelo en vivo, la respuesta lleva `source: 'model'` y el aviso de que nadie la
ha comprobado. Es el propio lema del juego: 42 afirma, tú compruebas.

### Anfitrión

Cada anfitrión dice dónde se guardan los puntos y qué se puede encender.

| Anfitrión | Puntos | Notas |
|---|---|---|
| Suelto (doble clic, web) | En el navegador (`localStorage`) | Sin salón de la fama |
| Oasis | Formulario a `/games/submit-score`, como hoy | Con sus avisos de CSP |
| Artefacto | En pantalla; más adelante, su `db` | Sin cámara |

La página no se fía de lo que le digan: comprueba al arrancar qué le deja hacer el sitio (lo mismo que
mide la sonda) y solo ofrece los botones que pueden funcionar. Si las manos no caben, lo dice:
«Aquí no se puede: este sitio no deja usar WebAssembly».

### Tipo de pack «vueltas» (añadido el 9 de diciembre de 2026; rehecho el mismo día en la 0.6.0)

Este plan se escribió con un solo tipo de juego. Los tipos que vinieron después (recorridos, deslinde,
tramos) están contados en [`ARQUITECTURA.md`](ARQUITECTURA.md); el de «vueltas» se apunta aquí porque
fija un contrato. El dueño retiró el primer contrato (creencia, máquina, sincronía, mala lectura) y su pack,
«Moscas a cañonazos»; el de hoy es `packs/pensamiento/` («¿Optimizar el pensamiento?»).

| Parte | Contrato |
|---|---|
| Pack | `"tipo": "vueltas"`. Lo exige `revisarVueltas` (`nucleo/contenido.mjs`): `elenco`, `piezas` (citas tal cual, con autor y url https), `nudos` (cada uno con una o dos piezas, `titulo`, `llano`, `saber`, `dice` opcional, cuatro `posiciones` `{ titular, razon, pieza }` y de 2 a 3 textos en `viste`), `visita` (un recorrido `{ inicio, pasos }`, revisado con `revisarRecorridos`), `cierre` (`vale` con `pregunta`, `pieza` y de 2 a 4 opciones `{ texto, razon }`; `paraque` con `pregunta` y `pieza`) y `fuentes` (cada una con `nombre`, url https y `sostiene`). Opcionales: `rotulos`, `sugerencias` y `autoria` |
| Vistas | portada → vuelta 1 (una por nudo) → visita (sus pasos, sin portada ni elenco) → visto → vuelta 2 → ficha (con «¿vale la pena?») → «¿para qué?» → fin → portada |
| Intenciones | Las de siempre: `elegir`/`responder`, `marcar`, `soltar`, `sellar`, `seguir`; en la visita van al motor de recorridos que el de vueltas aloja. El texto del «¿para qué?» entra por `escribir(texto)` o por la intención `preguntar` en esa vista. Nunca más de cuatro cosas que elegir a la vez. Entradas y voces no distinguen este motor de los otros |
| Estado | `E.v1` y `E.v2` (la posición elegida en cada nudo), `E.n`, `E.camino` (los pasos de la visita), `E.vale` y `E.paraque` |
| Cuentas | Funciones puras en `nucleo/vueltas.mjs`: `movidas`, `autorDe` y `cerca` |
| Deja | Una ficha en pantalla y un acta (`acta.mjs` y `libro.mjs`) que se descarga como JSON: nueve asientos con tres nudos. Sin puntos: en la red P2P no se pinta formulario de puntuación |
| Peso | Motor, pantalla y estilos pegados caben en 14 500 bytes; la página suelta sin pack, bajo 79 000; la página, bajo 102 400 en los tres destinos. Lo vigilan las pruebas |

## 3 · Qué funciona dónde

Medido el 2 de diciembre de 2026 con Chromium 158, cámara y micrófono simulados. La columna «Oasis
fork 1.2.3» es historia: O_SDK lleva ya Oasis 1.3.8 y se porta como la columna de upstream (mirado
el 3 de diciembre); el perfil «fork» del simulador se retiró ese día. Comando y salida
entera en [`medidas/`](medidas/LEEME.md). La columna del artefacto no está medida: sale de su guía.

| | Doble clic | Web servida | Oasis fork 1.2.3 | Oasis upstream 1.4.3 | Oasis + propuesta | Artefacto |
|---|---|---|---|---|---|---|
| Cámara, micrófono, leer píxeles | sí | sí | sí | sí | sí | no |
| WebAssembly | sí | sí | sí | no | no | sin medir |
| Cargar ficheros propios (`fetch`) | no | sí | sí | no | sí | sin medir |
| Módulos propios (`import`) | no | sí | sí | sí | sí | sin medir |
| Script de un CDN | sin freno | sin freno | sin freno | cortado | cortado | solo los permitidos |
| Guardar en el navegador | sí | sí | sí | sí | sí | con reservas |

Lo que se deduce:

| Qué | Dónde funciona | Por qué no en el resto |
|---|---|---|
| Teclado y ratón | En todos | |
| 42 de guion en la página | En todos | |
| Movimiento sin modelo | En todos menos el artefacto | El artefacto no deja usar la cámara |
| Manos con MediaPipe | Web servida (y el Oasis fork 1.2.3, que ya no existe) | Con doble clic no se cargan el motor ni el modelo. Oasis upstream corta WebAssembly, también con los parches propuestos. El artefacto no tiene cámara |
| Voz del navegador | La API está en los cinco medidos; sin ejercitar | En el artefacto se usa su propio dictado |
| 42 con Ollama | Con un servidor al lado | |
| 42 con Claude | Artefacto | Fuera hace falta un puente local (decisión 6) |

Dos hechos que pesan:

- **La cámara entra en Oasis upstream.** Su CSP de juegos admite `mediastream:` y upstream ya trae un
  juego que pide micrófono (`visualdj`). Lo que no entra es un modelo.
- **Cámara y Claude no coinciden en ningún sitio** sin un puente local. El artefacto tiene a Claude y
  no tiene cámara; la web tiene cámara y no tiene a Claude.

GitHub Pages no está medido. Debería comportarse como «web servida».

## 4 · Trucos elegidos

Los tutoriales de `fun-with-cv` inspiran; el código es propio (ver [`notas/fun-with-cv.md`](notas/fun-with-cv.md)).

| Truco | Inspirado en | Intención | Paso |
|---|---|---|---|
| Agitar la mano en una esquina, sin modelo | `oiia`: tocar botones en pantalla | `marcar`, `sellar` si sigue, `seguir` si no hay nada que marcar | 2 |
| Dedos en alto, sin contar el pulgar | `arpeggiator`: cada dedo levantado enciende un tambor | `marcar(n)` | 3 |
| Puño | `3d-graph`, `handcrafted-shader`, `arpeggiator` | `sellar()` | 3 |
| Quitar la mano | | `soltar()` | 3 |
| Pulgar arriba | Clasificador de MediaPipe | `seguir()` | 3 |
| «Uno… cuatro», «sello», «siguiente», «pregunta…» | `snacker-news`: números, «next», «open», «back» | `marcar`, `sellar`, `seguir`, `preguntar` | 3 |
| Borde de color por estado, órdenes válidas resaltadas | `snacker-news` | Ninguna: es para que se entienda | 2 y 3 |
| Suavizado y pausa entre gestos | Casi todos | Ninguna | 2 y 3 |

### Cómo, en propio

**Movimiento sin modelo.** Hecho en el paso 2 (`entradas/movimiento.mjs`). Vídeo en espejo a un lienzo
pequeño (64 × 48). Diferencia con el fotograma anterior, píxel a píxel. Fracción de píxeles que
cambian en cada una de cuatro zonas, las esquinas de la imagen, una por opción; el centro no cuenta
porque ahí está la cara. Suavizado exponencial. Medio segundo agitando en una esquina, `marcar(n)`;
un segundo más, `sellar()`; si se para, `soltar()`. Con la ronda resuelta o fuera de una ronda, agitar
en cualquier esquina es `seguir()`. Tras cada acción hay una pausa y hay que bajar la mano: una mano
que no para no encadena respuestas. Detecta movimiento, no presencia: una mano quieta no hace nada.
No hay calibrado, solo un segundo de espera al encender. No usa librería, red ni WebAssembly: por eso
entra en Oasis upstream y en el doble clic.

**Manos.** Escrito en el paso 3 (`entradas/manos.mjs`). Un solo modelo, el reconocedor de gestos de
MediaPipe: da 21 puntos por mano y siete gestos ya clasificados. Dedo estirado si su punta queda más lejos de la muñeca que su nudillo medio,
con margen; así no depende de que la mano esté derecha. Se cuentan índice, corazón, anular y meñique:
cuatro dedos, cuatro opciones. La cuenta tiene que estar medio segundo estable para marcar, porque al
cerrar el puño pasa por 3, 2 y 1.

**Voz.** Escrito en el paso 3 (`entradas/voz.mjs`). API de voz del navegador en `es-ES`, con las pocas palabras de orden reforzadas. Se pide el
modo local si el navegador lo tiene; si no, se avisa en pantalla de que el audio sale del equipo y no
se enciende sin un sí. «Pregunta» más lo que siga va a 42 tal cual.

**Para que se entienda.** Miniatura de la cámara con el borde de un color por estado (sin mano, mano
vista, marcando, sellado, escuchando). En cada pantalla, la lista de órdenes que valen ahí. Un aro
que se llena mientras se aguanta la marca.

### Números de partida

Vistos en los tutoriales; son punto de salida, no verdad.

| Parámetro | Rango visto | Arranco con |
|---|---|---|
| Suavizado exponencial (alfa) | 0,15 a 0,85 | 0,4 |
| Pinza, en coordenadas normalizadas | 0,045 a 0,05 | No se usa en la primera versión |
| Puño: puntas cerca de la muñeca | 3 de 4 puntas a menos de 0,75 veces la distancia muñeca–nudillo del corazón | El gesto `Closed_Fist` del clasificador |
| Boca abierta, alto entre ancho | más de 0,1 | Aparcado |
| Pausa entre gestos | 0,3 a 1 s | 0,5 s para marcar, 1 s tras sellar |

### Siempre

- Teclado y ratón siguen vivos con todo lo demás encendido.
- Cámara y micrófono apagados hasta que alguien pulse su botón. Al apagar se sueltan las pistas.
- La imagen no sale del navegador. Se demuestra con una CSP propia que prohíbe toda conexión fuera
  del origen, y se dice en pantalla. Es justo el tema del nivel 2.

## 5 · Carpetas

Así quedó con el paso 3 escrito. Lo de los pasos siguientes está marcado.

```
ñ_sdk/
  AGENTS.md  README.md  PLAN.md  ESTADO.md  ARQUITECTURA.md (cómo está hecho)  package.json (solo guiones)
  ── lo nuestro
  packs/compila/     contenido.json · intercambios.json · thumbnail.svg · lean/ (los ejemplos del nivel 1)
  nucleo/            contenido (revisar) · motor (estado y puntos, sin DOM) · intenciones (el contrato)
                     pantallas · dom · arranque · plantilla.html
  entradas/          teclado · movimiento · manos · voz · camara (lo que comparten las de cámara)
  ia/                guion (también dentro de la página) · cuarentaydos (el 42 de servidor, con Ollama)
                     local (en la página: pregunta al 42 del servidor que la sirvió)
                                                claude (paso 4)
  anfitriones/       suelto.mjs                                   artefacto (paso 4)
  construir.mjs      pack + código → dist/. Conoce el destino suelto y descubre los ajenos
  servir.mjs         dist/ como una web cualquiera, en esta máquina; con OLLAMA_MODEL, también /42
  probar.mjs         pruebas sin dependencias: las del kit y, detrás, las que traiga cada ajeno
  pruebas/           arnes.mjs · navegador.py (el juego en un navegador) · MANUAL.md y listo.mjs
  medidas/  notas/
  ── lo de otros
  anfitriones/oasis/ todo lo de Oasis: destino.mjs (la puerta) · anfitrion.mjs + anfitrion.html
                     simulador/ · perfiles · juegos · registro.json · probar.mjs
                     PR-UPSTREAM.md · exportar-escuela · salida/
  terceros/          mediapipe/ (el motor, fijado, con sus sumas) · traer-modelo.mjs
  ── lo que sale
  dist/              compila.html (suelto) · oasis/src/games/compila/ (lo que iría a Oasis)
```

**La frontera.** Un anfitrión ajeno es el producto de otro: hoy Oasis; mañana, quizá, el artefacto.
Vive entero en su carpeta de `anfitriones/` y se engancha por dos ficheros que el kit busca sin saber
su nombre: `destino.mjs` (qué página hay que sacarle) y `probar.mjs` (sus pruebas). La carpeta puede
importar del kit; el kit no importa de ella ni la nombra en su código, y los packs tampoco. Si un
anfitrión necesita que el contenido diga algo suyo, lo pone su `destino.mjs` (`contenido`): así la
portada de Oasis dice «42 es la IA de Oasis» y la suelta no. Borrar la carpeta deja el kit entero:
`probar.mjs` lo comprueba sobre una copia.

Cómo se arma una página: `construir.mjs` pega los módulos comunes y un solo anfitrión dentro de un
único `<script>`, mete el contenido y los intercambios como datos y lo deja todo en un HTML. Los
mismos módulos se importan tal cual en las pruebas. La página deja una puerta, `window.juego`, para
una entrada que se cargue después: solo debe usar `juego.intenciones`.

Cada anfitrión dice qué voces tiene 42. La primera responde al formulario; las demás son botones.
Suelto: el guion. Oasis: el guion y el 42 del nodo.
Servido por `servir.mjs` con `OLLAMA_MODEL`, el suelto suma «el modelo de este equipo».

Cómo llega esa voz: `servir.mjs` ofrece `GET /42/estado` y, si hay modelo, `POST /42`
(`{ pack, input }`), que responde `ia/cuarentaydos.mjs` con los intercambios del pack. La página,
solo si viene de `localhost`, pregunta el estado al arrancar y añade el botón. Con doble clic o en
un alojamiento estático no pide nada. Es la única pieza, con las manos, que hace peticiones, y solo
al sitio que la sirvió. `POST /42` exige un `Origin` igual al del servidor y cuerpo JSON.

## 6 · Pasos

Cada paso se cierra con sus pruebas en verde y `ESTADO.md` al día. Evidencia = comando + salida.

### Paso 0 · Plan a salvo

Hecho el 2 de diciembre de 2026: estos documentos, la sonda y su resultado.

### Paso 1 · ñ suelto

Hecho el 3 de diciembre de 2026. Evidencia en `ESTADO.md`.

Sacar el núcleo. Un HTML que se abre con doble clic. 42 dentro de la página.

Orden, con las pruebas en verde después de cada movimiento:

1. Copiar `m_sdk/oasis-sim` aquí sin cambiar nada y ver pasar sus 28 pruebas en el sitio nuevo.
2. Llevar lo de Oasis a `anfitriones/oasis/` y el servidor a `simulador/`.
3. Sacar el motor de la plantilla: estado y puntos sin DOM, con pruebas propias.
4. Poner el contrato de intenciones entre el teclado y el motor.
5. Meter el guion de 42 en la página.
6. Anfitrión suelto: puntos en el navegador; `construir.mjs` saca `dist/compila.html` y la salida de Oasis.
7. La sonda entra como prueba; el simulador aprende `.mjs`, `.wasm` y `.task`.

Hecho cuando:

- `node probar.mjs` pasa las 28 pruebas de hoy y las nuevas: motor (100, 50, 20, 0 y +20 por racha),
  contrato de intenciones, y guion en la página con las mismas respuestas que da el servidor.
- El HTML de doble clic se juega entero con teclado sin una sola petición de red.
- «Preguntar a 42» responde con doble clic y dentro del perfil upstream, sin violar su CSP.
- La salida de Oasis se comporta igual que hoy.
- `dist/compila.html` pesa menos de 100 KB (hoy el juego son 42 KB y los intercambios 5 KB).

### Paso 2 · Movimiento sin modelo

Hecho el 3 de diciembre de 2026. Evidencia en `ESTADO.md`.

Hecho cuando:

- Con un vídeo sintético (una mancha moviéndose en la zona 3) sale `marcar(3)` y luego `sellar()`.
  Con vídeo quieto no sale nada. Con una mancha que cruza zonas deprisa, tampoco.
- Funciona dentro del perfil upstream y con doble clic.
- La cámara nace apagada, y al apagarla se sueltan las pistas.
- El teclado responde con la cámara encendida.

El vídeo se le da a Chromium con `--use-file-for-fake-video-capture`. Queda para comprobar a mano la
mano de verdad, con la luz de verdad.

### Paso 3 · Manos y voz

Escrito el 3 de diciembre de 2026 y probado sin cámara ni modelo. No se da por hecho hasta pasar
`pruebas/MANUAL.md` con una cámara de verdad. Dos cambios sobre lo que sigue: la palma abierta no
suelta (chocaba con «cuatro dedos») y la CSP propia queda para después de esa prueba. El clip ya no
hace falta: lo sustituye el registro del modo de ajuste.

Hace falta, y lo tiene que traer quien manda: `gesture_recognizer.task` (el almacén de modelos de
Google no se alcanza desde la red de Claude) y un clip de unos 5 segundos de una mano. El paquete
`@mediapipe/tasks-vision@1.2.3` sí se alcanza por npm, con permiso para bajarlo.

Hecho cuando:

- Con el clip: n dedos dan `marcar(n)`, el puño `sellar()` y el pulgar arriba `seguir()`.
- Con la cámara encendida no sale ninguna petición del origen. Medido.
- El motor (14,7 MB) solo se pide al encender las manos. La página base sigue por debajo de 100 KB.
- Donde no hay WebAssembly o no se pueden cargar ficheros, el botón de manos explica por qué no está.
- Voz: el intérprete de órdenes (texto a intención) tiene pruebas sin micrófono. Lo demás se
  comprueba a mano en el Mac, incluido si el español está disponible en local.
- Lo de terceros está en `terceros/`, fijado, con su licencia y la suma de cada fichero.

El clip es un dato personal: fuera del repo salvo que se diga otra cosa.

### Paso 4 · Artefacto con Claude detrás

Hecho cuando:

- «Preguntar a 42» lo responde Claude (capacidad `sample`), con el contexto del nivel y marcado como
  modelo en vivo. Si la capacidad no está, cae al guion.
- Lee en voz alta lo que afirma 42 (`tts`) y admite dictar la pregunta (`dictation`), cuando existen.
- No hay cámara y el botón lo explica.
- Está publicado como artefacto privado.

Lo que devuelve Claude es texto, nunca marcado: se pinta con `textContent`.

### Paso 5 · Repo y publicación

Hecho en parte el 3 de diciembre de 2026, por otro camino que el previsto: el repo es público
(`ENYE_SDK`) y Pages sirve el repo tal cual, sin compilar, con una portada `index.html` y la piel
fanzine. Queda lo que se dice abajo del skill `site-web` y sus verificadores, y medir la sonda en Pages.

Hecho cuando:

- El repo existe con nombre sin ñ y la forma de sus hermanos (método e instancia separados).
- GitHub Pages sirve el juego por https con el skill `site-web`, con sus verificadores en verde.
- La sonda, abierta en Pages, da cámara sí y WebAssembly sí.

Si cuaja, el método se vuelve skill: de un pack a una app.

### Paso 6 · El tipo «mesa» (en el backlog, sin empezar)

Una vista de cartas para una mesa de mezclas externa: la caja de mandos de Instrumentum, que corre en el
equipo de quien juega y escucha en 127.0.0.1. Cada canal de la caja es una carta; el tapete pinta el eje
de su variable de dos polos en tres zonas (y una niebla para los canales sin abrir). Soltar una carta en
una zona mueve el fader de ese canal; arrastrarla por el eje, de forma continua. El juego no guarda
estado propio: lee el de la caja y le manda órdenes.

Lo que trae de ñ: las intenciones de siempre, así que entran teclado, ratón, gestos y voz sin tocar
`entradas/`. Gesto y voz marcan y solo soltar cierra; bajar el polo «seguro» con gesto o voz pide soltar
aparte. Y la voz de 42: al soltar, cada carta contesta con una línea de su papel en esa zona, desde un
guion fijo del pack.

Hecho cuando:

- `nucleo/mesa.mjs` y `nucleo/mesa-pantalla.mjs`, con un pack de ejemplo y su página suelta por debajo
  de 100 KB.
- `node probar.mjs` lo prueba contra una caja de mentira (estado y salida como fichero de ejemplo):
  soltar en cada zona manda la orden esperada; soltar en la misma zona no manda nada; una carta en la
  niebla no se mueve; un gesto solo, sin soltar, no cierra.
- Probado una vez contra la caja de verdad, en local.

Depende de lo que fije Instrumentum: la forma del estado y de su salida, y las órdenes para mover,
abrir, enlazar y silenciar un canal. Sin eso no se empieza.

## 7 · Agentes

- **Paso 1: una sola cabeza.** Ahí se fija el contrato. Repartirlo daría tres contratos. Así se hizo,
  y el paso 2 también, sin git.
- **Pasos 2, 3 y 4: se pueden repartir.** Con el contrato fijado y probado, cada uno es «un fichero y
  sus pruebas». Cada uno en su rama; lo integra y lo revisa quien no lo escribió.
- **Sin git no se reparte.** Varios escribiendo a la vez en una carpeta sin versiones es como se
  pierden las cosas.
- Quien llegue, sea Claude en otra sesión, Claude Code en el Mac o el enjambre, entra por
  [`AGENTS.md`](AGENTS.md) y [`ESTADO.md`](ESTADO.md).

## 8 · Decisiones

| # | Decisión | Si nadie dice otra cosa | Frena |
|---|---|---|---|
| 1 | Nombre. Decidido el 3 de diciembre de 2026: el mundo es Ñ, el repo Ñ_SDK y la carpeta `ñ_sdk`. GitHub no admite la ñ: allí es `ENYE_SDK`; el paquete, `enye-sdk`. En todo lo demás, la ñ | Hecho | Nada |
| 2 | Una sola copia viva | `ñ_sdk` desde el paso 1. `m_sdk/oasis-sim` queda congelado con una nota | Paso 1 |
| 3 | Modelo de gestos y clip de una mano | Los trae quien mantiene el repo | Paso 3 |
| 4 | Agentes | Ninguno hasta cerrar el paso 1 | Nada |
| 5 | Licencia. Decidida el 3 de diciembre de 2026: la del scriptorium, GPL-3.0-or-later más Animus Iocandi (`LICENSE.md`, copia sin cambios del de `Z_SDK`). Casa con la AGPL-3.0 de Oasis | Hecho | Nada |
| 6 | Puente local para tener cámara y Claude a la vez (Claude Code sin interfaz, o una clave de API en el servidor) | No se hace | Nada |

## 9 · Aparcado

- **Boca abierta para desplazar** (`snacker-news`). Pide un segundo modelo, el de cara.
- **Pinza y arrastrar a dos cajas** (`seefood`). Pide un tipo de ronda nuevo: clasificar afirmaciones
  en «probado» y «sin probar». Encaja con el nivel de Lean.
- **Cuerpo entero** (`the-floor-is-lava`, `chinup`). Elegir moviéndose de carril. Modo quiosco.
- **Giro de la mano, dos manos, mirada.** Vistos en `radial`, `3d-graph` y `laser-kitten`. Sin uso aquí todavía.
