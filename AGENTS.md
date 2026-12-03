# AGENTS.md · Ñ_SDK

Eres un agente (o una persona) que llega a este repo porque alguien te ha encargado seguir con ñ:
sacar el núcleo, añadir una forma de manejarlo, darle otra voz a 42 o llevarlo a otro sitio. Este
fichero es la entrada. Lo que toca ahora está en **[`ESTADO.md`](ESTADO.md)**; el porqué y el orden,
en **[`PLAN.md`](PLAN.md)**; cómo está hecho, en **[`ARQUITECTURA.md`](ARQUITECTURA.md)**. Lee los tres
enteros antes de tocar nada.

## Qué es esto

El juego separado de su anfitrión. Un núcleo común (contenido como datos, motor, puntos) y tres capas
que se cambian sin tocarlo: quién lo maneja, quién responde como 42 y dónde corre. Nace de
`m_sdk/oasis-sim`, el simulador de Oasis con el juego «¿Compila?», y ya no depende de Oasis: es una
red P2P, uno de los sitios donde puede correr.

El repo separa **método** e **instancia**. El método es el kit: núcleo, entradas, voces de 42,
el anfitrión suelto, `servir.mjs` y `construir.mjs`. Los anfitriones ajenos (hoy, una red P2P: Oasis, con su
simulador) van aparte, cada uno en su carpeta. La instancia que lo ejercita es el pack «¿Compila?»
(`packs/compila/`): dos niveles, uno sobre validar con Lean y otro sobre el euro digital. Es la demo:
quien traiga otro pack no necesita nada de ella.

## Cinco leyes sin excepción

Las mismas de `o_sdk`, con lo que significan aquí.

1. **No asumas el estado: mídelo.** Antes de tocar, `node probar.mjs` y, si tienes Playwright,
   `python3 pruebas/navegador.py`. Lo que dice `ESTADO.md` es lo que había el día que se escribió.
2. **Parada dura ante desviación.** Si una prueba deja de pasar o una medida no sale como dice el
   plan, paras y lo cuentas. No se arregla un fallo cambiando la prueba.
3. **Lo irreversible pide permiso expreso, cada vez.** Aquí: publicar (un push, Pages, compartir un
   artefacto), mandar puntos a una red P2P real (p. ej. un Oasis: un mensaje SSB no se borra), borrar en la máquina de
   quien te manda y bajar ficheros de terceros.
4. **Los secretos nacen en el destino y no viajan.** Una clave de API o una sesión de Claude viven
   solo en el servidor local de quien las tiene. Nunca en la página, en git, en un log ni en
   `ESTADO.md`.
5. **Evidencia = comando + salida.** Lo que no hayas comprobado va a «Sin comprobar» en `ESTADO.md`,
   no al texto como si fuera cierto.

## Reglas de la casa

- **El juego solo oye intenciones.** `elegir`, `marcar`, `sellar`, `soltar`, `seguir` y `preguntar`.
  Una entrada nueva no toca el motor ni las pantallas.
- **Un truco, un fichero.** Cada forma de manejarlo vive sola en `entradas/` y se puede quitar sin
  que nada más se entere.
- **Los gestos y la voz marcan y luego sellan.** Fallar cuesta puntos; un gesto mal leído no puede
  costarle la ronda a nadie. Solo el teclado y el ratón responden de un golpe.
- **Teclado y ratón, siempre vivos.** Cámara y micrófono nacen apagados y se encienden con su botón.
- **Nada se baja en ejecución.** Sin CDN. Lo de terceros va fijado y dentro del repo, con su licencia.
- **Los tutoriales inspiran, no se copian.** `fun-with-cv` es material de mecenas sin licencia en la
  raíz. La técnica sí; sus ficheros no.
- **Lo de otro vive en su carpeta.** La red P2P (hoy, Oasis) es el producto de un tercero, no el suelo de ñ. Todo lo
  que se sabe de él (anfitrión, simulador, perfiles, pruebas, camino a upstream) está en
  `anfitriones/oasis/`. Esa carpeta puede usar el kit; el kit no importa nada de ella ni la nombra en
  su código, y tampoco los packs. Un anfitrión ajeno nuevo entra igual: una carpeta con su
  `destino.mjs` y su `probar.mjs`, que `construir.mjs` y `probar.mjs` encuentran solos.
- **Sin lo ajeno, lo nuestro sigue en pie.** Borrar una carpeta de `anfitriones/` no puede romper
  nada más. Hay una prueba que lo hace sobre una copia.
- **La salida a la red P2P no se rompe.** Las pruebas de `anfitriones/oasis/` siguen en verde en cada paso.
- **Se dice «red P2P».** En lo que es del kit (documentos, canvas, textos) el anfitrión se nombra por
  su tipo, «red P2P (p. ej. Oasis)». «Oasis» a secas queda para lo que es solo suyo: su carpeta, sus
  rutas, sus versiones y su licencia.
- **La página base pesa menos de 100 KB.** Lo pesado se pide solo cuando alguien lo enciende.
- **Lo construido va al día.** Tras tocar un pack o el código, `node construir.mjs`: `dist/` es lo que
  la gente abre, y hay una prueba que falla si se queda atrás.
- **Un paso se cierra con sus pruebas y con `ESTADO.md` al día.** Después, el siguiente.

## Si sois varios

El paso 1 lo hace una sola cabeza: ahí se fija el contrato. Los pasos 2, 3 y 4 se pueden repartir,
cada uno en su rama, y lo revisa quien no lo escribió. Sin git no se reparte.

Al terminar tu parte, deja en `ESTADO.md` qué hiciste, con qué comando se comprueba y qué queda sin
comprobar. Quien venga detrás no tiene tu conversación: solo tiene el repo.

## No confundir

- `m_sdk/oasis-sim` es el origen, congelado desde el paso 1. La copia viva es esta.
- ñ es un mundo del scriptorium y se escribe con ñ: **Ñ_SDK** el repo, «ñ» el kit, `ñ_sdk` la carpeta.
  La transliteración «enye» solo va donde la ñ no cabe: el repo en GitHub (`ENYE_SDK`) y el nombre del
  paquete (`enye-sdk`). En títulos, textos, descripciones y documentos, siempre la ñ.
- `o_sdk` (O_SDK) es el vendor de Oasis en el ecosistema, y Oasis el producto de terceros que
  envuelve. Los dos están en `externos.json`. Un externo nuevo se declara ahí antes de usarlo.
- ñ nació del simulador de Oasis y no depende de Oasis. Es una red P2P, un anfitrión más, y el único ajeno hoy.
- `terceros/` es código de otros que se usa tal cual. `anfitriones/oasis/` es código nuestro sobre
  el producto de otro.
- `o_sdk` es O_SDK, el wrapper de Oasis del ecosistema. Desde aquí no se toca. La copia local puede
  ir atrasada: antes de afirmar qué versión lleva, mírala en GitHub.
- `notas/fun-with-cv.md` son notas propias sobre los tutoriales, no su código.
