# Plan · los datos del pack, comprimidos dentro de la página (para que quepa la carta 14 y lo que venga)

Por qué no «el mazo en dos»: la página suelta es un solo fichero que funciona sin red y también abierta como fichero
(file://); desde ahí el navegador no deja pedir un fichero hermano. Un mazo aparte rompería la página suelta y a los
anfitriones que la llevan entera.

La idea: `construir.mjs` mete contenido.json e intercambios.json comprimidos (deflate-raw) y en base64, en vez de en
claro. La página los descomprime al arrancar con `DecompressionStream`, que traen los navegadores (Chrome 80, Firefox
113, Safari 16.4) y Node 18 (las pruebas). No se baja nada en ejecución: sigue siendo un fichero.

Medido (licencia): contenido 18 699 → 8 076 bytes; intercambios 3 118 → 1 764. Unos 12 KB de margen en la página que
hoy va a 131 bytes del tope.

Lo que cambia y hay que cuidar:
- El arranque pasa a ser asíncrono: las pantallas esperan a tener el contenido. El DOM de mentira de las pruebas tiene
  que ofrecer DecompressionStream (Node lo trae).
- Las pruebas que buscan textos del pack dentro de la página (p. ej. que no nombre a un anfitrión ajeno) tienen que
  descomprimir antes de mirar.
- Un navegador sin DecompressionStream: la página dice que no puede abrir el juego, en llano, sin romperse.
- Los anfitriones (oasis, tecous) montan la misma página: sus pruebas tienen que seguir en verde.
- Primero en un solo tipo (deslinde, el de «licencia») detrás de una opción de construir; después, en todos.

Orden: 1) construir con la opción y las pruebas del tipo deslinde · 2) la carta 14 entra en el pack · 3) el resto de
tipos · 4) publicar, con permiso expreso. Todo en local hasta el 4.

## Lo que ha corregido el suelo (misma noche, al mirar el arranque)

`nucleo/arranque.mjs` es síncrono: `arrancar()` lee el contenido con JSON.parse, monta el motor y deja `window.juego` listo
en el acto, y muchas pruebas lo usan así, justo tras abrir la página. `DecompressionStream` es asíncrono: usarlo obliga
a hacer asíncrono el arranque y a tocar todas esas pruebas. No es medio día.

Dos caminos, que pueden convivir:
- **Descompresor síncrono dentro de la página**: un inflate pequeño (unos 2 KB) que descomprime al arrancar, sin tocar el
  contrato de `arrancar()`. Ahorro neto de unos 10 KB en «licencia». Código nuevo, o de terceros fijado en `terceros/`
  con su licencia (p. ej. un tiny-inflate MIT): lo segundo pide declararlo en externos.json.
- **Arranque asíncrono con DecompressionStream**: sin código añadido, pero cambia el contrato y las pruebas.

Propuesta: el primero, solo para el pack que no cabe («licencia»), detrás de una opción de construir; los demás packs,
en claro, como hoy. Estimación: un día, con pruebas.
