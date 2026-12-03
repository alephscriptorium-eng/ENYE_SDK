# Notas · hechos comprobados el 2 de diciembre de 2026

Lo que se miró fuera antes de proponer, con su fuente. Todo esto caduca: antes de apoyarse en una
línea, volver a mirarla.

## MediaPipe en el navegador

Del registro npm (`npm view @mediapipe/tasks-vision`, `npm pack --dry-run`):

| Dato | Valor |
|---|---|
| Última versión | 1.2.3, publicada el 11 nov 2026 |
| Versión 1.0.0 | 28 jul 2026 |
| La que usan los tutoriales | 0.10.14, del 10 may 2024 |
| Licencia del paquete | Apache-2.0 |
| Paquete comprimido | 8,8 MB |
| Desempaquetado | 31,4 MB en 12 ficheros |
| Motor | `wasm/vision_wasm_internal.wasm`, 14,67 MB (hay una segunda variante, `…_module_internal.wasm`, del mismo tamaño) |
| Cargador del motor | 0,34 MB |
| Biblioteca | `vision_bundle.mjs`, 0,16 MB |

De la guía de Google del reconocedor de gestos:

- Reconoce siete gestos de serie: `Closed_Fist`, `Open_Palm`, `Pointing_Up`, `Thumb_Down`, `Thumb_Up`,
  `Victory` e `ILoveYou`. Devuelve `None` cuando ve una mano y no sabe qué hace.
- Con cada mano da 21 puntos, en coordenadas de imagen y de mundo, y si es izquierda o derecha.
- Admite añadir un clasificador propio de gestos.
- El modelo es `gesture_recognizer.task`. La guía cuenta con descargarlo y guardarlo en el proyecto.
- En web: `FilesetResolver.forVisionTasks(<ruta del motor>)`, luego
  `GestureRecognizer.createFromOptions(…)` con `runningMode: "VIDEO"`, y una llamada por fotograma.

El 3 de diciembre se bajó el paquete y se leyeron sus tipos (`vision.d.ts`): `GestureRecognizer.createFromOptions`,
`recognizeForVideo(video, marcaDeTiempo)` y un resultado con `landmarks`, `worldLandmarks`, `handedness` y
`gestures` (cada gesto con `categoryName` y `score`). El motor se nombra con dos rutas, la del cargador y
la del binario, y no hace falta nada más del paquete.

Sin medir: el tamaño de los modelos. Están en `storage.googleapis.com`, que la red de Claude no
alcanza (403 del proxy). Tampoco su licencia.

Fuentes:
[guía del reconocedor de gestos](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer) ·
[guía para web](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer/web_js)

## Voz en el navegador

- Dónde se reconoce la voz lo decide el navegador. Puede mandar el audio a un servicio externo, y
  entonces no funciona sin red, o resolverlo en el equipo.
- Existe un modo local: `processLocally = true`, apagado por defecto y marcado como experimental.
  `SpeechRecognition.available({ langs, processLocally })` dice si está disponible, si hay que
  descargarlo o si no lo hay; `SpeechRecognition.install(…)` descarga el paquete del idioma, una vez.
- Si se arranca en local sin el paquete, falla. El código exacto del error no quedó claro entre dos
  lecturas de la misma página (`language-not-supported` o `service-not-allowed`): comprobarlo al
  implementarlo.
- La política de permisos `on-device-speech-recognition` lo gobierna; por defecto, solo el propio origen.
- `recognition.phrases` permite dar peso a palabras concretas para que las entienda mejor.
- Chrome trae reconocimiento local desde la versión 139, según su lista de desarrolladores; cada
  paquete de idioma ronda los 60 MB. Edge figura con soporte desde la 139, aunque su documentación
  habla de activarlo en los canales de prueba. Firefox no lo tiene.
- MDN ya documenta una pista de calidad para el modo local (`quality`: `command`, `dictation`,
  `conversation`). Sin comprobar en qué navegadores está.

Sin comprobar: que el español esté disponible en local en el Mac de quien lo use.

Fuentes:
[MDN, usar la API de voz](https://developer.mozilla.org/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API) ·
[MDN, `processLocally`](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally) ·
[caniuse](https://caniuse.com/mdn-api_speechrecognition_processlocally) ·
[blink-dev, voz local](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM) ·
[lista de Chrome, voz local en la 139](https://groups.google.com/a/chromium.org/g/chrome-ai-dev-preview-discuss/c/Rlyc2uAsFCY) ·
[Edge](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/speech-recognition-api)

## Claude

- **Artefactos** (contrato de ejecución 0.2.100, leído en su guía, sin ejercitar):
  - `sample`: la página le pregunta a Claude. Sin memoria entre llamadas. La primera pide consentimiento.
  - `dictation`: voz a texto. Solo en un navegador Chromium o en la app de escritorio al día. No llega
    a quien abre el artefacto desde fuera de la organización.
  - `tts`: lee texto en voz alta con una voz de Claude, hasta 2 000 caracteres por llamada, con idioma
    indicable. Quien lo abre desde fuera no lo recibe.
  - `desktop`: el artefacto se instala como app de escritorio.
  - `db`: guarda datos entre visitas.
  - El marco de un artefacto rechaza cámara, micrófono, WebRTC, service workers y peticiones a otros
    servidores. Los scripts, o van dentro de la página o salen de unos pocos CDN permitidos.
  - Toda capacidad puede no estar (`null`): la página tiene que funcionar sin ella.
- **Claude Code sin interfaz**: `claude -p "…"` ejecuta una petición y devuelve el resultado. Un
  servidor local podría llamarlo para tener a Claude como 42 fuera de un artefacto (decisión 6 del plan).

Fuente: [Claude Code, modo sin interfaz](https://code.claude.com/docs/en/headless)

## GitHub

El nombre de un repo solo admite letras sin acento, cifras, punto, guion y guion bajo; lo demás lo
cambia por un guion. `ñ_sdk` quedaría como `-_sdk`. Sale de terceros, no de haber creado el repo.

Fuentes:
[respuesta en Stack Overflow, copia](https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/a/59082561) ·
[nota de 2013 con la respuesta de GitHub](https://shkspr.mobi/blog/2013/06/is-github-racist/)

## Oasis upstream 1.4.3 (commit 407d897)

- CSP de `/game-assets`: `script-src 'self' 'unsafe-inline'` sin `'wasm-unsafe-eval'`,
  `connect-src 'none'`, `form-action 'none'`, `media-src 'self' data: blob: mediastream:`.
- `Permissions-Policy: speaker=(self)` en todas las páginas. No toca cámara ni micrófono.
- `visualdj` ya pide micrófono.
- 548 KB entre todos los juegos; el mayor, 104 KB. Un motor de 14,7 MB no es de esa escala.

## El skill `site-web`

VitePress a GitHub Pages, con su protocolo (CNAME, flujo de publicación), piel declarada y
verificadores (`verificar-sitio`, `verificar-piel`, `verificar-contraste-piel`, `verificar-pesos-web`,
este último con 150 KB por imagen de límite). Pages sirve por https, que es lo que la cámara necesita
fuera de `localhost`.
