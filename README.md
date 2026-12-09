# Ñ_SDK

**Web → <https://alephscriptorium-eng.github.io/ENYE_SDK/>** · [catálogo de juegos](https://alephscriptorium-eng.github.io/ENYE_SDK/catalogo.html)

**Ñ · el juego separado de su anfitrión** — packs como datos, y tres capas que se cambian sin tocar
el núcleo. Un mundo más del [scriptorium](https://github.com/alephscriptorium-eng/scriptorium),
hermano de los `x-sdk`. Se escribe **Ñ_SDK**. Solo dos sitios no admiten la ñ y llevan su
transliteración: el repo en GitHub (`ENYE_SDK`) y el nombre del paquete (`enye-sdk`).

Un juego de preguntas separado de su anfitrión. Un núcleo común (contenido como datos, motor, puntos)
y tres capas que se cambian sin tocarlo:

- **quién lo maneja**: teclado y ratón, agitar la mano ante la cámara, dedos, voz;
- **quién responde como 42**: un guion dentro de la página, o un modelo local;
- **dónde corre**: doble clic, una web cualquiera, o dentro de una red P2P (p. ej. Oasis).

Trae un juego de ejemplo, **«¿Compila?»**: 42 afirma algo y tú decides si se sostiene. Dos niveles,
uno sobre validar demostraciones con Lean y otro sobre el euro digital.

**Portal → [alephscriptorium-eng.github.io/ENYE_SDK](https://alephscriptorium-eng.github.io/ENYE_SDK/)**:
el juego para probarlo en el navegador y los esquemas de la puesta en marcha.

Hay cinco juegos (ver el [catálogo](https://alephscriptorium-eng.github.io/ENYE_SDK/catalogo.html)) y
cinco tipos de pack: «¿Compila?», de preguntas; **«Fabricando consenso»**, de *recorridos*: eliges un
perfil, conoces a un elenco de agentes con guion y fabricas con ellos un acuerdo que se entiende, se
firma y se publica; **«Licenciando el consenso»**, de *deslinde*: cada pieza de un repositorio es una
carta que se coloca entre privativo, terreno común, libre y niebla, y lo decidido queda en un acta; y
**«¿Compila? #LaLigaGate»**, de *tramos*: seis rondas de preguntas y, detrás, un recorrido con
elenco y pronóstico que acaba en un gran final; y **«Optimizando el pensamiento»**, de *vueltas*: tres nudos
con las preguntas de Elizabeth Duval que se contestan dos veces, primero con el titular y después de una
visita con el elenco por dentro de la herramienta de la que se habla, y una ficha que dice dónde te moviste
(guía de sesión en [`docs/pensamiento/sesion.md`](docs/pensamiento/sesion.md); para seguir en una consola,
[`docs/pensamiento/vuelta-3.md`](docs/pensamiento/vuelta-3.md)). Los dos del consenso son demostraciones de
Aleph Scriptorium para redes P2P y cuerpo legal. Pueden convivir con una **capa legal** (p. ej. TECOUS):
lo suyo está aparte, en `anfitriones/tecous/`.

Qué periféricos enchufar, qué servicios arrancar y qué voz darle a 42 para cada forma de jugar:
[puesta en marcha](https://alephscriptorium-eng.github.io/ENYE_SDK/puesta-en-marcha/esquemas.html).

Sin dependencias: ni `npm install`, ni empaquetador, ni CDN. Cómo está hecho y por qué:
[`ARQUITECTURA.md`](ARQUITECTURA.md).

## Jugar ya

Baja el repo y abre **`dist/compila.html`** con doble clic. Teclas 1 a 4 para responder, Enter para
seguir. No necesita red, servidor ni Node.

## Preparar

Hace falta [Node](https://nodejs.org) 18 o superior. Nada más.

```sh
git clone https://github.com/alephscriptorium-eng/ENYE_SDK.git ñ_sdk && cd ñ_sdk
npm test          # las pruebas: deben salir todas bien
npm start         # construye y sirve el juego en http://localhost:3000/compila.html
```

`npm` aquí solo lanza guiones; no instala nada. Sin `npm`, lo mismo es `node probar.mjs` y
`node construir.mjs && node servir.mjs`.

| Orden | Qué hace |
|---|---|
| `npm start` (o `npm run jugar`) | Construye y sirve en `localhost:3000` |
| `npm run construir` | `packs/` + código → `dist/` |
| `npm run servir` | Sirve `dist/` sin reconstruir |
| `npm test` | Las pruebas del kit y las de cada anfitrión ajeno |
| `npm run listo` | Dice qué falta para probar con cámara de verdad |
| `npm run modelo` | Baja el modelo de gestos que pide «Dedos» |
| `npm run red-p2p` | El simulador de la red P2P (hoy, el de Oasis), en `localhost:3100/games` |

## Configurar

Todo es opcional. Sin configurar nada, el juego funciona con teclado y ratón y 42 responde con su guion.

| Quieres | Haz | Dónde vale |
|---|---|---|
| **Agitar** la mano para responder | Pulsa «Agitar» en la barra y da permiso a la cámara | Doble clic y servido |
| Responder con los **dedos** | `npm run modelo` una vez; luego `npm start` y pulsa «Dedos» | Solo servido |
| Responder con la **voz** | Pulsa «Voz» y da permiso al micrófono | Doble clic y servido |
| Que 42 responda con un **modelo local** | Con [Ollama](https://ollama.com) en marcha: `OLLAMA_MODEL=qwen2.5:3b npm start`. Sale un botón más al cerrar cada nivel | Solo servido, en `localhost` |
| Otro **puerto** | `node servir.mjs --puerto 8080` o `PUERTO=8080` | |
| **Afinar** los gestos | Añade `?ajuste` a la dirección: el visor enseña sus números. Cualquiera se cambia ahí: `?ajuste&tMarca=800` | |

Variables de entorno, todas del servidor y ninguna obligatoria:

| Variable | Para | Por defecto |
|---|---|---|
| `PUERTO` | Puerto de `servir.mjs` | `3000` |
| `OLLAMA_MODEL` | Modelo de Ollama que hará de 42. Sin ella no hay modelo | sin definir |
| `OLLAMA_URL` | Dónde está Ollama | `http://127.0.0.1:11434` |
| `SIM_PUERTO`, `SIM_PERFIL`, `SIM_ESTADO` | Solo el simulador de la red P2P | `3100`, `propuesta`, `estado/` |

Cámara y micrófono nacen apagados y la imagen no sale de la página. Lo que redacta un modelo va
marcado como sin comprobar. El teclado sigue funcionando con todo lo demás encendido.

## Hacer tu propio juego

Un juego es una carpeta de datos, sin código:

1. Copia `packs/compila/` a `packs/<tuid>/` (minúsculas y cifras) y pon ese `id` en su `contenido.json`.
2. Escribe tus niveles y rondas: cada ronda, cuatro opciones y una sola correcta. En
   `intercambios.json`, lo que 42 sabrá responder.
3. `npm run construir`. Si algo no cuadra, dice qué. Sale `dist/<tuid>.html`.

Para añadir una forma de manejarlo, otra voz de 42 u otro sitio donde correr, la tabla «Cómo se
extiende» de [`ARQUITECTURA.md`](ARQUITECTURA.md).

## Por dónde entrar

| Si quieres | Lee |
|---|---|
| Entender el diseño | [`ARQUITECTURA.md`](ARQUITECTURA.md) |
| Saber qué está hecho, qué falta y qué no se ha comprobado | [`ESTADO.md`](ESTADO.md) |
| Ver el plan y sus decisiones | [`PLAN.md`](PLAN.md) |
| Trabajar aquí, seas persona o agente | [`AGENTS.md`](AGENTS.md) |
| Red P2P (p. ej. Oasis): el simulador, los perfiles y el camino a upstream | [`anfitriones/oasis/LEEME.md`](anfitriones/oasis/LEEME.md) |
| Probar con cámara, micrófono y modelo | [`pruebas/MANUAL.md`](pruebas/MANUAL.md) |
| Ver qué deja hacer cada sitio | [`medidas/LEEME.md`](medidas/LEEME.md) |

Hay además pruebas en un navegador de verdad (`python3 pruebas/navegador.py`) y una sonda
(`python3 medidas/medir.py --comprobar`). Piden Playwright y su Chromium
(`pip install playwright && playwright install chromium`).

## Lo que conviene saber antes de fiarse

Está contado entero en «Sin comprobar» de [`ESTADO.md`](ESTADO.md). Lo principal: los gestos y la voz
están probados con cámara y micrófono simulados, no con personas; el modelo local, contra un Ollama de
mentira; y dentro de una red P2P de verdad (un Oasis) no se ha probado nada.

## En el ecosistema, y lo de otros

Todo lo que ñ usa y no es suyo está declarado en [`externos.json`](externos.json). Ninguno es
obligatorio.

- **O_SDK** ([`alephscriptorium-eng/O_SDK`](https://github.com/alephscriptorium-eng/O_SDK)) es el
  mundo hermano que envuelve la red P2P: el vendor por el que ñ llega a ella. ñ lo lee, no lo incluye.
- **Red P2P: Oasis** (SolarNET.HuB, AGPL v3). Es el producto de terceros que O_SDK envuelve, sobre
  Scuttlebutt. Para ñ es un anfitrión más, del tipo «red P2P»: todo lo suyo está en
  `anfitriones/oasis/` y se puede borrar sin que lo demás se entere. Otra red P2P entraría igual,
  con su carpeta.
- **MediaPipe** (`terceros/mediapipe/`, Apache-2.0) es el motor de «Dedos», fijado y con sus sumas. El
  modelo de gestos no va en el repo: se baja con `npm run modelo`.
- **«Fun With Computer Vision»**, de [collidingScopes](https://github.com/collidingScopes)
  (`fun-with-cv-tutorials`, material para mecenas). El manejo con manos y voz se inspira en sus
  tutoriales: agitar en zonas de la pantalla, contar dedos, el puño, las órdenes de voz con números.
  Aquí no hay ficheros suyos: la técnica es suya y el código es propio. Su autor dio permiso para
  publicarlo con este crédito. Qué idea salió de qué tutorial: [`notas/fun-with-cv.md`](notas/fun-with-cv.md).

## Licencia

**AIPLv1**: GPL-3.0-or-later más la capa **Animus Iocandi**, la misma del resto del scriptorium.
El texto es [`LICENSE.md`](LICENSE.md), copia sin cambios del de `Z_SDK`. Lo de otros conserva su
licencia: está declarado en [`externos.json`](externos.json).
