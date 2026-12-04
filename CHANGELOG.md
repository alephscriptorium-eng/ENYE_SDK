# Changelog — Ñ_SDK

## Sin publicar

- «Licenciando el consenso», rebanada jugable: pack `licencia` con tres cartas de las once (una de
  hecho, una en la niebla y una de decisión), la pantalla del deslinde (`nucleo/mesa.mjs`), el acta en
  la página con su botón de descarga (`nucleo/libro.mjs`) y 42 con la voz de guion. En el catálogo y en
  la portada. Lo que la pantalla de recorridos y la de la mesa comparten pasa a `nucleo/charla.mjs`.
- `construir.mjs` quita al empaquetar la sangría, las líneas en blanco y los comentarios de cola: las
  páginas de «¿Compila?» y «Fabricando consenso» pesan unos 4 KB menos y pintan lo mismo.
- Un pack puede traer en `intercambios.json` la `presentacion` de 42 para un modelo local.
- El contrato del juego 3, sin pack ni pantalla: tipo de pack «deslinde» (`revisarDeslinde`), su motor
  (`nucleo/deslinde.mjs`, cinco actos; la niebla la anda el motor de recorridos) y el acta
  (`nucleo/acta.mjs`, un registro al que solo se añade, con huellas SHA-256). `construir.mjs` reconoce
  el tipo y todavía no lo construye. `ARQUITECTURA.md` cuenta las tres dinámicas como una línea.
- `docs/licenciando/`: el plan del juego 3, «Licenciando el consenso», en cuatro documentos (`juego`,
  `construccion`, `acta` y `comprobaciones`), cada uno en Markdown y en página con la piel fanzine. Puerta
  nueva en la portada. Es un plan: no hay nada construido, y nada de lo jurídico lo ha revisado una
  jurista.

## 0.2.0 — 2026-12-03

Tres juegos y un catálogo.

- Tipo de pack nuevo, «recorridos»: un elenco de agentes con guion y pasos que se ramifican, sin
  aciertos ni puntos (`nucleo/recorrido.mjs`, `nucleo/escenario.mjs`).
- Pack «Fabricando consenso» (`packs/consenso/`): cuatro recorridos en los que una persona conoce al
  elenco y fabrica con él un acuerdo en tres capas (icono, resumen, original), con cuaderno de términos.
  Demostración de Aleph Scriptorium para redes P2P y cuerpo legal.
- Externo nuevo del tipo «capa legal» (p. ej. TECOUS), en `anfitriones/tecous/`: puente con su
  interfaz pública y simulador. Sin probar con el producto real.
- `sueltos/`: juegos que aún no son packs. Entra «¿Compila? #LaLigaGate».
- Portal: una ficha por juego en la portada, catálogo y selector de claro y oscuro.

## 0.1.0 — 2026-12-03

Arranque del mundo Ñ.

- El juego «¿Compila?» sale del simulador de Oasis (`m_sdk/oasis-sim`) y se parte en núcleo,
  entradas, voces de 42 y anfitriones. Un HTML autónomo por pack y destino, sin dependencias.
- Entradas: teclado y ratón, agitar ante la cámara, dedos (MediaPipe) y voz. Las tres últimas
  nacen apagadas, y están sin probar con personas.
- Voces de 42: el guion dentro de la página y un modelo local por Ollama (`servir.mjs`, `/42`).
- Oasis pasa a ser un anfitrión ajeno del tipo «red P2P», entero en `anfitriones/oasis/`: el kit no
  depende de él, y en sus documentos se nombra como «red P2P (p. ej. Oasis)».
- Capa de ecosistema: `LICENSE.md` (puntero al composite), `externos.json`, `.npmrc` del registry
  común y este fichero.

- El simulador de Oasis queda con dos perfiles: «upstream» (lo que hay hoy en upstream 1.4.3 y en
  O_SDK con 1.3.8) y «propuesta». Se retira «fork», que describía Oasis 1.2.3.

- `docs/puesta-en-marcha/`: esquemas del plan de un canvas de comprobación, en Markdown, página con
  la piel fanzine e imágenes. Es un plan: no hay nada construido.

- Para publicar: `LICENSE.md` pasa a ser la copia sin cambios del composite de `Z_SDK` (AIPLv1 =
  GPL-3.0-or-later + Animus Iocandi); portada `index.html` y `.nojekyll` para GitHub Pages sin
  compilar; crédito a «Fun With Computer Vision», de collidingScopes, con el permiso de su autor.

Qué está comprobado y qué no: `ESTADO.md`.
