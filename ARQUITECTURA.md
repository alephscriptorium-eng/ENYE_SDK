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
| **Pack** | ¿A qué se juega? | «¿Compila?» (`packs/compila/`) |
| **Entradas** | ¿Quién lo maneja? | Teclado y ratón · agitar ante la cámara · dedos · voz |
| **Voces de 42** | ¿Quién responde? | Guion en la página · modelo local (Ollama) |
| **Anfitriones** | ¿Dónde corre? | Suelto (doble clic o web) · Red P2P (p. ej. Oasis) |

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
