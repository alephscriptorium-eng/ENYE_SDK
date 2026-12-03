# Medidas · qué deja hacer cada anfitrión

2 de diciembre de 2026. Evidencia = comando + salida.

## Qué se mide

Una página sonda ([`sonda.html`](sonda.html)) se mete como si fuera un juego y se abre en cinco
sitios: dentro del marco de Oasis con cada perfil del simulador (fork 1.2.3, upstream 1.4.3 y
propuesta; el perfil «fork» se retiró después, ver la nota de abajo), servida suelta en `127.0.0.1` y con doble clic (`file://`). En cada uno prueba a
compilar WebAssembly, cargar un fichero propio, importar un módulo, cargar un script de un CDN,
abrir cámara y micrófono, pintar el vídeo, leer sus píxeles y guardar en el navegador.

## Lo que no mide

La cámara y el micrófono son simulados y el permiso se concede solo (`--use-fake-device-for-media-stream`,
`--use-fake-ui-for-media-stream`). Dice lo que deja la plataforma, no lo que ve la persona cuando el
navegador le pide permiso. No mide GitHub Pages, ni un Oasis de verdad, ni otro navegador.

## Comando

Desde la raíz del repo, con el juego construido (`node construir.mjs`):

```
python3 medidas/medir.py                 # mide y lo enseña
python3 medidas/medir.py --comprobar     # mide y compara con resultado.json; falla si algo cambia
```

Requiere Node 18 o superior y Python 3 con Playwright y su Chromium
(`pip install playwright && playwright install chromium`). No modifica el repo: trabaja sobre una
copia temporal y usa los puertos 3201 a 3204.

La salida de abajo es la del 2 de diciembre, tomada sobre `m_sdk/oasis-sim` antes de traerlo aquí
(entonces el comando era `python3 medir.py --sim ../../m_sdk/oasis-sim`). El 3 de diciembre, ya sobre
el simulador de ñ y con la web servida por su ruta `/libre`. Desde la separación de Oasis, ese mismo
día, la web servida es `node servir.mjs` y las tres columnas de Oasis piden la carpeta
`anfitriones/oasis/`; con ese cambio `medir.py` no se ha vuelto a pasar (ver `ESTADO.md`):

```
$ python3 medidas/medir.py --comprobar
60 casillas coinciden con resultado.json, 0 cambian.
```

**El perfil «fork» ya no existe.** Se retiró el 3 de diciembre de 2026: describía una copia de O_SDK
con Oasis 1.2.3, y O_SDK lleva ya la 1.3.8, que se porta como upstream. Su fila sigue en la salida de
abajo porque es lo que se midió aquel día; `medir.py` ya no la mide y `resultado.json` ya no la
trae (quedan 48 casillas, y tres puertos en uso). Lo que esa fila dice de WebAssembly y de `fetch`
ya no vale para ningún Oasis del ecosistema.

## Salida

```
Chromium 158.0.8127.88 · 2026-12-02 · cámara y micrófono simulados

· wasm
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   NO: CompileError — WebAssembly.Module(): Compiling or instantiating WebAssembly module vi
    Oasis + propuesta (marco)      NO: CompileError — WebAssembly.Module(): Compiling or instantiating WebAssembly module vi
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           sí

· fetch propio
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   NO: TypeError — Failed to fetch
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           NO: TypeError — Failed to fetch

· import módulo
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   sí
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           NO: TypeError — Failed to fetch dynamically imported module: file:///tmp/sonda-pcmr3it

· script de CDN
    Oasis fork 1.2.3 (marco)       la CSP no lo bloquea
    Oasis upstream 1.4.3 (marco)   NO: lo bloquea la CSP
    Oasis + propuesta (marco)      NO: lo bloquea la CSP
    Web servida en 127.0.0.1       la CSP no lo bloquea
    Doble clic (file://)           la CSP no lo bloquea

· cámara
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   sí
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           sí

· vídeo en pantalla
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   sí
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           sí

· leer píxeles
    Oasis fork 1.2.3 (marco)       sí (los fotogramas cambian)
    Oasis upstream 1.4.3 (marco)   sí (los fotogramas cambian)
    Oasis + propuesta (marco)      sí (los fotogramas cambian)
    Web servida en 127.0.0.1       sí (los fotogramas cambian)
    Doble clic (file://)           sí (los fotogramas cambian)

· micrófono
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   sí
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           sí

· voz (API presente)
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   sí
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           sí

· guardar en el navegador
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   sí
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           sí

· contexto seguro
    Oasis fork 1.2.3 (marco)       sí
    Oasis upstream 1.4.3 (marco)   sí
    Oasis + propuesta (marco)      sí
    Web servida en 127.0.0.1       sí
    Doble clic (file://)           sí

· directivas violadas
    Oasis fork 1.2.3 (marco)       —
    Oasis upstream 1.4.3 (marco)   script-src, connect-src, script-src-elem
    Oasis + propuesta (marco)      script-src, script-src-elem
    Web servida en 127.0.0.1       —
    Doble clic (file://)           —
```

Los mismos datos, en [`resultado.json`](resultado.json).

## Lectura

| | Doble clic | Web servida | Oasis fork 1.2.3 | Oasis upstream 1.4.3 | Oasis + propuesta |
|---|---|---|---|---|---|
| Cámara, micrófono, leer píxeles | sí | sí | sí | sí | sí |
| WebAssembly | sí | sí | sí | no | no |
| Cargar ficheros propios (`fetch`) | no | sí | sí | no | sí |
| Módulos propios (`import`) | no | sí | sí | sí | sí |
| Script de un CDN | sin freno | sin freno | sin freno | cortado | cortado |
| Guardar en el navegador | sí | sí | sí | sí | sí |

- Un modelo como MediaPipe necesita WebAssembly y cargar ficheros propios: solo cabe en web servida
  (cabía también en el fork 1.2.3, que ya no es lo que lleva O_SDK).
- La cámara y la lectura de píxeles entran en todos: un control por movimiento sin modelo cabe en
  todos, también en Oasis upstream.
- Los parches propuestos a upstream (`form-action 'self'`, `connect-src 'self'`) no abren WebAssembly.

## Dos tropiezos que conviene recordar

- El simulador servía `.mjs` como `application/octet-stream` y el navegador no lo importa como
  módulo. La sonda usa `.js`. El simulador ya sirve `.mjs`, `.wasm` y `.task` con su tipo.
- En Playwright, `wait_for_function` con una expresión en texto usa `eval` dentro de la página, y la
  CSP de los juegos lo corta. Se sondea con `evaluate` y una función.

## Otras medidas del mismo día

Sobre el código de Oasis upstream 1.4.3 (commit 407d897):

- Todas las páginas llevan `Permissions-Policy: speaker=(self)` (`src/client/middleware.js`). No
  restringe cámara ni micrófono.
- Ya hay un juego que pide micrófono: `src/games/visualdj/index.html` llama a
  `getUserMedia({ audio: true, video: false })`.
- Los juegos de upstream pesan 548 KB entre todos; el mayor, `flipflop`, 104 KB.

Sobre lo que ya hay en `m_sdk/oasis-sim`:

- `node probar.mjs` → 28 pruebas bien, 0 mal.
- El juego construido pesa 42 445 bytes; `intercambios.json`, 4 661.
