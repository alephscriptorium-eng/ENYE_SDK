# Guía de prueba con cámara de verdad

Lo que ninguna prueba automática puede decir: cómo responde con una mano, una cara, una voz y la luz
de una habitación. Media hora, en Chrome. Apunta en cada línea **sí**, **no** o lo que pasó.

## Antes de empezar

```sh
node pruebas/listo.mjs            # dice qué falta
node terceros/traer-modelo.mjs    # baja el modelo de gestos, una vez (lo pide «Dedos»)
node servir.mjs                   # deja el juego en http://localhost:3000
```

Abre **<http://localhost:3000/compila.html?ajuste>**. Con `?ajuste` el visor enseña sus números y
sale el botón «Copiar registro»: al acabar cada bloque, púlsalo y pega lo copiado junto a tus notas.

Enchufa la cámara antes de abrir la página. El navegador pedirá permiso la primera vez.

## A · Agitar (movimiento, sin modelo)

Pulsa «Agitar». En el visor te ves en espejo, con cuatro esquinas numeradas.

| # | Haz | Debe pasar | ¿Pasó? |
|---|---|---|---|
| A1 | Pulsa «Agitar» | Pide permiso; sale el visor; «Agita la mano en una esquina.» | |
| A2 | Quédate quieto 10 s | Nada. Ninguna esquina se enciende | |
| A3 | Muévete normal en la silla, sin levantar las manos | Nada, o alguna esquina parpadea sin llegar a marcar | |
| A4 | En la portada, agita la mano en una esquina 1 s | Pasa al nivel. Luego «Baja la mano un momento.» | |
| A5 | Sin bajar la mano, sigue agitando 3 s | No pasa nada más | |
| A6 | Baja la mano, vuelve a agitar | Empieza la ronda | |
| A7 | En la ronda, agita medio segundo en la esquina 2 | Se resalta la opción 2. No responde todavía | |
| A8 | Para | Al medio segundo se quita la marca | |
| A9 | Agita en la 3 y sigue 1,5 s | Marca la 3 y luego la sella: responde | |
| A10 | Cruza la mano deprisa de lado a lado | Nada | |
| A11 | Con la cámara encendida, pulsa una tecla del 1 al 4 | Responde igual que siempre | |
| A12 | Pulsa «Agitar» otra vez | Se cierra el visor y se apaga la luz de la cámara | |

Apunta también: a qué distancia estabas, cuánta luz había, y si alguna esquina salta sola (cuál).
En el visor, `zonas` son las cuatro esquinas de 0 a 1: en reposo deberían estar cerca de 0,00 y
agitando por encima de 0,08.

## B · Dedos (MediaPipe)

Pulsa «Dedos». Tarda unos segundos la primera vez: carga 15 MB de motor.

| # | Haz | Debe pasar | ¿Pasó? |
|---|---|---|---|
| B1 | Pulsa «Dedos» | «Agitar» se apaga solo. «Cargando el motor…» y luego «Enseña la mano a la cámara.» | |
| B2 | Enseña la mano abierta | Puntos naranjas sobre la mano. Arriba a la derecha, un 4 | |
| B3 | Enseña 1, 2, 3 y 4 dedos, de uno en uno | La cifra del visor acierta cada vez | |
| B4 | Lo mismo con la mano ladeada | Sigue acertando | |
| B5 | En una ronda, aguanta 2 dedos medio segundo | Se resalta la opción 2 | |
| B6 | Cambia a 3 dedos y aguanta | La marca pasa a la 3 | |
| B7 | Cierra el puño | Sella la 3. No pasa antes por la 2 ni la 1 | |
| B8 | Sigue con el puño cerrado 3 s | No pasa nada más. «Abre la mano un momento.» | |
| B9 | Con la ronda resuelta, pulgar arriba | Siguiente ronda | |
| B10 | Marca una opción y quita la mano del todo | Al medio segundo se suelta la marca | |
| B11 | Puño sin haber marcado nada | Nada | |

Apunta qué dice el visor en `dedos` y el nombre del gesto cuando algo falla: es justo lo que hace
falta para ajustarlo.

Si B1 se queda en «Falta el modelo de gestos», falta el segundo comando de arriba. Si dice otra cosa,
cópiala tal cual.

## C · Voz

Pulsa «Voz». Sale una franja al pie.

| # | Haz | Debe pasar | ¿Pasó? |
|---|---|---|---|
| C1 | Pulsa «Voz» | O escucha directamente («en este equipo»), o avisa de que el audio sale a un servicio externo y pide un sí | |
| C2 | Si pide el sí, pulsa «No» | Se cierra sin escuchar | |
| C3 | Enciéndela. En una ronda, di «dos» | «He oído «dos»: marcada la 2.» y se resalta | |
| C4 | Di «sello» | Responde con la 2 | |
| C5 | Di «la tres y sello» | Marca la 3 y responde | |
| C6 | Di «siguiente» con la ronda resuelta | Siguiente ronda | |
| C7 | Habla de otra cosa medio minuto | «no es una orden.» y el juego no se mueve | |
| C8 | Al cerrar un nivel, di «pregunta qué es Lean» | La pregunta aparece en la caja de 42 y responde | |
| C9 | Déjala encendida 2 minutos callado y di «uno» | Sigue escuchando | |

Apunta qué frase puso en «He oído» cuando no acertó: «sello» puede llegar como «cielo» o «ello».

## D · Cuando la cámara falla

| # | Haz | Debe pasar | ¿Pasó? |
|---|---|---|---|
| D1 | Con «Agitar» encendido, desenchufa la cámara | «La cámara se ha desconectado. El juego sigue con el teclado.» | |
| D2 | Sin cámara enchufada, pulsa «Agitar» | «No hay ninguna cámara conectada. El juego sigue con el teclado.» | |
| D3 | Quítale el permiso de cámara a la página y pulsa «Agitar» | «No hay permiso para usar la cámara…» | |
| D4 | Ábrela en otra aplicación (FaceTime) y pulsa «Agitar» | O funciona igual, o «La cámara no responde…» | |

D2 es el único que ya está probado de forma automática.

## E · Otros sitios

| # | Haz | Debe pasar | ¿Pasó? |
|---|---|---|---|
| E1 | Doble clic en `dist/compila.html` y «Agitar» | Funciona igual que servido | |
| E2 | Ahí mismo, «Dedos» | Explica que con doble clic no puede y cómo servirla | |
| E3 | Solo si tienes la carpeta de Oasis: `node anfitriones/oasis/simulador/servidor.mjs`, <http://localhost:3100/games>, entra al juego, perfil upstream | Solo hay «Agitar», y funciona | |
| E4 | Safari y Firefox, si tienes un rato: A1, A9, B1 y C1 | Lo que pase. No hay nada probado ahí | |

## Ajustar sin tocar el código

Cualquier número se cambia en la dirección, junto a `?ajuste`. Por ejemplo, si marca demasiado pronto:
`…/compila.html?ajuste&tMarca=800`. El registro guarda con qué números se jugó.

| Número | Vale | Qué hace | Súbelo si… |
|---|---|---|---|
| `activa` | 0.08 | Parte de una esquina que tiene que moverse (Agitar) | salta sola |
| `umbralPixel` | 24 | Cuánto tiene que cambiar un píxel para contar (Agitar) | salta con poca luz o con ruido |
| `dominio` | 2 | Cuánto tiene que ganar una esquina a las demás (Agitar) | marca con el cuerpo entero moviéndose |
| `hueco` | 250 | Milisegundos que aguanta una esquina sin movimiento (Agitar) | se corta a media agitación |
| `margen` | 1.15 | Cuánto más lejos que el nudillo tiene que estar la punta (Dedos) | cuenta dedos medio doblados |
| `confianza` | 0.5 | Cuánto hay que creerse el puño y el pulgar (Dedos) | sella o sigue sin querer |
| `tMarca` | 500 | Milisegundos para marcar (los dos) | marca sin querer |
| `tSello` | 1000 | Milisegundos más para sellar (Agitar) | sella sin querer |
| `tGesto` | 350 | Milisegundos de puño o pulgar (Dedos) | sella o sigue sin querer |
| `tSuelta` | 600 | Milisegundos sin mano para soltar (los dos) | se suelta demasiado pronto |
| `pausa` | 1200 | Milisegundos de descanso tras cada acción (los dos) | encadena acciones |

Bájalos en el caso contrario. Si un valor funciona mejor, dímelo y pasa a ser el de serie.

## Qué mandar de vuelta

1. Las tablas con lo que pasó.
2. Un registro copiado por bloque (A y B).
3. Lo que hayas cambiado en la dirección y cómo fue.
