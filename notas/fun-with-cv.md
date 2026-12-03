# Notas · tutoriales «Fun With Computer Vision»

Notas propias, tomadas el 2 de diciembre de 2026 sobre la carpeta `fun-with-cv-tutorials-main`
(repo privado para mecenas, `collidingScopes/fun-with-cv-tutorials`). **Aquí no hay código suyo.**

**Permiso y crédito.** El 3 de diciembre de 2026 su autor dijo en su Discord que, con la debida
acreditación, se puede publicar. Lo cuenta quien mantiene este repo; aquí no hay copia del mensaje.
El crédito está en `README.md`, en la portada (`index.html`), en `externos.json` y en la cabecera de
`entradas/movimiento.mjs` y `entradas/manos.mjs`. Esta nota se queda dentro.

## Licencia

La raíz no trae fichero de licencia; su README agradece el apoyo y no concede redistribución. Solo
`hand-tracking-101/readme.md` declara MIT. Regla para ñ: se toma la técnica, se escribe código propio
y se da crédito. No se copian sus ficheros ni sus recursos a un repo público. Si algún día hace
falta reutilizar algo literal, se le pregunta al autor: el permiso de arriba se entiende para lo que hay hoy.

## Qué enseña cada uno

Leídos los 17 README. El código, repasado en busca de APIs, umbrales y licencias; no línea a línea.

| Tutorial | Con qué se maneja | Detección | Nos sirve para |
|---|---|---|---|
| `hand-tracking-101` | Pinza cambia el tamaño de una esfera; tocar con el índice cambia el color | Manos, API antigua | La base: pinza y suavizado |
| `shape-creator` | Crear y mover formas 3D con gestos | Manos, API antigua | |
| `3d-editor` | Pinza derecha coge y mueve; pinza sobre una rueda elige color; puño izquierdo y mover gira | Manos, API antigua | Puño como modo |
| `3d-graph` | La voz cambia de modo (arrastrar, girar, zoom); pinza arrastra; puño gira; separar las muñecas hace zoom | Manos + voz | Puño; voz que cambia de modo; gestor de voz que se reinicia solo |
| `3d-model-playground` | Lo mismo, con escalar y animar | Manos + voz | |
| `handcrafted-shader` | Puño y subir o bajar ajusta valores; pinza a dos manos escala; la voz cambia colores | Manos + voz | Puño |
| `arpeggiator` | Una mano: altura da el tono y pinza el volumen. La otra: cada dedo levantado enciende un tambor | Manos | **Dedos en alto** |
| `radial` | El giro de la mano y la pinza controlan sonido | Manos | Aparcado |
| `voxel` | Abrir la pinza da amplitud; subir la muñeca, frecuencia; voltear la mano cambia la paleta | Manos, API antigua | Aparcado |
| `whirlpool-camera` | Las manos deforman el vídeo de la cámara | Manos | |
| `oiia` | Tocar botones en pantalla con la punta de los dedos | Manos, API antigua | **Zonas en pantalla** y pausa entre toques |
| `seefood` | Pinza para cambiar un círculo; pinza y arrastrar imágenes a dos cajas | Manos | Aparcado: ronda de clasificar |
| `planet-explorer` | Pinza izquierda y subir o bajar hace zoom; pinza derecha arrastra y gira; el índice encima enseña datos | Manos, API antigua | Suavizado |
| `snacker-news` | Sin manos: decir «next», «open», un número o «back»; abrir la boca desplaza. Borde de color por estado y órdenes disponibles resaltadas. Espacio y clic de respaldo | Cara + voz | **Voz con números**, señales en pantalla, respaldo |
| `laser-kitten` | La mirada dirige un láser; ratón de respaldo | Cara, API antigua | Aparcado |
| `chinup` | El cuerpo: nariz, codos y muñecas | Pose | Aparcado |
| `the-floor-is-lava` | El cuerpo: cambiar de carril y saltar | Pose | Aparcado: modo quiosco |

## Patrones que se repiten

- **Suavizado exponencial** de los puntos antes de decidir nada. Alfa entre 0,15 y 0,85 según el
  tutorial; 0,4 es lo más común.
- **Pinza**: distancia entre la punta del pulgar y la del índice. Umbral de 0,045 a 0,05 en
  coordenadas normalizadas, o de 45 a 70 píxeles de pantalla.
- **Puño**: contar puntas de dedos cerca de la muñeca, medido contra la distancia de la muñeca al
  nudillo del corazón (`3d-graph`: 3 de 4 puntas a menos de 0,75 veces esa distancia).
- **Dedo levantado**: la punta por encima de la articulación de debajo (`arpeggiator`). Depende de
  que la mano esté derecha; en ñ se medirá contra la muñeca.
- **Boca abierta**: alto de la boca entre su ancho, por encima de 0,1 (`snacker-news`).
- **Pausa entre gestos** para no disparar dos veces: de 0,3 s (`oiia`) a 1 s (`the-floor-is-lava`).
- **Espejo**: la imagen se voltea en horizontal para que la mano vaya donde uno espera.
- **Voz**: reconocimiento continuo con resultados parciales, que se vuelve a arrancar cuando el
  navegador lo corta; órdenes buscadas dentro de la frase; números aceptados como palabra o cifra.
- **Respaldo**: siempre hay una tecla o un clic que hace lo mismo.

## Cómo cargan las cosas

Todo en ejecución y desde fuera. Ninguno funciona sin red.

- `@mediapipe/tasks-vision@0.10.14` por `esm.sh`, con el motor por `cdn.jsdelivr.net`, en 10 de los 17
  (uno de ellos, la 0.10.0).
- La API antigua, `@mediapipe/hands` sin versión fijada, en 6. `face_mesh` antigua en 1.
- Modelos desde `storage.googleapis.com/mediapipe-models/…` (`hand_landmarker.task`,
  `face_landmarker.task`, `pose_landmarker_lite.task`).
- Three.js 0.161.0 o r128, Tone.js 14.8.49, Cesium 1.110, también por CDN.

En ñ, al revés: una versión actual, fijada y dentro del repo.

## Lo que no vale tal cual

- La versión de MediaPipe tiene dos años y medio; la API antigua, más.
- Las órdenes de voz están en inglés.
- Casi todos son escenas 3D. ñ es texto: de ellos sale el manejo, no el aspecto.
