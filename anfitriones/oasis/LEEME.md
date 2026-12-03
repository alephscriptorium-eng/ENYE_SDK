# Red P2P: Oasis como anfitrión · el simulador y el camino a upstream

> Esto era `m_sdk/oasis-sim`. Desde el 3 de diciembre de 2026 vive aquí, dentro de ñ_sdk: Oasis es
> uno de los sitios donde corre el juego. Los comandos se lanzan desde la raíz del repo.

**Oasis es el producto de otro, y todo lo que ñ sabe de él está en esta carpeta.** El kit no importa
nada de aquí: `construir.mjs` encuentra `destino.mjs` y saca una página más; `probar.mjs` encuentra
`probar.mjs` y lo corre detrás de lo suyo. Esta carpeta sí usa el kit (lo construido, los packs y el
42 de servidor). Si se borra, el kit construye y pasa sus pruebas igual: lo comprueba una prueba de
la raíz sobre una copia sin ella.

Imita lo que Oasis ofrece a un juego, para hacer uno sin levantar Oasis. Y enseña, lado a lado,
qué cambia entre lo que hay hoy (upstream 1.4.3 y O_SDK con 1.3.8, que en esto coinciden) y lo que
pediríamos en un PR.

Trae un juego de ejemplo: **«¿Compila?»**, dos niveles.

## Arrancar

```sh
node construir.mjs                              # genera dist/oasis/src/games/compila/ (y dist/compila.html) desde packs/
node anfitriones/oasis/simulador/servidor.mjs   # http://localhost:3100/games
node probar.mjs                                 # las pruebas del kit y, detrás, las de esta carpeta
node anfitriones/oasis/probar.mjs               # solo las de esta carpeta
```

Node 18 o superior. Sin dependencias. Escucha solo en `127.0.0.1`.

El juego de Oasis también se abre solo, con doble clic en `dist/oasis/src/games/compila/index.html`:
sin Oasis no manda la puntuación, y lo dice. Para jugar fuera de Oasis está `dist/compila.html`.

## Perfiles

El mismo juego se comporta distinto según quién lo sirva. Se cambia con los botones de la franja
blanca o con `node anfitriones/oasis/simulador/servidor.mjs --perfil upstream`.

| Perfil | Qué es | El juego llama a la red | El juego envía formularios | IA para juegos |
| --- | --- | --- | --- | --- |
| `upstream` | Lo que hay hoy: Oasis 1.4.3 y O_SDK (1.3.8) | no | no | no |
| `propuesta` | Lo de hoy + nuestros cambios | solo al propio nodo | solo al propio nodo | `POST /games/ai` |

Hubo un tercero, `fork`, leído en una copia de O_SDK con Oasis 1.2.3, que servía los juegos sin
política. Se retiró el 3 de diciembre de 2026: O_SDK lleva ya la 1.3.8 y sella los juegos igual que
upstream. De O_SDK 1.3.8 se han comparado tres cosas con el perfil `upstream`: la política de
`/game-assets` (idéntica, letra a letra), la de las páginas y el control de peticiones. Lo demás que
imita el simulador sigue leído solo en upstream 1.4.3.

Arranca en `propuesta`. La diferencia entre perfiles está entera en `anfitriones/oasis/perfiles.mjs`.

## Qué imita y de dónde sale

| Aquí | En Oasis | Leído en |
| --- | --- | --- |
| `GET /games`, `GET /games/<id>` | catálogo y página con el iframe | `src/views/games_view.js` |
| `GET /game-assets/<id>/…` | ficheros del juego y su política | `src/client/middleware.js` |
| `POST /games/submit-score` | puntuación como mensaje SSB `gameScore` | `src/models/games_model.js` |
| control de `Host`, `Origin` y `Referer` | `isTrustedRequest` | `src/backend/request_guards.js` |
| política de las páginas (sin scripts) | `buildCsp` | `src/backend/request_guards.js` |
| `GET /ai`, `POST /ai` | la página de 42 | `src/backend/backend.js` |
| `POST /games/ai`, `GET /games/ai/status` | **no existe**: es la propuesta | — |

Lo que empieza por `/sim` o `/assets` es del simulador. `http://localhost:3100/sim` lo resume.

No imita la red SSB (una sola jugadora, puntuaciones en `estado/`), ni el modelo 42, ni el resto
de módulos, temas e idiomas.

## El juego

Tú eres el comprobador. 42 afirma algo y tú decides si se sostiene. Doce rondas de cuatro opciones.

- **Nivel 1 · Mates.** Validar con Lean: hueco (`sorry`), axioma de más, enunciado. Caso: la
  demostración de la hipótesis de Riemann publicada el 20 de noviembre de 2026.
- **Nivel 2 · Leyes.** Las mismas tres preguntas sin compilador. Caso: la propuesta de reglamento
  del euro digital.

El contenido vive en `packs/compila/contenido.json`; la página se arma con `nucleo/`, `entradas/`,
`ia/guion.mjs` y `anfitriones/oasis/anfitrion.mjs`. `construir.mjs` lo junta todo en un solo HTML autónomo,
que es lo que Oasis espera de un juego.
Fecha de corte de los datos: 2 de diciembre de 2026. Las fuentes van dentro del juego, al cerrar
cada nivel.

Las frases de 42 dentro del juego son un guion, y el juego lo avisa en la portada y en cada ronda.
La portada de la página de Oasis dice además «42 es la IA de Oasis»: esa frase la pone `destino.mjs`.
El pack no nombra a Oasis, y fuera de aquí la página tampoco.

## 42 simulada

En Oasis, 42 responde con los intercambios pregunta-respuesta que los habitantes aprueban. Cada uno
se publica en la red como un mensaje `aiExchange` `{ question, answer, tags, rating, lang }`. Ante una
pregunta los ordena por parecido: si el mejor es casi idéntico (≥ 0,92) devuelve su respuesta tal
cual; si no, pasa al modelo los más parecidos (≥ 0,35) como contexto, con la orden de no inventar.
Sin embeddings, el parecido es por palabras compartidas. Leído en `docs/AI/info.md` y
`src/AI/buildAIContext.js` de upstream 1.4.3.

De ahí tomó el guion de ñ (`ia/guion.mjs`) la forma del intercambio, los dos umbrales y el orden.
Por eso los intercambios de un pack son, tal cual, los que habría que aprobar en un Oasis real para
que su 42 supiera lo mismo. El simulador responde con `packs/compila/intercambios.json`:

- pregunta idéntica a una aprobada → su respuesta, tal cual;
- pregunta parecida → la aprobada más cercana, y dice que lo es;
- lo demás → dice que no tiene nada aprobado.

Se le pregunta en `http://localhost:3100/ai` (como en Oasis) y, con el perfil `propuesta`, desde
el propio juego al cerrar cada nivel.

### Con Ollama

Si defines un modelo, las preguntas parecidas pasan por él, con los intercambios aprobados como
contexto:

```sh
OLLAMA_MODEL=qwen2.5:3b node anfitriones/oasis/simulador/servidor.mjs
```

42 es Qwen2.5-3B-Instruct según `docs/AI/info.md` de upstream; vale cualquier modelo que tengas.
`OLLAMA_URL` cambia la dirección (por defecto `http://127.0.0.1:11434`). Si Ollama no responde,
se cae al guion y se avisa.

## Llevar el contenido a School

```sh
node anfitriones/oasis/exportar-escuela.mjs     # anfitriones/oasis/salida/escuela-compila.md
```

School es el módulo de cursos de Oasis: lecciones y exámenes de cuatro opciones. Cada ronda del
juego es una pregunta de examen. No hace falta ningún PR; la hoja se copia a mano.

## Qué no está comprobado

- **En un Oasis real, nada.** Todo se ha medido leyendo código y en este simulador.
- **Lean.** Los ejemplos del nivel 1 no se han compilado. Son del pack, no de Oasis: `packs/compila/lean/LEEME.md`.
- **Ollama.** Probado contra un servidor falso con la misma forma de respuesta, no contra uno real.
- **Navegadores.** Solo Chrome 158.
- **School.** La hoja sigue lo que pide `school_model.js`; no se ha cargado en ningún nodo.

## Ficheros

```
En esta carpeta (anfitriones/oasis/):
destino.mjs                  lo que se le pide a construir.mjs: la única puerta con el kit
anfitrion.mjs, anfitrion.html    lo que el juego hace y lleva solo cuando corre en Oasis
simulador/servidor.mjs, sim.css  el simulador
perfiles.mjs                 cabeceras y control de peticiones por versión de Oasis
juegos.mjs                   reglas de puntuación y salón de la fama
registro.json                lo que Oasis guarda en su código por cada juego
probar.mjs                   las pruebas de todo lo anterior
exportar-escuela.mjs, salida/    contenido → hoja para School
PR-UPSTREAM.md               qué habría que tocar en upstream, medido

Del kit, lo que esta carpeta usa:
ia/cuarentaydos.mjs          el 42 de servidor (guion y, si se quiere, Ollama); aquí hace de 42 del nodo
packs/compila/               el juego y los intercambios, como datos
construir.mjs                pack + código → dist/oasis/src/games/<id>/index.html
dist/oasis/src/games/compila/    lo que iría a upstream: index.html y thumbnail.svg
pruebas/arnes.mjs, pruebas/navegador.py    el arnés de pruebas y el juego en un navegador
```
