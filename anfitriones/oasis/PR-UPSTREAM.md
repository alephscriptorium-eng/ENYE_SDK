# Qué habría que tocar en upstream

Medido el 2 de diciembre de 2026 sobre `epsylon/oasis` 1.4.3 (commit 407d897, 20 nov 2026) y
sobre una copia de `o_sdk` que entonces llevaba Oasis 1.2.3 (hoy O_SDK va por la 1.3.8). Nada de esto se ha enviado, y nada se ha probado
en un Oasis real.

## Cómo acepta cambios upstream

Leído en `docs/devs/` de upstream:

- GitHub Flow con el contrato C4: primero un issue que describa el problema, luego un parche
  mínimo que resuelva solo ese problema.
- Antes de cada commit, `./oasis.sh test`. Hay suites que vigilan que el catálogo de juegos
  coincida con las carpetas (`test/mods/games`) y que las 13 lenguas tengan las mismas claves
  (`test/mods/i18n`).
- Cada novedad lleva una línea en `docs/devs/CHANGELOG.txt`.
- Licencia AGPL-3.0. Los parches van bajo la misma licencia y no se cede la autoría.
- `maintaining.md` da como origen `code.03c8.net/KrakensLab/oasis.git`; la copia de O_SDK cita
  `github.com/epsylon/oasis`. Hay que confirmar dónde quieren los PR.

## Tres parches, de menor a mayor

### 0 · Arreglo: en 1.4.3 un juego no puede enviar su puntuación

| | |
| --- | --- |
| Qué pasa | Upstream 1.4.3 sirve `/game-assets` con `form-action 'none'`. Sus juegos envían la puntuación con un formulario. Chrome lo bloquea. |
| Cómo se ha visto | El Tetris de upstream 1.4.3, servido por este simulador con la cabecera copiada de `middleware.js`. Al pulsar «Submit Score to Hall of Fame», Chrome 158 escribe «Sending form data … violates … form-action 'none'» y no sale ningún POST. Con la cabecera de 1.2.3 (ninguna) o con `form-action 'self'`, sale y se guarda. |
| Qué no se ha visto | Un Oasis 1.4.3 real. Otros navegadores. |
| Cambio | `src/client/middleware.js`, una directiva: `form-action 'none'` → `form-action 'self'`. |
| Prueba que lo cubriría | Una que lea la cabecera de `/game-assets`. En `test/mods/security/request-guards.test.js` no hay ninguna; el resto de suites no las he mirado. |
| ¿Upstreamable? | ✅ sí: fallo genuino, cambio de una palabra, no depende de nuestro juego. |

Antes de abrir el issue hay que reproducirlo en un Oasis 1.4.3 real.

### 1 · Añadir el juego «¿Compila?»

Huella medida con un juego puntuable que ya existe (`minesweeper`) y con el último añadido
(`visualdj`):

| Fichero | Cambio |
| --- | --- |
| `src/games/compila/index.html`, `thumbnail.svg` | nuevos; ya están en `dist/oasis/src/games/compila/` |
| `src/models/games_model.js` | `'compila'` en `VALID_GAMES` (solo porque puntúa) |
| `src/views/games_view.js` | una entrada en `getGames()` y `'compila'` en `VALID_GAME_IDS` |
| `src/client/assets/styles/style.css` | `.game-iframe-compila{height:95vh}` (opcional; sin ella, 82vh) |
| `src/client/assets/translations/oasis_*.js` | `gamesCompilaTitle` y `gamesCompilaDesc` en las 13 lenguas |
| `docs/devs/CHANGELOG.txt` | una línea |

Lo que falta para poder enviarlo:

- [ ] Título y descripción en 11 lenguas. Hay castellano e inglés en `anfitriones/oasis/registro.json`.
- [ ] El texto del juego en inglés. Los tres juegos de upstream que he abierto (tetris, tiktaktoe,
      visualdj) están en inglés; el nuestro, en castellano.
- [ ] Compilar los ejemplos de Lean (`packs/compila/lean/LEEME.md`).
- [ ] Licencia: para upstream, AGPL-3.0.
- [ ] Revisión del contenido por alguien de matemáticas y alguien de derecho.
- [ ] Sin el parche 0, el juego no puede enviar su puntuación en 1.4.3. Lo detecta y lo dice.
- [ ] El juego trae un interruptor, «Agitar», apagado por defecto, para manejarlo moviendo la mano ante la cámara. No usa
      red ni modelo y funciona con la política de 1.4.3 (medido en el simulador). Upstream ya tiene un
      juego que pide micrófono (`visualdj`), pero es una decisión: el PR puede llevarlo o construirse sin él.

¿Upstreamable? 🔶 quizá: depende de si aceptan juegos de terceros y contenido de actualidad, que
caduca.

### 2 · IA para juegos

Hoy un juego no puede hablar con el 42 del nodo: va sellado (`connect-src 'none'`) y 42 solo ofrece
páginas HTML (`/ai`), no una ruta de datos.

Desde el 3 de diciembre de 2026 «¿Compila?» ya no depende de este parche para responder preguntas:
lleva dentro de la página su guion (los intercambios aprobados del pack y el mismo buscador) y
responde sin tocar la red, también con la política de 1.4.3. Este parche queda para lo que el guion
no puede dar: que responda el 42 del nodo, con lo que sepa su red y con su modelo. En el juego es
una segunda voz, «Preguntar al 42 de este nodo», que solo llama a la red cuando alguien la pulsa.

| Fichero | Cambio |
| --- | --- |
| `src/client/middleware.js` | `connect-src 'none'` → `connect-src 'self'` en la política de `/game-assets` |
| `src/backend/backend.js` | rutas nuevas `POST /games/ai` y `GET /games/ai/status` |
| `test/mods/` | casos nuevos para la ruta y para la cabecera |

Contrato que simula `simulador/servidor.mjs` con el perfil `propuesta`:

- Petición: JSON `{ "input": "pregunta", "game": "compila" }`, desde el propio nodo. `input` de
  hasta 5 000 caracteres, como en `/ai`.
- Respuesta: `{ "answer": "…", "source": "trained" | "model" | "none" }`. El simulador añade
  `"closest"` porque no tiene modelo.
- El juego no manda instrucciones al modelo, solo la pregunta. 42 responde como en `/ai`, con los
  intercambios aprobados de la red.
- Sujeta a los módulos `gamesMod` y `aiMod`, y al mismo control de origen que cualquier POST.

¿Upstreamable? 🔶 quizá, y es el mayor de los tres: abre la red del nodo a los juegos. Mejor
preguntar antes con un issue.

## Lo que no necesita ningún PR

| Vía | Qué es | Coste |
| --- | --- | --- |
| School | Un curso con dos lecciones y un examen por lección. `node anfitriones/oasis/exportar-escuela.mjs` da la hoja. | Copiar a mano. Son mensajes SSB: no se borran. |
| Intercambios para 42 | Preguntar a 42 y aprobar la respuesta corregida con el texto de `packs/compila/intercambios.json`. Se publican como `aiExchange`. 42 usa los de quien tú sigues, así que seguir a quien publica un pack es suscribirse a él. | Uno a uno, a mano. No se borran. |
| Enlace a 42 | Cuando no puede preguntar desde dentro, el juego enlaza a `/ai`. | Hecho. |

## Clasificación

Con el mismo criterio que la tabla de `MAPA.md` en `o_sdk`:

| Divergencia | ¿Upstreamable? |
| --- | --- |
| `form-action 'self'` en `/game-assets` | ✅ sí: fallo genuino |
| Juego «¿Compila?» | 🔶 quizá: depende de su política de juegos |
| `connect-src 'self'` y `POST /games/ai` | 🔶 quizá: cambio de seguridad, preguntar antes |
| Llamar a Ollama desde un juego | ❌ no: exigiría abrir la política a otro puerto |
| Simulador, contenido en JSON, exportador | ❌ no: herramientas nuestras |

## Y O_SDK

O_SDK ya heredó la política de upstream: con Oasis 1.3.8 (25 de octubre de 2026) los juegos van
sellados y la puntuación no se puede enviar, igual que en 1.4.3. Mirado el 3 de diciembre de 2026.
Así que el PR no es solo para upstream: sin él, tampoco en nuestro pub llega un juego al salón de
la fama. `MAPA.md` de O_SDK anotaba que falta el remote `oasis-upstream` para preparar parches.
