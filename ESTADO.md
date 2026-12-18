# Estado · Ñ_SDK

Puesto al día el **4 de diciembre de 2026**, con la 0.4.0 publicada. Los apartados de más abajo llevan
su fecha: lo que dice cada uno es lo que había ese día. Antes de tocar, mídelo.

Medido el 16 de diciembre de 2026.

> **Lo que no va aquí.** Este fichero es el estado del producto y sale a GitHub: qué hay, cómo se prueba y qué
> queda sin comprobar. Las normas de trabajo de quien lo lleva, sus rutas y sus pendientes van en su propia nota,
> fuera del repo. Desde el 15 de diciembre de 2026, una prueba de `probar.mjs` falla si aquí aparecen.

> **Vocabulario.** El tipo de anfitrión se llama **red P2P**; **Oasis** es la que hay hoy (p. ej.), y
> llega por O_SDK. Donde este documento dice «Oasis» a secas, léase «la red P2P, hoy Oasis».

> **Nota del 13 de diciembre de 2026 · 0.7.0, el juego 5 cambia de título y de lema (publicada).** «Optimizando el pensamiento» pasa a «¿Optimizar el pensamiento?», con el
> lema «¿Virtud epistémica y/o perversión del ensayo?», por decisión del dueño. El pack lo exporta Scriptorium
> Compositorium. **Comprobado:** `node probar.mjs` → «149 pruebas bien, 0 mal.»; `dist/pensamiento.html`, 102 162 bytes,
> idéntica a la que exporta Compositorium; portada, catálogo y juego vistos en Firefox, servidos en local.
> **Pendiente:** la descarga firmada, que sigue en la 0.6.1; el nombre en las fichas de
> alephscriptorium.eu.

> **Nota del 13 de diciembre de 2026 · 0.6.3, solo portal.** La nota «El guion de este juego se está escribiendo a la
> vista. ¡Participa!» en la portada y el catálogo, con la página con comentarios de alephscriptorium.eu y el repositorio
> público `aleph/pensamiento-guion` de la forja. **Comprobado:** `node probar.mjs` → «149 pruebas bien, 0 mal.»; las dos
> direcciones responden 200. **Publicada:** `origin/main` en `d07a600`, subida desde la consola de control; vista en la
> web pública: sello v0.6.3, la nota «¡Participa!» en la portada y en el catálogo, y sus dos enlaces responden 200.
> **Sin comprobar:** el portal visto en un navegador.

> **Nota del 12 de diciembre de 2026 · 0.6.2, solo portal, pasa a `main` y se publica.** Tres
> tarjetas en la portada (guion de ejemplo, procesador de guiones, lanzador), un pósit de descarga segura y la descarga
> firmada en el catálogo, enlazada al registro de paquetes de la forja de Aleph Scriptorium. **Comprobado:** `node
> probar.mjs` → «149 pruebas bien, 0 mal.»; las tres direcciones de la forja responden 200; la firma se comprobó en un
> llavero vacío con la clave traída por WKD. **Publicada:** `origin/main` en `75c58b2`, subida desde la consola de
> control; vista en la web pública: sello v0.6.2, las tres tarjetas, el pósit, «El motor del procesador de guiones», la
> fecha 12 dic 2026, la fila «Descarga firmada» del catálogo; los tres ficheros de la forja, el icono y la ficha de
> alephscriptorium.eu responden 200. **Sin comprobar:** el portal visto en un navegador.

> **Nota del 12 de diciembre de 2026 · la 0.6.1 pasa a `main` y se publica.** Solo contenido de «Optimizando el
> pensamiento»: dos paradas nuevas en la visita (siete en total), líneas nuevas con páginas del ensayo de Morozov
> (traducidas) y el PDF en `fuentes`; el aviso de guion lo dice. Los textos se leyeron y se publicaron ese día con permiso expreso. Se hizo en un worktree
> aparte (rama `contenido/pensamiento-0.6.1`), que pasa a `main` por avance directo y se sube a `origin/main`.
> **Comprobado:** `node probar.mjs` → «149 pruebas bien, 0 mal.» · `node construir.mjs` → `dist/pensamiento.html`
> 102 142 bytes (quedan 258 hasta 102 400; lo siguiente que entre en este pack pide hacer sitio). La página exportada
> desde la app de Compositorium salió idéntica, byte a byte (según la consola de control). Visto en el showcase: una
> partida por consola entrando en «Con quién discute». **Publicada:** `origin/main` en `b4fd8a1`, subida desde la
> consola de control; esa consola vio en la web pública la portada con v0.6.1 y «visita de 7 pasos», y
> `jugar/pensamiento.html` con 102 142 bytes y la parada «Con quién discute». **Sin comprobar:** nadie la ha jugado entera a mano en un
> navegador (Playwright sigue sin instalar). La copia de trabajo de este repo sigue en la rama `pensamiento/vuelta-3`,
> a medias y con cambios sin guardar, sin tocar: está sin decidir. Material y tabla: dosier
> `escrivivir/dossier-juego-enye-sdk-reescritura-3/31-mejora-0.6.1.md`.

> **Nota del 18 de diciembre de 2026 · la ficha de app, revisada con el común (local, sin publicar).** El lanzador
> comprueba la forma de `app.json` con `revisarApp` de `@aleph/scriptorium-shared-sdk` 0.1.0-beta.5, fijado en
> `package.json` y `package-lock.json` (`npm ci`; al ejecutar no se baja nada), desde `lanzador/ficha-comun.mjs`. El disco lo
> sigue mirando `app_leer`. Lo que el común rechaza se instala igual, con aviso al instalar y en el panel, y queda en el
> registro; todavía no se rechaza nada. `app_leer` ya no se rompe con un «lema», «abre» o «salud» que no son texto.
> **Comprobado:** `node probar.mjs` → «157 pruebas bien, 0 mal.» (antes, 156): la nueva pasa 19 fichas por los dos lados.
> Instrumentum y sala pasan. **Sin comprobar:** el panel visto en una terminal; el lanzador instalado sigue con el código
> anterior hasta reinstalarlo.

> **Nota del 18 de diciembre de 2026 · salir de la semilla (anotado, sin construir).** Lo que entra en «Ñ · juegos» se
> comprobará con las piezas del común y no con una copia: en las apps, `revisarApp` de scriptorium-shared-sdk en lugar de
> las reglas que hoy repite `app_leer` (ya divergen en «desinstalar», «restaurar», «red» y «lema»). Primero aviso, luego
> rechazo en una versión anunciada; lo instalado no se quita. Juegos (packs) y entregas .enye no tienen forma en el común
> todavía. Tarea TASK-4 del backlog. Medido: instrumentum y sala pasan las dos revisiones.

> **Nota del 18 de diciembre de 2026 · carta 15 de «Licenciando el consenso» (local, sin publicar).** La carta 15, «Dos
> puertas y una plantilla» (de decisión: ¿una licencia para todo, una por puerta o ninguna?), por encargo: un repo
> hermano, aún sin remoto, con guías para personas, código para máquinas y una plantilla hecha para que otro
> equipo la copie, sin LICENSE, y que se queda así. Sin nombrar el repo, porque no está publicado. Hablan Glosa, Llana, Fiel y
> Nodo; ninguna voz decide. Cuatro opciones, sin opción buena: una para todo, una por puerta, la plantilla aparte y la
> «maná» en último lugar, como en la carta 14. Borrador en `notas/carta-15-borrador.json`. Portada y catálogo dicen
> dieciséis cartas, ocho de decisión.
> **Comprobado:** `node construir.mjs` → `dist/licencia.html` 94 431 bytes (antes, 93 979); las demás páginas no cambian.
> `node probar.mjs` → «156 pruebas bien, 0 mal.» Una partida entera con el motor y el pack real, hasta el fin: 21 asientos,
> 10 elecciones; la de la carta 15 llega al acuerdo con su cláusula.
> **Sin comprobar:** la carta en un navegador de verdad; nada de lo jurídico lo ha revisado una jurista.

> **Nota del 15 de diciembre de 2026, noche · carta 14 de «Licenciando el consenso», y sus datos comprimidos (local, sin
> publicar).** La carta 14, «Lo de todos, en blanco» (de decisión: ¿quién pone la licencia a lo que es de todos?), se decidió
> y se aprobó antes de entrar en el pack. No cabía: la página
> pesaba 102 269 de 102 400 bytes. Ahora los datos de los packs de `COMPRIMIDOS` (en `construir.mjs`; hoy solo
> «licencia») van comprimidos dentro de la página (DEFLATE crudo, en base64), y `nucleo/inflar.mjs`, un inflate mínimo
> propio y síncrono, los descomprime al arrancar: sigue siendo un solo fichero, sin red, y `arrancar()` no cambia. Solo
> lo llevan las páginas comprimidas. La página de «licencia» pasa a 93 979 bytes, con las 15 cartas. Las demás crecen
> 92 bytes por la línea del arranque que reconoce los datos comprimidos.
> Se comprueba con `node probar.mjs` (152 bien; dos pruebas nuevas: inflar contra zlib en los tres tipos de bloque, y que
> la página comprimida arranca con su mazo entero), jugando una partida entera hasta el acta en el DOM de mentira (la
> carta 14 elegida, su cláusula y su título en el acta) y abriendo la página en Firefox 155 sin ventana: las 15 cartas en
> el inventario.
> **Sin comprobar:** `pruebas/navegador.py`, porque esta máquina no tiene Playwright.

> **Nota del 15 de diciembre de 2026, noche · el icono de «Ñ · juegos» lleva sus marcas.** `lanzador/enye-juegos.svg`
> lleva las dos marcas pequeñas en las esquinas que usan todos los iconos de la casa: abre una consola; es para usar.
> La nota con la que el papel Ñ-SDK retoma el trabajo en la casa donde se desarrolla vive fuera de este repo: este
> ESTADO.md habla solo del paquete.

> **Nota del 15 de diciembre de 2026 · «Ñ · juegos» vive en ñ-sdk (publicado en GitHub).** Cada orden vive en su
> repo. `lanzador/` trae `enye-juegos` (la biblioteca y su panel, el instalador de `.enye`, abrir, parar,
> desinstalar y restaurar apps), `enye` (el servidor local, `:3010`), `enye-instalar-ventana` (el doble clic en un
> `.enye`), `tui-plana.sh` (el panel sin plantilla) e `instalar.sh` (órdenes en `~/.local/bin`, unidad `enye.service`,
> icono y tipo `.enye`; `deshacer` lo quita). La plantilla `ox-tui.sh` sale de lanzador-sdk, por el PATH. La clave de la
> casa con la que se comprueban los `.enye` es `docs/servicios-alephscriptorium.asc`. Donde estaban antes quedan reenvíos.
> Se comprueba con `node probar.mjs` (150 bien; una prueba nueva para `lanzador/`) y con `instalar.sh` sobre un HOME de
> prueba: enlaces, `.desktop`, panel con plantilla y sin ella, «Firma ✓ de la casa» con la clave de `docs/`, y `deshacer`.
> **Sin comprobar:** una instalación desde cero en otra máquina.

> **Nota del 15 de diciembre de 2026 · 0.7.3 · «Verificar lo que descargas», publicado.**
> `packs/verificar/`: un pack «tramos». Cinco rondas en las que 42 afirma algo de una descarga y un recorrido «Compruébalo
> tú» con las órdenes reales sobre «¿Optimizar el pensamiento?» 0.6.1, publicado en la forja: la huella, la firma, la
> clave por WKD y en Contacto, y un byte cambiado. Guion aprobado en revisión cruzada antes de entrar en el pack; textos de pantalla, opciones y portada,
> repasados por quien no los escribió. Ficha en la portada del portal y en el catálogo. Va a vivir en la web de ñ, y
> la portada de alephscriptorium.eu lo enlazará. Cambio en el núcleo: el gran final de tramos no pinta el título de las
> barras si ningún fin lleva pronóstico (`nucleo/tramos-pantalla.mjs`). Página: 98 538 bytes.
> Se comprueba con `node probar.mjs` (149 bien), jugando una partida entera en el DOM de mentira, y jugado entero en
> Firefox real: cinco aciertos dan 700
> puntos; después recuento, recorrido con los tres desvíos, fin y gran final con las tres órdenes.
> **Sin comprobar:** `pruebas/navegador.py`, porque esta máquina no tiene Playwright.

> **Nota del 15 de diciembre de 2026 · clave pública de la casa en el portal (local, sin publicar).**
> (Publicada en 0.7.3.) `docs/servicios-alephscriptorium.asc`: la pública de servicios@alephscriptorium.eu (F1EB C8DE B95D 3C2C 1739 31C1 AA6F
> D6AE D4E2 8274), con la subclave de firma de paquetes 59911F702643509B, que caduca el 15 de diciembre de 2027. Sirve para
> comprobar a mano los .enye. **Mantenimiento:** cuando la subclave se renueve o se revoque, hay que regenerar esta copia y
> la del instalador de «Ñ · juegos» (avisa Claves).

> **Nota del 15 de diciembre de 2026 · 0.7.2, solo portal (publicada).** Instrumentum en el
> catálogo, la ficha del lanzador al día (abre apps; enlaza lanzador-sdk) y el repo de traje-sdk en la vuelta 3. Sale de
> la revisión de enlaces de la sala: antes, 51 enlaces y ninguno roto, pero sin nombrar Instrumentum, lanzador-sdk ni
> traje-sdk. La descarga firmada sigue en la 0.6.1: la 0.7.x no tiene go todavía.

> **Nota del 15 de diciembre de 2026 · la 0.7.1 pasa a `main` y se publica.** La carta 13 de «Licenciando el
> consenso» pasa de la rama `carta/instrumentum` a `main` por avance directo y se sube a `origin/main` con permiso expreso de quien publica. Sello v0.7.1 en la portada. La nota de abajo se escribió antes, sin publicar.

> **Nota del 15 de diciembre de 2026 · carta 13 (rama local `carta/instrumentum`, sin publicar).** `packs/licencia/` lleva la carta 13, «Tres piezas, licencia en blanco»: Instrumentum-sdk, repo público con tres
> piezas y sin LICENSE; una declaraba MIT y se le quita. De decisión, sin opción buena; la primera es la «maná» (en
> blanco, y mientras vale AIPLv1, sin decir cuál). Nodo recuerda que dos textos se llaman AIPLv1: la broma de la
> carta 9, que es la del cliente de salas, y la de la casa. Aleph lo deja en blanco a propósito (15 de diciembre). Portada y catálogo dicen catorce cartas.
> **Comprobado:** `node probar.mjs` → «149 pruebas bien, 0 mal.» · `node construir.mjs` → `dist/licencia.html` 102 269
> bytes de 102 400 (quedan 131: otra carta pide aligerar antes), red P2P 87 213, capa legal 96 102.
> **Sin comprobar:** la carta jugada, ni con el motor ni en un navegador; nada de lo jurídico lo ha revisado una
> jurista. El MIT de temperaculum ya no está: ningún package.json de
> instrumentum_sdk lleva `license` (mirado en `1b87163`). Dato aparte: el cliente de salas (`@alephscript/mcp-core-sdk` 1.5.0) declara «AIPLv1», pero su
> LICENSE.md es la licencia en broma de la carta 9, no la de la casa.

> **Nota del 9 de diciembre de 2026 · la 0.6.0 pasa a `main` y se publica.** «Optimizando el pensamiento»
> sustituye en lo publicado a «Moscas a cañonazos»: la rama local `juego/pensamiento` pasa a `main` por avance
> directo y se sube a `origin/main` con permiso expreso, dado ese día. La nota de abajo se escribió
> antes, sin publicar. **Visto** antes de publicar: siete pantallas de una partida entera en Firefox sin
> ventana, con las teclas pulsadas por código. **Sin comprobar**: nadie lo ha jugado a mano; ni ratón, ni
> gestos, ni voz, ni móvil, ni la descarga del acta; ni la vuelta 3 con el traje puesto.

> **Nota del 9 de diciembre de 2026 · 0.6.0, «Optimizando el pensamiento» (rama local `juego/pensamiento`, sin
> publicar).** Sacada de `main` (`e0dd0ec`), **sin push**: no está en `main`, en `origin` ni en el portal.
> - **Decisión del dueño (9 de diciembre de 2026).** Descartó el contenido de «Moscas a cañonazos» y
>   aprobó este rediseño: se retira del tipo `vueltas` el flujo creencia/máquina (creencia, máquina que
>   sugiere, sincronía, mala lectura, paradigmas), se autoriza reescribir las pruebas que fijaban ese flujo y
>   los datos de `moscas`, y se autoriza borrar el pack `moscas` y sus páginas. Las actas de `moscas` ya no
>   valen. El guion del pack nuevo lo aprobó el dueño y está copiado tal cual en `packs/pensamiento/contenido.json`.
> - **Qué hay.** Tipo `vueltas` rehecho: `nucleo/vueltas.mjs` aloja la visita en `recorrido.mjs` (sin
>   tocarlo), funciones puras `movidas`, `autorDe` y `cerca`; `vueltas-pantalla.mjs` sin `escenario.mjs`;
>   `revisarVueltas` nueva; `construir.mjs` pega `recorrido.mjs`. Pack `packs/pensamiento/` (tres nudos,
>   visita de cinco pasos, diecinueve citas, seis intercambios de guion, miniatura). Fuera `packs/moscas/`,
>   sus páginas y `docs/moscas/`. `anfitriones/vestidor/` traído de `moscas/vuelta-3` y adaptado.
>   Portal: ficha, catálogo, fila «Vueltas», sello v0.6.0, `docs/pensamiento/sesion.*` y `vuelta-3.*`.
>   CHANGELOG, `package.json`, README, ARQUITECTURA y PLAN al día. Ninguno de los módulos compartidos
>   (`recorrido`, `charla`, `escenario`, `motor`, `pantallas`, `acta`, `libro`, `plantilla.html`) ha cambiado.
>
> **Comprobado:** `node probar.mjs` → «149 pruebas bien, 0 mal.» · `node construir.mjs` → `dist/pensamiento.html`
> 98 200 bytes (pack pegado 19 766: contenido 17 913 e intercambios 1 853; quedan 4 200 hasta 102 400),
> `dist/oasis/src/games/pensamiento/index.html` 83 069, `dist/tecous/pensamiento.html` 92 033; las otras cuatro,
> igual: 84 797, 95 551, 101 917 y 101 167. Lo nuevo de las vueltas pegado pesa 12 681 bytes de 14 500; la página
> suelta de vueltas sin pack, 78 406 de un tope de 79 000 (margen corto: lo próximo que se pinte pide aligerar).
> **Sin comprobar:** nadie lo ha jugado entero a mano ni lo ha visto en un navegador (Playwright no está
> instalado; `pruebas/navegador.py` no se ha corrido); nadie ha llevado la guía de sesión a una sala; nadie ha
> jugado la vuelta 3 con el traje puesto (no se ha instalado `@aleph/traje-sdk` desde el registro). Los
> enlaces del catálogo a `packs/pensamiento` en GitHub no existirán hasta que se publique.

> **Nota del 9 de diciembre de 2026 · la 0.5.0 pasa a `main` y se publica.** «Moscas a cañonazos» y el tipo
> «vueltas» pasan de la rama local `juego/moscas` a `main` (avance directo, sin commit de fusión) y se suben
> a `origin/main` con permiso expreso, dado ese día. Las dos notas de abajo se escribieron antes,
> cuando estaba sin publicar: valen como registro de ese momento. **Sin comprobar** al publicar: nadie lo ha
> jugado entero a mano ni lo ha visto en un navegador (Playwright no está instalado).

> **Nota del 9 de diciembre de 2026 · revisión de «Moscas a cañonazos» (rama `juego/moscas`, sin push).** Tres
> revisores independientes dejaron siete hallazgos; cada uno se comprobó antes de tocar. Arreglados:
> - **Autoría en la página de la red P2P** (importante). `anfitriones/oasis/destino.mjs` cambia el `avisoGuion`
>   del pack por el suyo, y en esa página desaparecía que las frases y lo que dice 42 las escribió Claude y que
>   las citas son de sus autores. No se ha tocado `anfitriones/` (el encargo solo lo deja si sus pruebas lo
>   piden): el pack lleva un campo nuevo, `autoria`, y la portada de las vueltas lo pinta cuando el aviso no lo
>   dice ya. En la página suelta no se repite. Queda por decidir si se encadenan los dos avisos en
>   `destino.mjs` (línea 25), que arreglaría lo mismo para cualquier tipo.
> - **La pregunta 7 ya no parte un emoji**: `escribir` recorta 300 puntos de código, no 300 unidades UTF-16.
> - **`revisarVueltas`** exige `nombre` y `sostiene` con texto en cada fuente (y `autoria` con texto si
>   está), y una entrada nula en elenco, piezas, preguntas, opciones, citados o fuentes da un fallo que dice
>   dónde en vez de reventar.
> - **En la vuelta 2, cada paradigma dice de dónde sale** (`hace`) bajo su cita: la formalización deja dicho
>   que no está en el hilo y que Elizabeth Duval le da voz. Antes podía leerse que Duval la sostiene.
> - **Textos**: el catálogo decía que Duval «le hace» las preguntas a Morozov (ahora «hace siete preguntas»,
>   como la portada del pack); la portada decía «tres maneras de jugar» con enlace a los cinco tipos (ahora
>   «cinco»; el error venía de antes de la rama) y «141 pruebas» (ahora 142); `ARQUITECTURA.md` contaba
>   «Tres tipos» en su tabla de piezas y titulaba «El acta vale para las tres» (ahora cinco tipos y «para todos
>   los tipos», con los asientos de las vueltas; también venía de `main`). `PLAN.md`: fuentes y `autoria`.
> - **Prueba nueva** (ninguna cambiada): fuentes sin nombre o sin «sostiene», seis entradas nulas, el emoji en
>   el corte, la autoría con el aviso cambiado y sin repetirse, y el `hace` de la formalización en la página.
>
> **Comprobado:** `node probar.mjs` → «142 pruebas bien, 0 mal.» · `node construir.mjs` → `dist/moscas.html`
> 95 799 bytes, `dist/oasis/src/games/moscas/index.html` 80 672 (ahora con «las escribió Claude»), `dist/tecous/moscas.html`
> 89 632; las otras cuatro, igual: 84 797, 95 551, 101 917 y 101 167. Lo nuevo de las vueltas pegado pesa 14 441
> bytes de un presupuesto de 14 500: lo siguiente que se pinte en su pantalla pide aligerar antes.
> **Sin comprobar:** todo lo de la nota anterior sigue sin comprobar en un navegador (Playwright no está
> instalado); tampoco cómo se ve la línea nueva del `hace` ni la de la autoría.

> **Nota del 9 de diciembre de 2026 · «Moscas a cañonazos» y el tipo «vueltas», 0.5.0 sin publicar.** Está en
> la rama local `juego/moscas`, sacada de `main` (`0f29e8f`), **sin push y sin publicar**: no está en `main`
> ni en el portal. Diseño aprobado el 9 de diciembre de 2026:
> - **Tipo nuevo «vueltas»**: `nucleo/vueltas.mjs` (motor; las cuentas de la ficha son funciones puras),
>   `nucleo/vueltas-pantalla.mjs`, `nucleo/vueltas.css`, `revisarVueltas` en `nucleo/contenido.mjs` y su
>   entrada en `construir.mjs`. Usa `acta.mjs` y `libro.mjs` sin tocarlos. Los módulos compartidos que las
>   otras páginas usan (`recorrido`, `charla`, `escenario`, `motor`, `pantallas`, `acta`, `libro`,
>   `plantilla.html`) no se han tocado. Contrato en `PLAN.md`; diseño y pesos en `ARQUITECTURA.md`.
> - **Pack `packs/moscas/`**: cinco preguntas de Elizabeth Duval, cuatro frases en cada una, seis paradigmas,
>   dieciséis citas y doce intercambios. Maqueta con guion: nadie lo ha jugado entero a mano.
> - **Web**: ficha en la portada y en el catálogo, fila del tipo «Vueltas», «cinco juegos» y «cinco tipos»,
>   sello `v0.5.0`; guía de sesión-debate en `docs/moscas/sesion.md` y `sesion.html`. README, CHANGELOG
>   (0.5.0 — 2026-12-09) y `package.json` (0.5.0) al día.
>
> **Comprobado:** `node probar.mjs` → «141 pruebas bien, 0 mal.» (129 antes; las 12 nuevas son del tipo y del
> pack) · `node construir.mjs` → `dist/moscas.html` 95 492 bytes, `dist/oasis/src/games/moscas/index.html`
> 80 365, `dist/tecous/moscas.html` 89 325; las otras cuatro páginas sueltas, igual que antes: 84 797,
> 95 551, 101 917 y 101 167 · tres partidas enteras con el teclado en `dist/moscas.html` sobre el DOM de
> mentira de las pruebas, con la ficha, la máquina y el acta (14 asientos) comprobadas línea a línea.
> **Sin comprobar:** en un navegador de verdad, nada: estilos, foco visible, contraste de los colores de los
> paradigmas, descarga real del acta, móvil. Playwright no está instalado: `pruebas/navegador.py` no se ha
> pasado. La página de la capa legal de `moscas` solo se ha construido (el DOM de mentira no tiene
> `.before()`, como con los otros packs). La de la red P2P se jugó entera en una exploración fuera del repo,
> no en una prueba. Las citas se cotejaron con el material al escribir el pack, que vive fuera del repo; las
> pruebas no las cotejan. La guía de sesión no se ha llevado a una sala.

> **Nota del 5 de diciembre de 2026 · carta 12, publicada en la 0.4.1.** (Parte de
> Jaime-SDK.) `packs/licencia/` lleva la carta 12, «El kit publicado sin licencia» (de decisión: glosa, llana,
> fiel y nodo; cuatro opciones). Entró por la rama `carta/kit-sin-licencia` y está fusionada en `main`. Recuentos
> al día en el portal, el catálogo y `docs/licenciando/juego.*`.
> **Comprobado:** `node probar.mjs` → «129 pruebas bien, 0 mal.» · `node construir.mjs` → trece cartas,
> `dist/licencia.html` en 101 167 bytes de 102 400 · cuatro partidas enteras con el motor y las intenciones
> sobre el pack real, una por opción de la carta: las cuatro llegan al fin, sin fallos, cobertura 100, 18
> asientos, y la elección de `kit` queda en el acta con su motivo y su cláusula.
> **Sin comprobar:** la carta en un navegador (aquí no hay Playwright: `pruebas/navegador.py` no se pasó), ni
> con voz o gestos; lo jurídico no lo ha revisado una jurista.
> **Publicada** el 5 de diciembre de 2026 con permiso expreso (push a `origin/main`; versión 0.4.1 en
> `package.json`, `CHANGELOG.md` y el sello del portal). **Queda** el peso: quedan unos 1,2 KB hasta el tope,
> así que una carta 13 pide aligerar antes la página.


## Raíles: lo que dijo la revisión, aplicados los mínimos (rama `fondo`, 4 de diciembre de 2026)

Dos revisores que no escribieron el código ni el pack miraron `main` (`b1f4942`, lo publicado). Por decisión del dueño
se aplica lo mínimo para publicar `fondo`: los importantes y los menores que eran un cambio de texto ya
redactado. Lo demás se publica como está, y el portal lo avisa en la ficha de #LaLigaGate («Versión mínima,
publicada sin validar: nadie la ha jugado entera a mano y ninguna jurista ha revisado el texto.»). Cada punto
dice en qué quedó. El motor no dio ningún estado imposible en un fuzz de partidas al azar (lo dice el revisor; no se ha
vuelto a pasar).

**Importantes**

1. **Formulario de puntuación en la red P2P** aunque el juego no sea puntuable; enviarlo da «invalid game».
   **Hecho en `fondo`** (`c2bc4ba`); en lo publicado sigue saliendo.
2. **`docs/catalogo.html` (líneas 16 y 24)** dice «3 juegos» y que el cuarto es una página suelta. Va «4 juegos» y
   «cada juego es un pack, uno de cada tipo». **Hecho en `fondo`** (`2e0bd1c`).
3. **`docs/index.html` (línea 74, tabla Estado)** contradice a la tabla de tipos de la misma página y da un
   número de pruebas viejo. Va «cuatro tipos de pack y cuatro juegos» y el número que dé `node probar.mjs`.
   **Hecho en `fondo`** (`2e0bd1c`): «Cuatro tipos de pack y cuatro juegos…», 128 pruebas.
4. **Texto del original recortado por peso** en los cruces: la escena de «Quién mueve la historia» y de «Qué
   puerta» y el dato de la súplica. Este documento los llamaba «líneas del borrador»; son texto del original,
   y la decisión era no tocarlo. **Hecho en `fondo`** (`08f7520`), entero: 42 dice las dos escenas a
   continuación de su primera línea en `motor` y `juristas`, y Censo dice el dato en `suplica` («Mismo
   destino. Las súplicas del fiscal son escasas y prosperan pocas. Has gastado un mes y vuelves al mismo
   cruce.»). Costó 303 bytes.

**Menores**

5. El aviso «estimaciones, no datos» solo sale en el primer cruce; el original lo ponía en los tres. Una línea
   corta de Censo en los otros dos. **Hecho en `fondo`**: «Estimaciones, no datos.» antes de la pregunta.
6. La burbuja de «Tú» repite el porcentaje («… · 97 %»), porque el pronóstico va pegado al texto de la opción y
   el motor de recorridos guarda ese texto como lo dicho. Salida: pintarlo solo en la lista de opciones.
   **Hecho**: la opción con pronóstico guarda su texto limpio en `dicho` (`nucleo/tramos.mjs`) y
   `nucleo/recorrido.mjs` dice `opcion.dicho` si lo hay. Tu ruta y las barras, igual; `charla.mjs`, sin tocar.
7. El fin del recorrido ofrece «Otro perfil» y en tramos ese botón lleva al gran final. El original decía «Ver
   el gran final». Salida: que quien aloja el escenario dé el rótulo. **Hecho**, por el campo que ya
   llega: si el contenido trae gran final (`C.final`), `nucleo/escenario.mjs` pone «Ver el gran final»; en
   recorridos sigue «Otro perfil». Por la opción de `crearEscenario` no cabía: el presupuesto de tramos
   (6 000 bytes pegados) se pasaba. Supone que el tramo de recorridos es el último, como en laligagate.
8. El `porque` nuevo de la ronda 6 afirma más que su opción («declara la vulneración»). Va: «Si hay
   vulneración, la declara; no anula sentencias.» **Hecho en `fondo`.**
9. El `porque` nuevo de la ronda 4 hace regla general de este caso. Va: «No eras parte: aquí quedó la nulidad,
   no el recurso.» **Hecho en `fondo`.**
10. El rótulo «Hechos: …» de la portada se lee como si el comunicado no llevara enlace, y lo lleva. El aviso
    nuevo perdió «Esto explica una resolución». **A medias:** el rótulo dice «Hechos: comunicado de
    RootedCON; prensa del 3 dic 2026, sin enlace.»; «Esto explica una resolución» no vuelve.
11. «Pendiente de revisar», tabla 1: faltan las frases falsas a propósito de las rondas 2 y 5, la conducta del
    fiscal y del TC en la rama de la súplica y el motivo del juzgado. **Hecho en `fondo`** (filas añadidas;
    nadie las ha cotejado).
12. «Pendiente de revisar», listas 2 y 3: lo de BNG y ERC sí lo sostiene el comunicado; la cita del comunicado
    sobre el fiscal está mal copiada; el comunicado nombra los artículos 18 y 20 de la Constitución.
    **A medias:** BNG y ERC pasan a la lista 3 y los artículos 18 y 20 se apuntan allí, según la revisión
    (sin cotejar con el comunicado aquí). La cita del fiscal, **sin hacer, se publica así**.
13. Peso: lo publicado está a 209 bytes del tope; `fondo`, a 966. Cualquier línea nueva en el núcleo pide
    aligerar antes. **Sin hacer, se publica así**: con lo devuelto, `fondo` queda a 547 bytes del tope.
    Tras 6 y 7: `dist/laligagate.html` 101 917 (quedan 483); `consenso` 95 551 (+48), `licencia`
    99 589 (+16), `compila` 84 797 (igual). Tramos pegado: 5 978 de 6 000; charla + mesa + libro: 16 886 de 16 896.

**Sin revisar por nadie**: las tres líneas nuevas de Fiel y Nodo y los cuatro intercambios recuperados en
`fondo` (punto 5 de «Pendiente de revisar»). El agente de arreglos no llegó a correr.

## Rama local `fondo`: laligagate a fondo (4 de diciembre de 2026, sin publicar)

Rama `fondo`, sacada de `main` (`b1f4942`), sin `push`. No está en `main` ni en el portal. Tres cambios,
un commit cada uno, y este documento.

### Qué cambia

- **Aligerar (kit).** `construir.mjs` aprieta los estilos de `nucleo/plantilla.html` al montar la
  página (`apretarCss`): sin comentarios ni espacios de sobra; lo entrecomillado (`content: '> '`,
  `quotes: '«' '»'`, `[aria-pressed="true"]`) y el espacio de un descendiente se quedan. Gana
  **2 454 bytes en cada página** de los tres destinos (2 336 en la de la red P2P, que luego paga 118
  por el cambio del formulario). Los estilos de cada tipo (`mesa.css`, `tramos.css`) y los del
  anfitrión no se tocan: dos pruebas buscan `.mesa {` y `.casillas {` tal cual. `nucleo/charla.mjs`, sin
  tocar; ningún tope cambia. Prueba nueva en `probar.mjs`.
- **El elenco habla en el recorrido** (`packs/laligagate/contenido.json`). Tres líneas nuevas, como
  lectura:
  - Fiel, en «La llave del fiscal»: «Leo dos plazos: tres días para la súplica; después, cuatro meses
    para Estrasburgo desde la decisión interna definitiva.» (art. 50.3 LOTC; art. 35.1 CEDH)
  - Nodo, en «Quién mueve la historia»: «Una IP compartida es un portal: cada bloqueo lo tapia entero.
    Afinar la puntería es dejar de tapiarlo.» (ronda 3 y fin `ingenieria` del original; Kharitonov)
  - Fiel, en «Qué puerta»: «Leo dos precedentes: Yıldırım contra Turquía (2012) y Kharitonov contra
    Rusia (2020). En los dos, Estrasburgo vio violado el art. 10.» (las dos fichas de HUDOC)
- **Vuelven los cuatro intercambios recortados** (`intercambios.json`, ahora ocho), escritos de nuevo
  (el borrador no está en el repo):
  - «¿Qué pasa si el fiscal no recurre?» (Fiel): «Pasan los tres días y el amparo se archiva. Desde la
    decisión interna definitiva, el art. 35.1 del Convenio da cuatro meses para Estrasburgo.»
  - «¿Qué casos de bloqueo ha visto Estrasburgo?» (Fiel): «Leo dos: Yıldırım contra Turquía (2012) y
    Kharitonov contra Rusia (2020). En los dos vio violado el art. 10; en Kharitonov, por una IP
    compartida.»
  - «¿Ha dicho el Constitucional que los bloqueos son legales?» (Glosa): «Leo que no: inadmitió el
    amparo sin entrar a valorar el fondo.»
  - «¿Qué es la especial trascendencia constitucional?» (Glosa): «Leo el art. 50.1.b: el amparo pasa si
    su contenido justifica una decisión sobre el fondo. Mide si el caso sirve para fijar doctrina, no si
    hubo daño.»
  Sus sugerencias: las dos primeras, en la caja del recorrido (cinco); las dos últimas, en la caja del
  cierre del nivel (tres). El texto literal del original no cambia.
- **Formulario de puntuación en la red P2P.** Salía: `pintaFinal` lo pintaba en cada gran final
  alojado en `/game-assets/` aunque `registro.json` diga `puntuable: false`. Ahora
  `anfitriones/oasis/destino.mjs` lee el registro y pone `puntuable: false` en el contenido de los no
  puntuables; `anfitrion.mjs` no pinta el formulario y dice «En Oasis, este juego no guarda
  puntuaciones.». Un juego fuera del registro (una prueba, un pack nuevo) sigue con formulario. El kit no
  cambia. Prueba nueva en `anfitriones/oasis/probar.mjs`.

### Medido

- `node probar.mjs` → **128 pruebas bien, 0 mal** (126 de `main` y las dos nuevas). Igual tras aplicar
  los mínimos de la revisión.
- La prueba nueva del formulario falla con el `anfitrion.mjs` de `main` («en el gran final no hay
  formulario») y pasa con el nuevo. La página real `dist/oasis/src/games/laligagate/index.html`, en el
  DOM de mentira y alojada (`http://localhost:3000/game-assets/laligagate/index.html`), jugada hasta el
  gran final: con `main`, el formulario en pantalla; con `fondo`, no, y sale la nota.
- Partida de `dist/laligagate.html` en el DOM de mentira (test entero, fiscal › motor › juristas ›
  Estrasburgo, y fiscal › súplica › motor › ingenieros en la red P2P): las tres burbujas nuevas salen
  donde toca; «Han intervenido» dice «42, Glosa, Fiel, Censo, Nodo.»; la caja del fin trae las cinco
  sugerencias; ningún «undefined». Con `ia/guion.mjs`, cada una de las ocho preguntas da su respuesta
  (`trained`) con su agente.
- Bytes (`node construir.mjs`; tope 102 400):

  | Página | `main` | `fondo` | Cambio | Margen |
  |---|---|---|---|---|
  | `dist/laligagate.html` (y `docs/jugar/`) | 102 191 | 101 434 | −757 | 966 |
  | `dist/oasis/src/games/laligagate/index.html` | 87 029 | 86 408 | −621 | 15 992 |
  | `dist/tecous/laligagate.html` | 96 024 | 95 267 | −757 | 7 133 |
  | `dist/licencia.html` (y `docs/jugar/`) | 102 027 | 99 573 | −2 454 | 2 827 |
  | `dist/oasis/src/games/licencia/index.html` | 86 853 | 84 517 | −2 336 | 17 883 |
  | `dist/tecous/licencia.html` | 95 860 | 93 406 | −2 454 | 8 994 |
  | `dist/consenso.html` (y `docs/jugar/`) | 97 957 | 95 503 | −2 454 | 6 897 |
  | `dist/oasis/src/games/consenso/index.html` | 82 712 | 80 376 | −2 336 | 22 024 |
  | `dist/tecous/consenso.html` | 91 790 | 89 336 | −2 454 | 13 064 |
  | `dist/compila.html` (y `docs/jugar/`) | 87 251 | 84 797 | −2 454 | 17 603 |
  | `dist/oasis/src/games/compila/index.html` | 72 086 | 69 750 | −2 336 | 32 650 |
  | `dist/tecous/compila.html` | 81 084 | 78 630 | −2 454 | 23 770 |

  En la página suelta de laligagate: −2 454 de los estilos y +1 697 del pack (tres líneas, cuatro
  intercambios, cuatro sugerencias).

  Tras aplicar los mínimos de la revisión (texto devuelto, dos líneas de Censo y los menores):
  `dist/laligagate.html` (y `docs/jugar/`), **101 853** (margen **547**);
  `dist/oasis/src/games/laligagate/index.html`, 86 827; `dist/tecous/laligagate.html`, 95 686. Las
  demás páginas no cambian.

### Sin comprobar

- **Los estilos apretados no se han visto en un navegador.** Sin Playwright en esta máquina
  (`python3 -c "import playwright"` → `ModuleNotFoundError`) ni Firefox conducido en esta sesión. Lo
  apretado es el mismo CSS sin comentarios ni espacios, y la prueba mira lo entrecomillado; nadie ha
  mirado una página a ojo.
- **Las líneas y los intercambios nuevos no los ha revisado una jurista** ni quien no los escribió:
  van a la lista «Pendiente de revisar» de abajo. Ninguna atribuye motivos o incentivos a una parte con
  nombre.
- El formulario, solo en el DOM de mentira: ni en el simulador de la red P2P ni en un navegador.
- Las líneas de 42 del original que faltaban («Los bloqueos siguen cada jornada. Algo tiene que
  cambiar…» y la escena de «Qué puerta») ya están en el pack (raíl 4). No se ha vuelto a jugar la
  partida en el DOM de mentira ni en un navegador tras devolverlas; solo `node probar.mjs`.

## El pack «laligagate», de tipo tramos (publicado el 4 de diciembre de 2026)

> **Publicado sin validar** el 2026-12-04 por decisión del dueño: nadie lo ha jugado a mano, la revisión por
> quien no lo escribió está aparcada y la lista «Pendiente de revisar» de abajo está sin revisar. No hay jurista
> en el circuito.

Construido en la rama local `tramos` y pasado a `main` el mismo día. «¿Compila? #LaLigaGate»
deja de ser un suelto y pasa a pack: `packs/laligagate/`. Las siete decisiones editoriales (elenco,
quién juega el recorrido, retirar el suelto, nombres y porcentajes con sus avisos, firma, fuentes y
todo en local) se eligieron por delegación del dueño. La séptima (todo en local, sin `push`) la cambió
después el dueño: publicar ya la versión mínima.

### Qué hay

- **El pack.** `packs/laligagate/contenido.json`: tramo 1, un nivel de seis rondas (habla solo 42, que
  afirma y se equivoca; cada ronda trae su réplica y la tercera, la rejilla de 18 webs con «FÚTBOL
  GRATIS» señalada y el cartel «PORTAL TAPIADO»); tramo 2, el recorrido «Elige tu aventura»: juegas
  «tú, con tu web», desde el lado de quien quedó detrás de la IP bloqueada; 3 cruces y 5 finales,
  cada opción y cada fin con su pronóstico. Gran final con la apuesta, las barras y el calendario.
  Elenco de cinco con los ids, nombres, roles y colores de `packs/consenso/`: 42, Glosa, Fiel, Nodo y
  Censo. Glosa y Fiel hablan como lectura («Leo el art. 50.3…»); los números los dice Censo. La firma
  es «una IA generativa». `intercambios.json`: cuatro, uno por cada agente que no es 42.
- **La miniatura** es la del suelto (`git mv` a `packs/laligagate/thumbnail.svg`), sin cambios: el
  rótulo «¿COMPILA? · NIVEL 3» se deja porque sigue siendo el tercer nivel de la serie «¿Compila?».
- **Retirado** `sueltos/laligagate.html`. `sueltos/` queda con su `LEEME.md`, que dice dónde está el
  original: `git show 0d72200:sueltos/laligagate.html`. `copiarSueltos()` no copia nada y la prueba del
  portal sobre los sueltos no tiene nada que mirar; las dos siguen como estaban.
- **Alta en la red P2P**: `anfitriones/oasis/registro.json` (puntuable, `95vh`, textos en es y en).
- **Portal**: la ficha de la portada y la del catálogo pasan a pack de tipo tramos; la tabla de tipos
  de la portada gana la fila «Tramos». README: cuatro juegos, cuatro tipos de pack.
- **Un arreglo en el kit**, visto en Firefox: el `dato` del gran final se pintaba fuera del papel,
  blanco sobre gris claro, y no se leía. Ahora va dentro del papel, como en las rondas
  (`nucleo/tramos-pantalla.mjs`, la misma línea movida; el peso no cambia).

### Medido

- `node probar.mjs` → **126 pruebas bien, 0 mal** (igual que antes del pack: las pruebas que recorren
  `listaPacks()` y el registro de la red P2P lo cubren solas).
- Bytes de cada página (tope 102 400):

  | Página | Bytes | Margen |
  |---|---|---|
  | `dist/laligagate.html` (suelto, y su copia en `docs/jugar/`) | 102 191 | 209 |
  | `dist/oasis/src/games/laligagate/index.html` | 87 029 | 15 371 |
  | `dist/tecous/laligagate.html` | 96 024 | 6 376 |
  | `dist/licencia.html` | 102 027 | 373 |
  | `dist/consenso.html` | 97 957 | 4 443 |
  | `dist/compila.html` | 87 251 | 15 149 |

  El pack (contenido e intercambios, como van en la página) pesa 17 557 bytes: el objetivo eran 17 000.
- **Para caber se recortó el borrador** (19 125 bytes): cuatro de los ocho intercambios («¿Qué pasa si
  el fiscal no recurre?», «¿Qué casos de bloqueo ha visto Estrasburgo?», «¿Ha dicho el Constitucional
  que los bloqueos son legales?» y «¿Qué es la especial trascendencia constitucional?») con sus dos
  sugerencias; la nota de los intercambios; la línea de Fiel en «Qué puerta» y la de Nodo en «Quién
  mueve la historia»; la frase de Censo «Las súplicas del fiscal son escasas y prosperan pocas»; y se
  acortaron `avisoGuion` y el rótulo de hechos de la portada. Las rondas y los textos de los fines,
  enteros. A la opción «Seguir» de la súplica se le dio `corto: "auto del TC"` para «tu ruta».
- **Partidas sin navegador** (DOM de mentira, guion en la carpeta de intercambio de agentes): en el
  destino suelto y en el de la red P2P, el test entero (900 puntos, seis réplicas, la rejilla y su
  cartel) y los cinco finales seguidos con «Probar otro camino» (los puntos se conservan; «tu ruta» y
  la barra elegida cambian con cada final; `pintaFinal` se llama una vez por gran final), y después
  «Volver a jugar» (0 puntos, portada) y otra partida. En la red P2P el formulario sale en cada gran
  final con 900 y se oculta al volver a jugar. Ningún texto pinta «undefined».
- **Firefox sin ventana** (WebDriver BiDi, como `docs/puesta-en-marcha/capturar.mjs`; guion y capturas
  en la carpeta de intercambio de agentes): `dist/laligagate.html` abierta con doble clic (`file://`),
  test entero con teclas (900 puntos, rejilla con su cartel en rojo, réplica), los cinco finales con
  «Probar otro camino», «Volver a jugar» (portada, 0 puntos) y ninguna línea de error en la consola.
  Capturas de portada, rejilla, cierre, elenco, gran final y un cruce con su pronóstico, miradas a ojo.
- **Simulador de la red P2P** (`node anfitriones/oasis/simulador/servidor.mjs --puerto 3117`, apagado
  después): `/games` lista `compila` y `laligagate`; `/game-assets/laligagate/index.html` responde 200
  con su `Content-Security-Policy`, `X-Frame-Options: SAMEORIGIN` y el mismo fichero que `dist/`.
- **Fuentes**: las cinco del pack respondían 200 hoy (comunicado de RootedCON, BOE, dos de HUDOC y el
  Convenio en PDF).

### Sin comprobar

- **Es la versión mínima, sin validar.** La revisión por quien no lo escribió (código y cotejo del texto con el
  original) está aparcada por decisión del dueño: primero se juega y después se revisa lo que falle. Nadie ha
  jugado una partida a mano.
- **El elenco quedó corto por peso.** La decisión fue cinco con oficio; en el recorrido Glosa dice una línea,
  Censo dice los números y Fiel y Nodo solo responden en la caja de preguntas. La página suelta está a 209
  bytes del tope: darles voz pide antes aligerar.
- **En la red P2P va como no puntuable** (`anfitriones/oasis/registro.json`): enviar la puntuación a una red
  de verdad es publicar, y eso pide permiso expreso.

- Nadie la ha jugado con ventana: solo Firefox sin ventana, conducido por teclas sintéticas. Sin probar:
  el ratón, la cámara (gestos y dedos), la voz, el modo claro u oscuro, el foco y el desplazamiento al
  cambiar de vista, otro navegador y un móvil. Las páginas de la red P2P y de la capa legal no se han
  abierto en un navegador. La página de la capa legal no abre en el DOM de
  mentira (le falta `.before`; no viene de este cambio).
- Quedan 209 bytes en la página suelta: cualquier cosa que el kit añada a las páginas de tramos la
  pasa del tope.
- En la red P2P, cada «Probar otro camino» llega a otro gran final y vuelve a pintar el formulario de
  puntuación: sin mirar si eso manda la misma puntuación dos veces.
- El cierre del nivel pinta una lista de preguntas vacía (`cierre.preguntas: []`).
- Lo que se lee raro (del kit, ver el apartado de abajo): «Ver mi puntuación» lleva al recorrido,
  «Otro perfil» lleva al gran final, y la burbuja «Tú» lleva el pronóstico pegado.

### Pendiente de revisar (publicado sin revisar)

**Nada de lo jurídico de este pack lo ha revisado una jurista.** Todo lo que sigue está pendiente de
revisar antes de publicar. Rutas en `contenido.json` (C = raíz; N = `tramos[0].niveles[0]`;
R = `tramos[1].recorridos[0]`).

**1. Frases que atribuyen motivos, incentivos o conductas a partes con nombre**

| Frase literal | Dónde | Qué atribuye y a quién |
|---|---|---|
| «Enfrente, las operadoras, que cumplen sin pelear.» | N.rondas[3].contexto | A las operadoras: que no se oponen en el pleito |
| «Un pleito entre dos que están de acuerdo, con efectos sobre millones que no estaban en la sala.» | N.rondas[3].replica | A LaLiga, Telefónica y las operadoras: un pleito sin contradicción real |
| «La orden es firme, las operadoras cumplen por voluntad propia y el coste lo pagan terceros dispersos.» | R, fin `inercia`, llevas[1] | A las operadoras: cumplir por voluntad propia |
| «A LaLiga le sirve tumbar la emisión, no el portal.» | R, fin `ingenieria`, llevas[0] | A LaLiga: su interés |
| «A los proveedores les sirve no salir en las noticias cada domingo.» | R, fin `ingenieria`, llevas[1] | A los proveedores (sin nombre): su interés de imagen |
| «Hay incentivo en los dos lados.» | R, fin `ingenieria`, llevas[2] | A LaLiga y a los proveedores: incentivo para pactar |
| «Nadie perdió un juicio: se pactó un canal de retirada rápida…» | R, fin `ingenieria`, texto | Un pacto futuro entre partes |
| «Ya no es una asociación hablando por todos» | R, fin `afectado`, texto | A RootedCON: hablar por todos sin daño propio |
| «lo que la asociación no pudo acreditar en 2025» | C.final.dato | A RootedCON: no acreditar el daño |
| «Hay que llegar como víctima directa, no solo como indignado.» | N.rondas[5].leccion | Insinúa que el demandante llega «como indignado» |
| «El fiscal no recurre… RootedCON llama a Estrasburgo en primavera.» | C.final.apuesta | Predice la conducta del Ministerio Fiscal y de RootedCON |
| «Sin súplica. Archivo.» y «Deja pasar el plazo. Archivo. · 97 %» | C.final.calendario[0]; R, paso `fiscal`, opción 1 | Predicen la conducta del Ministerio Fiscal |
| «Creo que la demanda se presenta: 60 %.» | C.final.calendario[1] | Predice la conducta de RootedCON |
| «Ya está. El Constitucional ha avalado los bloqueos de LaLiga.» | N.rondas[0].dice | Falsa a propósito (42 se equivoca); se corrige en la misma ronda |
| «Bueno, pero si no lo admite será porque no se vulneró ningún derecho.» | N.rondas[1].dice | Falsa a propósito: atribuye al TC un motivo que no dio |
| «Tranquilos. RootedCON recurre la inadmisión y a otra cosa.» | N.rondas[4].dice | Falsa a propósito: atribuye a RootedCON una conducta que no puede tener |
| «El fiscal recurre. El Constitucional contesta con un auto breve y mantiene la inadmisión.» | R, paso `suplica`, 42 | Conducta hipotética del Ministerio Fiscal y del TC |
| «porque no vio acreditado el daño a terceros» | N.rondas[3].leccion (y C.final.dato) | Al juzgado: el motivo del auto de marzo de 2025 |
| «La asociación perdió por no acreditar daño y por no importar lo bastante.» | R, paso `juristas`, 42 | A RootedCON: la causa de perder. Texto del original, devuelto al pack en `fondo` (raíl 4) |

**2. Afirmaciones jurídicas o de hecho que ninguna fuente comprobada sostiene** (vienen de la prensa
del 3 dic 2026, sin enlace, o son juicio de quien escribió el nivel)

- Sentencia firme del Juzgado de lo Mercantil n.º 6 de Barcelona de 18 dic 2024; demandan LaLiga y
  Telefónica (portada, N.rondas[3].contexto). Solo prensa; no hay texto judicial enlazable.
- Auto de marzo de 2025 que rechaza las nulidades de Cloudflare y RootedCON «porque no vio acreditado
  el daño a terceros» (portada, N.rondas[3].leccion, R fin `afectado` llevas[0], C.final.dato). Solo
  prensa y la nota de una parte.
- Feb 2025, empiezan los bloqueos; may 2025, RootedCON anuncia amparo (portada). Solo prensa.
- La cita «no apreciar en el mismo la especial trascendencia constitucional» (N.rondas[0].dato).
  Rotulada como prensa del 3 dic 2026 sin enlace; el comunicado cita el art. 50.1.b, y esta frase
  literal no se comprobó.
- «El TC inadmite la inmensa mayoría de los amparos por este motivo, y lo hace sin explicar más»
  (N.rondas[1].leccion). Sin fuente estadística.
- «Compila, pero solo para el artículo 18» / «No distinguió entre artículos» (N.rondas[1], opción 4).
- «Se puede, y se hace cada jornada» (N.rondas[2], opción 4, porqué). Prensa.
- La vía de la nulidad para quien no fue parte (N.rondas[3], opción correcta y su porqué nuevo, en
  `fondo` «No eras parte: aquí quedó la nulidad, no el recurso.»).
- «El Supremo no revisa al Constitucional» y «A Luxemburgo le pregunta un juez, no un particular»
  (N.rondas[4], opciones 3 y 4).
- «Dentro de España, el camino termina aquí» (N.rondas[4].leccion) y «Dentro de España ya no queda juez
  al que preguntar por esta vía» (N.cierre.bloques[1]). Inferencia del art. 50.3; la fuente no lo dice así.
- «No es una cuarta instancia», «puede condenar a España, pero no anula la sentencia» y el porqué nuevo
  «Si hay vulneración, la declara; no anula sentencias» (N.rondas[5], en `fondo`). Doctrina general del TEDH; ninguna fuente
  comprobada lo dice.
- «Hace falta agotar la vía interna, y ya está agotada» (N.rondas[5], opción 4, porqué). El art. 35.1
  CEDH sostiene el requisito; «ya está agotada» depende de que el amparo se archive.
- «Hay que llegar como víctima directa» (N.rondas[5].leccion). Probablemente art. 34 CEDH; no está en
  lo que sostiene la fuente comprobada.
- «Estrasburgo inadmite la mayoría de lo que recibe y tarda años» (R fin `estrasburgo` llevas[0]).
- Todos los porcentajes (97/3, 40/30/30, 15/10/5, 60 %, 45 %, 6 de cada 10, 15 %): juicio de quien
  escribió el nivel. El pack lo dice (Censo en los tres cruces, el intercambio «¿De dónde salen los
  porcentajes?» y la nota del gran final).
- «Las súplicas del fiscal son escasas y prosperan pocas» (R, paso `suplica`, Censo). Texto del original,
  devuelto en `fondo`; sin fuente estadística.

**3. Lo que las fuentes matizan**

- «Providencia de 27 nov 2026»: el comunicado dice «resolución». El art. 50.3 LOTC llama «providencias»
  a las de inadmisión: encaja con la ley; no es literal del comunicado.
- «Solo el Ministerio Fiscal, en súplica»: lo dice el art. 50.3 LOTC (3 días). El comunicado solo dice
  que el fiscal «podría» recurrir. Por eso la ronda 5 y Glosa citan el BOE.
- «Estrasburgo ya condenó bloqueos con daños colaterales» (N.rondas[5].dato): cuadra con las dos
  sentencias (violación del art. 10). En Yıldırım, «collateral censorship» lo dice un tercero
  interviniente (§ 44), no el Tribunal; en Kharitonov el sumario sí habla de «collateral effects» y de
  IP compartida.
- Calendario «mar 2027: vence el plazo de cuatro meses para Estrasburgo» (C.final.calendario[1]): el
  art. 35.1 cuenta cuatro meses «desde la decisión interna definitiva». Si es la providencia de 27 nov
  2026, vence hacia el 27 mar 2027; si es el archivo tras la súplica, en abril de 2027. Sin comprobar.
- «Las iniciativas parlamentarias de BNG y ERC no han dado fruto hasta ahora» (R fin `norma` llevas[0]):
  según la revisión, lo sostiene el comunicado. No se ha vuelto a cotejar aquí.
- Según la revisión, el comunicado nombra los artículos 18 y 20 de la Constitución (cuenta para
  «Compila, pero solo para el artículo 18», N.rondas[1]). No se ha vuelto a cotejar aquí.
- El comunicado no menciona plazo para Estrasburgo, ni Yıldırım, ni Kharitonov, ni el Mercantil 6, ni
  la reforma de 2007: eso se apoya en las otras fuentes o en la prensa.

**4. Fuentes descartadas** (no entran en el pack)

- Sentencia del Juzgado de lo Mercantil n.º 6 de Barcelona de 18 dic 2024 (proc. 1005/2024, según la
  prensa): no hay URL de CENDOJ ni de otra fuente judicial que sirva el texto; el buscador de CENDOJ es
  un formulario sin enlace estable. Solo prensa.
- Auto de marzo de 2025 del mismo juzgado: sin texto judicial accesible. Solo prensa y la nota de una
  de las partes, LaLiga, que es interesada y no es la resolución.
- Nota IRIS sobre Yıldırım (`merlin.obs.coe.int/article/6393`): responde 403. HUDOC ya cubre el caso.
- Documento del Comité de Ministros sobre Kharitonov (`rm.coe.int/…/1680aa8212`): responde 403. HUDOC ya
  cubre el caso.
- Fichas por país del TEDH (Rusia, Turquía): responden 200 pero no se leyeron; las sentencias de HUDOC
  las hacen innecesarias.

**5. Lo nuevo de la rama `fondo`** (sin revisar; ver el primer apartado). Ninguna frase atribuye motivos
o incentivos a una parte con nombre; la tabla 1 solo crece con el texto del original devuelto (raíl 4). Lo que hay que cotejar:

- «Leo dos plazos: tres días para la súplica; después, cuatro meses para Estrasburgo desde la decisión
  interna definitiva.» (R, paso `fiscal`, Fiel). Los tres días, art. 50.3 LOTC; los cuatro meses y «desde
  la decisión interna definitiva», art. 35.1 CEDH. «Después» da por hecho que la decisión definitiva es
  la de este amparo (ver el matiz del calendario, en 3).
- «Una IP compartida es un portal: cada bloqueo lo tapia entero. Afinar la puntería es dejar de
  tapiarlo.» (R, paso `motor`, Nodo). Lo sostienen la ronda 3 y el fin `ingenieria` del original y, para
  la IP compartida, Kharitonov. «Cada bloqueo lo tapia entero» generaliza: no todo bloqueo cae en una IP
  compartida.
- «Leo dos precedentes: Yıldırım contra Turquía (2012) y Kharitonov contra Rusia (2020). En los dos,
  Estrasburgo vio violado el art. 10.» (R, paso `juristas`, Fiel) y el intercambio «¿Qué casos de
  bloqueo ha visto Estrasburgo?», que añade «en Kharitonov, por una IP compartida». Las dos fichas de
  HUDOC del pack; la «violación del art. 10» cuadra con lo cotejado en 3.
- «Pasan los tres días y el amparo se archiva.» (intercambio, Fiel). «Se archiva» viene de la réplica de
  la ronda 5 del original («Si no la usa en plazo, archivo»); el art. 50.3 no lo dice con esa palabra.
- «Leo que no: inadmitió el amparo sin entrar a valorar el fondo.» (intercambio, Glosa). El comunicado
  de RootedCON.
- «Leo el art. 50.1.b: el amparo pasa si su contenido justifica una decisión sobre el fondo. Mide si el
  caso sirve para fijar doctrina, no si hubo daño.» (intercambio, Glosa). La primera frase, art. 50.1.b
  LOTC; la segunda, la ronda 2 del original.

## Publicado: la 0.4.0 (4 de diciembre de 2026)

Pasó a `main` el 4 de diciembre de 2026 desde la rama local `pulido`: versión en `package.json`, `CHANGELOG.md` y el sello del
portal. Lo que trae sobre la 0.3.0:

- **Cuarto tipo de pack, `tramos`**: un juego de preguntas y, detrás, un recorrido, en una partida.
- **Pack `laligagate`**: «¿Compila? #LaLigaGate» deja de ser página suelta; con el texto del original
  recuperado y los menores de la revisión (apartado «Raíles»), y los raíles 6 y 7 hechos.
- **Página aligerada**: los estilos de la plantilla van apretados, 2 454 bytes menos en cada página.
- **Medido**: `node probar.mjs` → 129 bien, 0 mal.
- **Sigue publicado sin validar**: nadie ha jugado #LaLigaGate entero a mano ni lo ha revisado una jurista;
  el portal lo avisa en su ficha.

## Publicado: la 0.3.0 (4 de diciembre de 2026)

`main` en GitHub y el portal en Pages (`https://alephscriptorium-eng.github.io/ENYE_SDK/`) llevan desde hoy:

- **Cuatro juegos y tres tipos de pack**: test («¿Compila?»), recorridos («Fabricando consenso») y deslinde
  («Licenciando el consenso», doce cartas, con acta descargable). Más el suelto #LaLigaGate.
- **Portal nuevo**: portada con el estado del día y sin nombres de producto; catálogo; y la puesta en marcha
  convertida en guía (periféricos, conexiones, voces de 42, presets por tipo de juego, protocolo y «por pedir»).
- **Medido antes de subir**: `node probar.mjs` → 119 bien, 0 mal. Las ocho páginas principales del portal
  responden. Partida entera de «Licenciando» con teclado en Firefox sin ventana (dos veces, por otra sesión).
- **Subido sin comprobar a mano**: «¿Compila?» y «Fabricando consenso» tras el nuevo empaquetado (comparados
  solo con un DOM de mentira: mismas pantallas). Nadie ha jugado ninguno de los tres con ventana. Si algo
  falla en los dos primeros, lo publicado antes es `d678578`.
- **Sigue abierto**: el tabulador al final de «Licenciando»; 42 con modelo local afirma de más y, medido hoy,
  se apoya en el intercambio equivocado («¿Qué licencia me recomiendas?» → respondió sobre los tutoriales) y no
  tiene intercambio para «¿De quién es lo que escribe una IA?»; la sala limpia del puente; los cuatro documentos
  de `docs/licenciando/`, con aviso en cabecera y sin poner al día; quedan 373 bytes en `dist/licencia.html`.
- **Por pedir** (lista en `docs/puesta-en-marcha/esquemas.md`, apartado 7): el mando de preset, la página de
  comprobación, la skill del agente dentro del repo, el plugin del acta y la capa legal con el producto real.

## El cuarto tipo de pack, «tramos» (4 de diciembre de 2026)

Sin publicar: rama local `tramos`. Un pack `"tipo": "tramos"` encadena en una partida un juego de
preguntas y un recorrido (cualquier lista de tramos `juego` y `recorridos`). El primer pack de este
tipo es `packs/laligagate/` (apartado de arriba).

- **Qué hay.** Motor `nucleo/tramos.mjs` (crea `motor.mjs` y `recorrido.mjs` sin tocarlos, delega y
  reenvía avisos), pantalla `nucleo/tramos-pantalla.mjs` (monta `pantallas.mjs` y `escenario.mjs`,
  cada una con la fachada de su motor; pinta la rejilla de una ronda, los puntos en el marcador del
  recorrido y el gran final), estilos `nucleo/tramos.css`, `revisarTramos` en `nucleo/contenido.mjs`
  y el tipo en `construir.mjs`. Nuevo en el juego de preguntas: `ronda.replica` (cuesta 89 bytes a
  cada página de «¿Compila?»). Pack de prueba en `pruebas/mini-tramos.mjs`.
- **Medido.** `node probar.mjs` → 126 bien, 0 mal (seis pruebas nuevas en «Tramos» y una en las de la
  red P2P: el formulario de puntuación sale en el gran final y no antes). Lo nuevo pegado pesa 5 962
  bytes (presupuesto 6 000). Una página suelta de tramos sin pack pesa 84 612: quedan 17 788 bytes
  para contenido e intercambios.
- **Sin comprobar.** Nadie la ha abierto en un navegador: solo el DOM de mentira (destinos suelto y
  red P2P) y el análisis de sintaxis de las tres páginas. Voz y gestos, sin probar en un recorrido
  alojado. Lo que se sabe que se lee raro: el botón del último recuento dice «Ver mi puntuación» y
  lleva al recorrido; el fin del recorrido ofrece «Otro perfil» y lleva al gran final; lo que dices
  en un paso («Tú») lleva el pronóstico pegado, «… · 97 %».

## La rebanada jugable del juego 3 (4 de diciembre de 2026)

Rama `licencia`. Se juega de principio a fin: `dist/licencia.html` (doble clic) o `node servir.mjs`.

- **Qué hay.** Pack `packs/licencia/` con tres cartas (1 `LICENSE.md`, de decisión; 2 `package.json`,
  de hecho; 8 «lo que escribe una IA», de hecho en la niebla), el elenco, el papel y 13 intercambios.
  Pantalla `nucleo/mesa.mjs`, montaje del acta `nucleo/libro.mjs`, lo común con los recorridos en
  `nucleo/charla.mjs`. Ficha en `docs/catalogo.html` y en la portada.
- **Medido.** `node probar.mjs` → 118 bien, 0 mal. `dist/licencia.html` pesa 94 594 bytes de 102 400.
  Abierta con Firefox sin ventana y conducida con las intenciones: mesa, carta, fallo, sellada, niebla,
  elección, decisión, sello y fin se pintan; el acta sale con sus asientos y sus huellas.
- **Pendiente de comprobar a mano.** Nadie la ha jugado con teclado y ratón en un navegador con
  ventana. Voz y gestos, sin probar. La descarga del acta, sin pulsar. El foco y el desplazamiento.
- **Cambio en lo común, pendiente de una segunda mirada.** `escenario.mjs` usa ahora `charla.mjs` y
  `empaquetar` adelgaza todas las páginas. Comparado contra lo anterior con un DOM de mentira: 745
  pantallas de «Fabricando consenso» y 119 de «¿Compila?» idénticas byte a byte, y la misma captura de
  portada. No cubre foco, desplazamiento, voz ni gestos. Riesgo estimado de que algo visible haya
  cambiado en los dos juegos publicados: bajo (menos de un 3 %), y de haberlo estaría en el orden de
  foco al cambiar de paso. No está publicado: nada sube sin `push`.
- **42 con un modelo local, una pregunta.** `OLLAMA_MODEL=qwen3.5:4b node servir.mjs --puerto 3011` y
  `POST /42` con el pack `licencia`: responde el modelo (`source: model`), con el intercambio más
  cercano como contexto, y devuelve la pregunta en vez de elegir (la `presentacion` del pack). Pendiente:
  verlo desde el botón de la página, con ventana. Y dos frases de esa respuesta dicen de más («lleva una
  protesta», «la sección 7 permite quitarlas»): un modelo pequeño resume y afirma; no está corregido.
- **La capa legal junto a 42 (simulada).** Destino `anfitriones/tecous/destino.mjs`: una página más por
  pack en `dist/tecous/` (la de licencia, 88 570 bytes), con la cola simulada, una franja con el
  documento cargado y su `snapshotId` en el asiento de cierre (opción genérica `alCerrar` del libro).
  Pendiente: verla en un navegador; jugar una partida entera en esa página; decidir si compila y
  consenso deben tener página aquí (sin acta, la capa no llega a ningún sitio). La prueba de sintaxis de
  las páginas construidas no mira `dist/tecous/`. El presupuesto de pantalla y montaje (16 896) está a
  10 bytes del tope.
- **Pendiente de decisión de quien lleva el proyecto: la «sala limpia».** `anfitriones/tecous/LEEME.md`
  dice que el puente se escribió sin mirar el código del proveedor. Solo consta por esa nota. Los
  metadatos dicen que una copia de lo que publica ese proveedor se guardó en el disco, fuera del repo,
  minutos antes de que el puente entrara en git (3 de diciembre: copia a las 23:13–23:19, puente a las
  23:29). Eso no prueba que se mirase, pero tampoco deja demostrar que no. Por eso el pack ya no lo
  afirma como hecho: dice «la nota de esa carpeta dice que…». La carta 11 del juego es este caso real.
  Riesgo estimado de que el puente contenga algo tomado del código ajeno: bajo (en torno a un 5 %): su
  forma coincide con la documentación pública citada en el LEEME. Lo que lo cerraría es que una
  persona lea las notas de esa copia (no el código) y diga qué se examinó.
- **Comprobado el 4 de diciembre:** el alojamiento de código marca este repositorio como licencia no
  declarada (`NOASSERTION`), y `LICENSE.md` no contiene el texto de la GPL: remite a él.
- **El pack entero: doce cartas (la 7 se desdobla en 7 y 7b).** Cuatro voces por carta de decisión;
  la revisión acepta de 1 a 4 consecuencias. `dist/licencia.html` pesa 102 027 bytes: 373 de margen
  bajo el tope. Cualquier frase más obliga a recortar. 10 intercambios (de 21).
- **Pendiente: el tabulador en «Partida cerrada».** Con teclado, Tab se queda entre «Descargar el acta»
  y «Fuentes»: no se llega a la caja de preguntas ni a «Otra partida». Con ratón funciona. Visto con
  Firefox sin ventana y teclas de verdad; en «Fabricando consenso» el mismo final tabula bien. Causa sin
  encontrar en `nucleo/mesa.mjs`.
- **Pendiente: en `dist/tecous/` no sale el interruptor «Dedos»** (se quitó para caber).
- **Pendiente de una persona: contenido de las cartas nuevas.** Zona de la carta 7 (los textos aún no
  tienen licencia escrita: ¿libre o niebla?); frases que se acercan a dictamen (Glosa en la 6 y en la
  11; Eco en la 10, sin comprobar); que ninguna opción de la 10 suene a la buena.
- **Lo jurídico.** Los textos los escribió una IA generativa. Las frases sobre la GPL (§7), SPDX y el
  artículo 5 de la Ley de Propiedad Intelectual se contrastaron con sus textos, no con una jurista.
- **Pendiente, anotado en la revisión.** Cargar al empezar un acta descargada (`cargarRegistro` ya
  existe): hoy la historia de una obra solo dura mientras no se recarga la página. Rotar el orden de las
  opciones de una decisión entre partidas (la tecla 1 es la más fácil de pulsar). Que el «original» del
  papel lleve las cláusulas elegidas en su sitio, y no debajo como lista. En el pack entero, cuatro
  personajes por carta de decisión en vez de siete, por peso y porque se lee mejor.
- **Faltan.** (Las ocho cartas que faltaban aquí ya están: ver «El pack entero», más arriba.) La capa
  legal de verdad, el plugin de enviar y recibir, y ver con ventana el modelo local detrás de 42.

## El contrato del juego 3, «Licenciando el consenso» (4 de diciembre de 2026)

Rama `licencia`. Está **solo el contrato**, para que lo revise otra persona antes de seguir.

- **Qué hay.** Tres piezas sin DOM, probadas:
  - El tipo de pack `"tipo": "deslinde"` como datos: `revisarDeslinde` en `nucleo/contenido.mjs` (el
    esquema, campo a campo, está en su comentario) y `tipoDe` en `construir.mjs`, que lo reconoce.
  - El motor, `nucleo/deslinde.mjs`: cinco actos (Inventario, Deslinde, La elección, Papel, Sello), con
    las intenciones de siempre. La niebla la anda `nucleo/recorrido.mjs`, sin tocarlo. Por cada hecho
    que hay que dejar escrito avisa con un asiento; no escribe en el acta.
  - El acta, `nucleo/acta.mjs`: registro al que solo se añade, con alta, reemplazo, lápida, fusión,
    conflictos, lo vigente, exportar y cargar. Huellas SHA-256 con WebCrypto. No nombra productos ni
    identidades, y vale también para un test o un recorrido.
  - Cómo encajan las tres dinámicas y cuánto pesa cada cosa: `ARQUITECTURA.md`, «Las tres dinámicas,
    una línea».
- **Qué no hay.** Ni pack (`packs/licencia/`), ni pantalla, ni montaje del motor con el acta, ni la
  entrada en `POR_TIPO`: `construir.mjs` se niega a construir un pack de deslinde. Tampoco nada de
  redes, firmas, subir o bajar. `dist/`, `docs/jugar/` y el catálogo están como estaban.
- **Comprobado.** `node probar.mjs`: «105 pruebas bien, 0 mal» (las 88 de antes y 17 nuevas).
  `node construir.mjs` deja `dist/` igual, byte a byte (`git status` no enseña cambios allí).
- **Sin comprobar.**
  - Nada se ha jugado: no hay pantalla. Teclado, gestos y voz sobre el deslinde solo se han probado
    llamando a las intenciones.
  - WebCrypto en un navegador. Las huellas se han calculado en Node 24. `crypto.subtle` pide un
    contexto seguro: falta ver que existe al abrir la página con doble clic (`file://`).
  - Que el pack de once cartas quepa. Con una pantalla como las que hay, le quedarían unos 21 000
    bytes en la página suelta (ver los pesos en `ARQUITECTURA.md`).
  - El pack de ejemplo de las pruebas tiene tres cartas. Con más de cuatro en el mazo solo se ven las
    cuatro primeras: probado por construcción, no con un pack real.
  - Encadenar tramos de tipos distintos en un pack (lo que pediría convertir `sueltos/laligagate.html`)
    es una propuesta escrita en `ARQUITECTURA.md`, sin código. `pantallas.mjs` y `escenario.mjs` no se
    han leído enteros para ese análisis: que puedan convivir en una página está sin mirar.
  - Decisiones que tomó quien escribió el contrato y nadie ha confirmado: están en el informe de
    entrega y, las de datos, en los comentarios de cada módulo.

## Novedades de la 0.2.0 (3 de diciembre de 2026)

- **Tipo de pack nuevo, `"tipo": "recorridos"`**: no hay aciertos ni puntos. Se elige un perfil, un
  elenco de agentes con guion habla línea a línea, y cada paso ofrece hasta cuatro caminos. Motor en
  `nucleo/recorrido.mjs`, pantallas en `nucleo/escenario.mjs`, revisión en `nucleo/contenido.mjs`
  (`revisarRecorridos`). Las intenciones y las entradas no se han tocado. «¿Compila?» sigue igual.
- **Pack `packs/consenso/` («Fabricando consenso»)**: demostración de Aleph Scriptorium para redes
  P2P y cuerpo legal. Cuatro personas (tienda, SaaS, ayuntamiento, fundación) conocen a ocho agentes
  (42, Glosa, Llana, Trazo, Fiel, Eco, Nodo, Censo) y fabrican con ellos un acuerdo en tres capas.
  25 pasos. Guion en afirmativo, sin adversativas. Cada intercambio dice qué agente responde.
- **Un externo más, del tipo «capa legal» (p. ej. TECOUS)**: un producto que pone iconos, resumen y
  original sobre un texto legal y registra la aceptación. Lo suyo vive en `anfitriones/tecous/`: su
  interfaz pública resumida, un puente sobre ella y un simulador. El kit y los packs no lo nombran.
- **`sueltos/`**: juegos que aún no son packs, guardados tal cual. Hoy, «¿Compila? #LaLigaGate».
- **Portal**: portada con una ficha por juego, `docs/catalogo.html` y selector de claro y oscuro
  (`docs/tema.css`, `docs/tema.js`; el oscuro es el negativo de la piel fanzine).
- **Comprobado**: `node probar.mjs`, todo bien. Las URLs de las fuentes de «Fabricando consenso» respondían.
- **Sin comprobar**: el contenido legal de «Fabricando consenso» lo escribió Claude y nadie con formación
  jurídica lo ha revisado. Gestos y voz sobre recorridos, sin probar. El puente con la capa legal no
  se ha probado con el producto real ni está montado en ninguna página. El portal nuevo y el tema
  oscuro no tienen prueba de navegador. La publicación de acuerdos y firmas en la red P2P que cuenta el guion es maqueta: no está
  construida. La página suelta de «Fabricando consenso» roza los 100 KB.

## Dónde estamos

| Paso | Qué | Estado |
|---|---|---|
| 0 | Plan y medidas a salvo | Hecho |
| 1 | ñ suelto: núcleo, doble clic, 42 en la página | Hecho |
| 2 | Movimiento sin modelo | Hecho. Falta probarlo con una mano de verdad |
| 3 | Manos y voz | Escrito y probado sin cámara. **Falta la prueba de verdad**: `pruebas/MANUAL.md` |
| 4 | Artefacto con Claude detrás | Pendiente. No espera a nadie |
| 5 | Repo y Pages | Hecho: repo público y portal en Pages desde `/docs` (0.3.0 el 4 de diciembre) |

Qué es cada paso y cuándo se da por hecho: [`PLAN.md`](PLAN.md), apartado 6.

## Qué hay aquí hoy

Desde la 0.2.0 y la 0.3.0 hay además dos tipos de pack más (recorridos y deslinde), el acta y la capa legal
simulada: están en los apartados de arriba. Lo que sigue describe el primer juego y la base del kit.

El juego «¿Compila?» separado en núcleo, entradas, voces de 42 y anfitriones, y construido para dos
sitios: `dist/compila.html` (se abre con doble clic) y `dist/oasis/src/games/compila/` (lo que iría
a Oasis). Se maneja con teclado y ratón y con tres interruptores que nacen apagados: «Agitar» (movimiento
ante la cámara, sin modelo), «Dedos» (MediaPipe) y «Voz». El de Oasis solo lleva «Agitar», y su
simulador tiene dos perfiles: lo que hay hoy (upstream y O_SDK) y la propuesta. El simulador
de Oasis, sus perfiles y el camino a upstream vinieron enteros y viven en `anfitriones/oasis/`: el kit
no depende de esa carpeta.

## Cómo comprobarlo

```
$ node construir.mjs
suelto  dist/compila.html · 12 rondas · 89683 bytes
oasis   dist/oasis/src/games/compila/index.html · 12 rondas · 73149 bytes

$ node probar.mjs
76 pruebas bien, 0 mal.

$ node anfitriones/oasis/probar.mjs
24 pruebas bien, 0 mal.
```

Salidas del 3 de diciembre de 2026, tras apartar Oasis y dar la voz de Ollama a `servir.mjs`, con
Node 22.14 en macOS. Las 76 son 52 del kit y las 24 de Oasis, que `probar.mjs` corre detrás.

Las dos de Python **no se han vuelto a pasar tras apartar Oasis** (en el Mac no hay Playwright). Lo
último medido es de antes, ese mismo día, en Linux con Chromium 158 sin cabeza:

```
$ python3 pruebas/navegador.py
89 comprobaciones bien, 0 mal.

$ python3 medidas/medir.py --comprobar
60 casillas coinciden con resultado.json, 0 cambian.
```

## Qué cambió respecto a `oasis-sim`

Lo que hace distinto el juego, además de estar partido en piezas:

- **42 responde en todas partes.** Antes la caja de 42 solo salía dentro de Oasis y siempre llamaba a
  la red. Ahora sale siempre y responde el guion de la página. Dentro de Oasis hay un segundo botón,
  «Preguntar al 42 de este nodo», que es el único que llama a la red.
- **Enter sigue.** Fuera de un botón o de un campo, Enter hace lo que el botón naranja de la pantalla.
- **El juego suelto guarda la mejor marca** en el navegador y dice que no sale de él.
- **Marcar y sellar existen**: los usa la cámara y los usará la voz.
- **Hay un interruptor «Agitar»** en la barra, apagado al nacer. Encendido, abre un visor en la esquina
  con cuatro zonas. Agitar la mano en una marca esa opción; seguir agitando la sella; parar la suelta.
  Con la ronda resuelta, o fuera de una ronda, agitar es seguir. Tras cada acción hay que bajar la mano.
- **El simulador** gana `--estado <carpeta>` y los tipos `.mjs`, `.wasm` y `.task`. `/assets/` ya solo
  sirve `sim.css`. (Ganó también `/libre/…`; desde que Oasis va aparte, eso es `servir.mjs`.)
- **La página de Oasis pesa 73 KB**, antes 42: lleva dentro los intercambios, el guion y la cámara.
- `revisar` exige además que el pack tenga título.

Y con el paso 3:

- **«Dedos»**: de uno a cuatro dedos en alto marcan, el puño sella, el pulgar arriba sigue, quitar la
  mano suelta. El motor (MediaPipe 1.2.3, 15 MB) está en `terceros/mediapipe/` y se pide al encender;
  el modelo se trae una vez con `node terceros/traer-modelo.mjs`. Pide página servida: con doble clic
  lo explica y no enciende.
- **«Voz»**: «uno» a «cuatro», «sello», «suelta», «siguiente» y «pregunta…». Si el navegador reconoce
  en el equipo se le pide así; si no, avisa de que el audio sale y no escucha sin un sí.
- **Que no haya cámara es un caso normal.** Sin cámara, sin permiso, ocupada o desenchufada a media
  partida: cada caso tiene su frase y el juego sigue con el teclado.
- **Modo de ajuste**: con `?ajuste` en la dirección el visor enseña sus números y deja copiar un
  registro; cualquier umbral se cambia ahí mismo (`?ajuste&tMarca=800`).
- **Una entrada de cámara apaga a la otra.** Las intenciones ganan una lectura, `marcada()`.
- **La palma abierta no suelta**, contra lo que decía el plan: chocaba con «cuatro dedos».
- **La página lleva el código sin las líneas de comentario**: las explicaciones se quedan en el repo.
- **La CSP propia de la página suelta queda para después** de ver MediaPipe funcionando: ponerla a
  ciegas podía tumbar la prueba de mañana por algo ajeno a las manos.

## Oasis, aparte

La pregunta era si ñ es una unidad que no depende de Oasis. Medido el 3 de diciembre: **no lo era del
todo**. El núcleo y la página suelta sí, pero `probar.mjs` importaba de `anfitriones/oasis/` y del
simulador (sin esa carpeta no arrancaba), `construir.mjs` llevaba el destino de Oasis escrito dentro,
la «web servida» nuestra era una ruta del simulador de Oasis (`/libre`), el 42 de servidor se
presentaba al modelo como «asistente de un nodo de Oasis», y el pack decía en la portada de la página
suelta «42 es la IA de Oasis».

Qué se hizo:

- **Todo lo de Oasis, en `anfitriones/oasis/`**: el anfitrión (`anfitrion.mjs`, `anfitrion.html`), el
  simulador (`simulador/`), sus pruebas (`probar.mjs`) y `destino.mjs`, la única puerta con el kit.
- **`construir.mjs` y `probar.mjs` descubren a los ajenos** por esos dos ficheros, sin nombrarlos.
- **`servir.mjs`**: la web servida es nuestra (`http://localhost:3000/compila.html`). El simulador ya
  no tiene `/libre`.
- **El pack no nombra a Oasis.** El aviso de la portada dice «En este juego las frases de 42 son un
  guion escrito de antemano, no un modelo.». La frase «42 es la IA de Oasis…» la pone el destino de
  Oasis, y su página la sigue llevando igual. La ficha de Escuela sale idéntica (`diff` sin salida).
- **El 42 de servidor no sabe dónde corre**: la presentación de Oasis se la da el simulador.
- **`lean/` va con el pack** (`packs/compila/lean/`): son los ejemplos del nivel 1, no algo de Oasis.
- **Tres pruebas guardan la frontera**: ningún fichero nuestro importa de un anfitrión ajeno ni lo
  nombra en su código; la página suelta y los packs no lo nombran; y una copia del repo sin esas
  carpetas construye y pasa sus pruebas. Las dos primeras se han visto fallar a propósito (un `import`
  de `perfiles.mjs` en `servir.mjs`; «Oasis» en el lema del pack) y volver a verde al deshacerlo.

Lo que queda de Oasis fuera de su carpeta, y por qué: los documentos (que cuentan de dónde viene ñ),
comentarios de procedencia en `ia/guion.mjs`, las tres columnas de Oasis en `medidas/` y las partes de
`pruebas/navegador.py` que entran en su simulador (se saltan si la carpeta no está). La forma de las
respuestas de 42 (`source: 'trained' | 'closest' | …`) se heredó de Oasis y se queda como contrato propio.

La voz de Ollama, que solo montaba el simulador de Oasis, la monta ya `servir.mjs` (ver la bitácora).
Queda una cosa menor: `dist/oasis/` sale junto a lo nuestro en `dist/`.

## Siguiente movimiento

**La prueba con cámara de verdad.** Está preparada: `node pruebas/listo.mjs` dice qué falta y
[`pruebas/MANUAL.md`](pruebas/MANUAL.md) es la guía, media hora. De ahí salen los números buenos
de `MOVIMIENTO` y `MANOS`, que hoy son los primeros que se pusieron.

Después, o mientras tanto: el paso 4, que no espera a nadie.

## Para subirlo

El repo está preparado para que otro equipo lo baje, lo arranque y juegue: `README.md` (preparar,
configurar, jugar), `ARQUITECTURA.md` (el diseño), `package.json` (solo guiones, sin dependencias),
`.gitattributes`, y un `.gitignore` que deja fuera el modelo de gestos. `dist/` va dentro: se juega
con doble clic nada más bajarlo. En los documentos no queda ningún nombre propio ni ruta de esta máquina.

Hecho el 3 de diciembre: licencia (`LICENSE.md`, la del scriptorium), nombre (Ñ_SDK; en GitHub,
`ENYE_SDK`), `git init` en `main` y el primer commit.

El repo está en GitHub como `alephscriptorium-eng/ENYE_SDK`, **público**, con la descripción en Ñ.
GitHub no admite la ñ en el nombre; en todo lo demás se escribe Ñ_SDK. Subido el 3 de diciembre.

**GitHub Pages, sin compilar.** Activado el 3 de diciembre desde la carpeta `/docs` de `main`. El
portal es esa carpeta: `docs/index.html` (portada), `docs/jugar/compila.html` (la página suelta, que
`construir.mjs` copia ahí y una prueba vigila) y `docs/puesta-en-marcha/` (los esquemas).
Desde el 4 de diciembre hay además `docs/licenciando/`, en la rama `docs/licenciando` y sin subir: el
plan del juego 3, «Licenciando el consenso», en cuatro documentos (`juego`, `construccion`, `acta` y
`comprobaciones`, cada uno en `.md` y `.html`) y con una puerta en la portada. Es solo el plan: no hay
nada construido, ni pack, ni tipo de juego, ni entrada en el catálogo.
`docs/.nojekyll` evita que Pages lo pase por Jekyll. Está en
`https://alephscriptorium-eng.github.io/ENYE_SDK/`. Allí no van «Dedos» (ni el motor ni el modelo
están en el portal) ni el 42 con modelo (es de `localhost`).

**En el índice del ecosistema.** Pull request abierto:
<https://github.com/alephscriptorium-eng/scriptorium/pull/1>. Propone el submódulo `codebase/ñ-sdk`
(pin `f1e22ba`), la fila del mapa de letras y la de `plan/MUNDOS.md`. No se ha aprobado ni
fusionado: eso es de su custodio, y el gitlink pide su GO.

Y para entrar del todo en el ecosistema (paso 5): el método como paquete
(`@alephscript/skills-scriptorium`, que pide instalar del registry), el portal en `docs/` y el alta
como submódulo en `scriptorium/codebase`.

Antes de hacerlo público, mirar dos cosas: `notas/fun-with-cv.md` (notas propias sobre material de
mecenas) y que el fichero mayor, el motor de manos, pesa 14,7 MB (GitHub admite hasta 100).

## Esperando

| Qué | De quién | Para |
|---|---|---|
| Activar GitHub Pages (rama `main`, raíz). Ver «Para subirlo» | Quien mantiene el repo | Que el equipo lo pruebe en el navegador |
| Revisar el pull request del índice `scriptorium` | Su custodio | Que Ñ conste en el mapa de mundos |
| Pasar la guía `pruebas/MANUAL.md` con cámara, micrófono y el modelo bajado | Quien mantiene el repo | Cerrar los pasos 2 y 3 |

## Sin comprobar

- **GitHub Pages.** La portada y sus enlaces están probados en local (hay una prueba). Que Pages la
  sirva bien, que el juego funcione allí con cámara y que la sonda dé lo esperado, sin medir: Pages
  no está activado todavía.
- **El permiso de «Fun With Computer Vision».** Consta por lo que cuenta quien mantiene el repo (un
  mensaje del autor en su Discord). Aquí no hay copia.

- **El plan del juego 3.** `docs/licenciando/` es un plan sin construir. Sus cuatro páginas se han mirado en captura (Firefox sin ventana), pero no se han
  probado a mano en un navegador, y nada de lo jurídico lo ha revisado una jurista. Lo que el plan afirma y
  nadie ha medido está en `docs/licenciando/comprobaciones.md`, apartado «Sin comprobar».
- **El plan del canvas de puesta en marcha.** Solo existen sus esquemas (`docs/puesta-en-marcha/`).
  No hay página que compruebe nada, ni catálogo, ni la ruta de servicios en `servir.mjs`.
- **Los esquemas en un navegador de verdad.** Se han mirado tres de las capturas; la página no se ha
  abierto a mano ni en móvil, y el artefacto de claude.ai no se ha visto tras cambiarle la piel.

- **O_SDK 1.3.8, más allá de tres piezas.** Con el perfil «upstream» se han comparado la política de
  `/game-assets` (idéntica: un guion da `true`), la de las páginas y el control de peticiones, leídas
  en `main` de O_SDK (22a965f7). El resto de lo que imita el simulador (rutas de juegos, catálogo,
  salón de la fama, página de 42) sigue leído solo en upstream 1.4.3. Un detalle visto y sin tocar:
  en 1.3.8 solo `GET` pasa sin origen; el simulador deja pasar también `HEAD`.
- **La versión del pub, en vivo.** Que `pub.escrivivir.co` corre Oasis 1.3.8 sale del `CHANGELOG.md`
  de O_SDK (WP-O147, 25 de octubre). El pub responde, pero no publica su versión en ninguna dirección
  que se haya probado.
- **El botón «Preguntar al modelo de este equipo», en un navegador.** La ruta `/42` y la voz están
  probadas desde Node y con `curl`, contra un Ollama de mentira. Nadie ha visto salir el botón en la
  página ni ha pulsado en él. `pruebas/navegador.py` ya lo mira (`modelo_local`, once comprobaciones,
  y una más en `libre`), pero esa prueba está escrita y sin ejecutar, como el resto del fichero desde
  que Oasis va aparte. De ella solo se ha ejercitado lo que no pide navegador: su Ollama de mentira y
  el arranque de `servir.mjs` con modelo. Si al pasarla sale otra cuenta que 94 (las 89 de antes, más
  estas 12, menos las 7 del perfil «fork» retirado), hay que mirar por qué. Tampoco se ha usado un Ollama de verdad: en el Mac no está instalado.

- **Las pruebas de navegador y la sonda, tras apartar Oasis.** `pruebas/navegador.py` y
  `medidas/medir.py` se han retocado a ciegas para arrancar `servir.mjs` y el simulador en su sitio
  nuevo: compilan (`python3 -m py_compile`), pero no se han ejecutado. Hay que pasarlas donde haya
  Playwright antes de fiarse de ellas. Las direcciones que usan (`/compila.html`,
  `/terceros/mediapipe/…`, `/games/compila`) sí responden: comprobado con `curl` contra los dos servidores.

- **Nadie lo ha abierto todavía con sus manos.** Todo lo de arriba es un navegador automático.
  Falta el doble clic de verdad en el Mac, y Safari y Firefox.
- **El movimiento con una mano de verdad.** Se ha probado con una mancha clara sobre fondo gris. No se
  sabe cómo va con una mano, con poca luz, con alguien pasando por detrás o con la cámara de un
  portátil que ajusta la exposición. Los umbrales y los tiempos son los primeros que se pusieron.
- **El aviso real de permisos** de cámara y micrófono. Se midió con dispositivos simulados y permiso
  automático: se sabe lo que deja la plataforma, no lo que ve la persona.
- **GitHub Pages.** No medido.
- **La voz de verdad.** Probada con un reconocedor de mentira que entrega frases ya hechas. No se ha
  reconocido ninguna voz, ni se sabe si el castellano en local está disponible en el Mac.
- **Tres de los cuatro fallos de cámara.** Solo «no hay cámara» se ha provocado. Sin permiso, ocupada y
  desenchufada están escritos y sin provocar: bloque D de la guía.
- **MediaPipe en marcha.** De la entrada de manos está probado lo que no necesita modelo: contar dedos
  y decidir con puntos de mentira, que la biblioteca se importa, que el binario compila en Chromium
  158 y que sin modelo lo dice. Reconocer una mano no se ha hecho nunca: falta el modelo, cuyo tamaño
  y licencia siguen sin mirar. La interfaz de la 1.2.3 se leyó en sus tipos y casa con la que se usa.
- **La dirección del modelo.** `traer-modelo.mjs` prueba dos; ninguna se pudo abrir desde aquí.
- **El artefacto.** `sample`, `tts` y `dictation` están leídas en su guía, no ejercitadas.
  WebAssembly dentro de un artefacto, sin medir.
- **Oasis de verdad.** Nada se ha probado en uno: ni la cámara dentro de su marco, ni el bloqueo del
  formulario de puntos en 1.4.3.
- **El nombre del repo.** Que GitHub cambie la ñ por un guion sale de terceros, no de haberlo creado.
- **Las miniaturas entregadas no son byte a byte las del origen.** Al dejar los ficheros en el Mac, la
  plataforma de Claude añade a las imágenes SVG un manifiesto de procedencia (C2PA): `thumbnail.svg`
  pesa 8,9 KB en vez de 1,1. Se ve igual. Para un PR a upstream quizá convenga la limpia, que está en
  `m_sdk/oasis-sim` solo si aquella entrega no pasó por lo mismo: sin mirar.
- **Heredado de `oasis-sim`.** Los ejemplos de Lean del nivel 1 no se han compilado. Ollama, solo
  contra un servidor falso. La ficha de Escuela no se ha cargado en ningún sitio.

## Cómo retomar

Para una sesión nueva o un agente que no estuvo aquí.

1. Lee [`AGENTS.md`](AGENTS.md) y [`PLAN.md`](PLAN.md).
2. Mide: `node construir.mjs && node probar.mjs`. Con Playwright, también `python3 pruebas/navegador.py`.
3. Mira la tabla de arriba y empieza por el primer paso que no esté hecho.
4. Al cerrar: pruebas en verde, una línea en la bitácora con el comando y su salida, y la tabla al día.

## Bitácora

- **2026-12-04 · 0.3.0 publicada.** Portal nuevo, puesta en marcha como guía, pack `licencia` entero y capa
  legal simulada, en `main` y en Pages. `node probar.mjs` → 119 bien, 0 mal. Subido sin partida a mano de los
  dos juegos anteriores: ver «Publicado: la 0.3.0».

- **2026-12-04 · El plan del juego 3, en `docs/licenciando/`.** Solo documentos, nada de código del
  kit: `juego`, `construccion`, `acta` (qué mensajes hay y cómo muta la cadena) y `comprobaciones`, en `.md` y `.html`, con `licenciando.css` y la piel
  de `docs/puesta-en-marcha/`. Puerta nueva en `docs/index.html`; el catálogo no cambia porque el
  juego no existe. `node probar.mjs` → 88 bien, 0 mal. Rama `docs/licenciando`, con commit local y sin `push`.

- **2026-12-03 · El portal, en `docs/`.** Pages se activó desde `/docs`, no desde la raíz, y lo
  preparado estaba en la raíz: todo daba 404. Movidos `index.html` y `.nojekyll` a `docs/`, y
  `construir.mjs` deja además una copia de la página suelta en `docs/jugar/`. `node probar.mjs` → 76
  bien, 0 mal (la prueba de la portada mira ahora `docs/` y que el juego del portal sea el construido).

- **2026-12-03 · Público.** `LICENSE.md` es ya la copia sin cambios del composite de `Z_SDK`
  (`cmp` con el de `N_SDK`: iguales). Portada `index.html` con la piel fanzine y `.nojekyll`, para
  Pages sin compilar. Crédito a collidingScopes en README, portada, `externos.json`, notas y
  cabeceras. Los commits van firmados por la cuenta `alephscriptorium-eng` con su correo `noreply` de GitHub, para no publicar un correo personal. `node probar.mjs` → 76
  bien, 0 mal (una nueva: la portada no carga nada de fuera y sus enlaces existen). Repo subido
  (`git push` → `main -> main`) y hecho público (README servido: 200); temas y página puestos en
  GitHub. Pull request nº 1 abierto en el índice `scriptorium`, sin fusionar.

- **2026-12-03 · Ñ en los textos y repo en GitHub.** El nombre se escribe Ñ_SDK en títulos, licencia,
  documentos, canvas e imágenes (recapturadas: «13 imágenes, 0 sin salir»). «enye» queda en dos
  sitios que no admiten la ñ: el paquete (`enye-sdk`) y el repo. Creado
  `alephscriptorium-eng/ENYE_SDK`, privado, y añadido como `origin`. Sin `git push`.
  `node probar.mjs` → 75 bien, 0 mal.

- **2026-12-03 · Esquemas de la puesta en marcha, y «red P2P».** Dos cosas, ninguna de código del kit.
  (1) `docs/puesta-en-marcha/`: los esquemas de un plan todavía sin construir (un canvas donde el
  operador comprueba periféricos y servicios, con presets), en tres formatos: `esquemas.md`,
  `esquemas.html` con la piel fanzine de la familia (`fanzine.css`, copia sin cambios de
  `m_sdk/assets/`, y `esquemas.css`, solo maquetación) y 13 imágenes en `img/`, que saca
  `node docs/puesta-en-marcha/capturar.mjs` con un Chrome sin ventana (→ «13 imágenes, 0 sin salir»;
  miradas tres). Publicado también como artefacto privado de claude.ai, desde esos mismos ficheros.
  Los presets «Carácter» y «Modal» son una lectura por confirmar: no se encontró dónde se definieron.
  (2) Vocabulario: en lo que es del kit el anfitrión se nombra por su tipo, «red P2P (p. ej. Oasis)».
  Tocados `README.md`, `ARQUITECTURA.md`, `AGENTS.md`, `externos.json`, `CHANGELOG.md` y el canvas; la
  carpeta sigue siendo `anfitriones/oasis/` y lo que es solo de Oasis conserva su nombre. Hay un
  guion nuevo, `npm run red-p2p`. `node probar.mjs` → 75 bien, 0 mal.

- **2026-12-03 · Fuera el perfil «fork».** La copia local de `o_sdk` iba atrasada (d44b4651, Oasis
  1.2.3); en GitHub, O_SDK va por 22a965f7 con Oasis 1.3.8, que su `CHANGELOG.md` da por aplicado en
  el pub. Comparada su política de juegos con la del perfil «upstream»: idéntica. Retirado «fork» de
  `perfiles.mjs`, del simulador, de sus pruebas, de `navegador.py`, de `medir.py` y de
  `resultado.json` (48 casillas). `node probar.mjs` → 75 bien, 0 mal (sale la prueba de «fork», entra
  la de «los perfiles son dos»). En vivo, `/sim` enseña dos botones: «O_SDK y upstream» y
  «propuesta». Las dos de Python, sin pasar. Consecuencia que no es de código: en nuestro pub, como
  en upstream, un juego no puede enviar su puntuación sin el PR.

- **2026-12-03 · Capa de ecosistema y primer commit.** Mirados los repos de la cuenta: los `X_SDK`
  llevan `LICENSE.md` puntero al composite de Z_SDK (GPL-3.0-or-later más Animus Iocandi), paquete
  `x-sdk`, `.npmrc` del registry y `CHANGELOG.md`. Puesto aquí lo mismo, más `externos.json`, que
  declara O_SDK (el vendor de Oasis en el ecosistema, leído en d44b4651, con Oasis 1.2.3), Oasis
  upstream (1.4.3, 407d897) y MediaPipe. `node probar.mjs` → 75 bien, 0 mal (una nueva: todo lo ajeno
  está declarado). `git init` en `main` y primer commit. Sin remoto y sin publicar.

- **2026-12-03 · Listo para subir.** Escritos `ARQUITECTURA.md` y un `README.md` para quien llega de
  fuera; añadidos `package.json`, `.gitattributes` y dos líneas al `.gitignore`. `npm test` → 74 bien,
  0 mal. `npm start` no se ha lanzado como tal: sus dos mitades (`node construir.mjs`, `node servir.mjs`)
  sí. No se ha hecho `git init` ni se ha publicado nada.

- **2026-12-03 · El botón del modelo local, en `navegador.py`.** Función `modelo_local` (puerto 3217):
  arranca `servir.mjs` con un Ollama de mentira hecho en Python y mira que la página descubre la voz,
  que el botón sale, que con el campo vacío no pregunta, que lo parecido lo redacta el modelo con su
  aviso y el contexto del pack, que lo idéntico no pasa por él, que el guion sigue sin tocar el
  servidor y que no se pide nada fuera de `compila.html`, `42/estado` y `42`. En `libre`, que sin modelo
  se pregunta el estado una vez y hay una sola voz. `web()` quita ahora las `OLLAMA_*` del entorno de
  quien lanza las pruebas. Sin Playwright aquí: `python3 -m py_compile pruebas/navegador.py` pasa, y
  un guion aparte que usa solo `ollama_de_mentira` y `web` da `{"modelo":"ollama:prueba"}`,
  `{"modelo":null}` sin modelo y `Respuesta del modelo de mentira. | model`, con una llamada a
  `/api/chat` que lleva el contexto. **No ejecutada en un navegador.** `node probar.mjs` → 74 bien, 0 mal.

- **2026-12-03 · La voz de Ollama, en `servir.mjs`.** `servir.mjs` monta `ia/cuarentaydos.mjs` en
  `GET /42/estado` y `POST /42` cuando hay `OLLAMA_MODEL`; `ia/local.mjs` es la voz de la página, que
  la busca solo en `localhost`; el anfitrión suelto la suma al guion. `node probar.mjs` → 74 bien,
  0 mal (5 nuevas). Una prueba cambió a sabiendas: «solo las manos piden ficheros» es ahora «solo las
  manos y la voz local, y esta solo `42` y `42/estado`». Las pruebas destaparon un fallo propio: un
  cuerpo demasiado grande cortaba la conexión; ahora responde 413. En vivo, con un Ollama de mentira:
  `/42/estado` → `{"modelo":"ollama:mentira"}`, `POST /42` → `"source":"model"`, y sin `Origin` → 403.
  La página suelta pesa 89683 bytes.

- **2026-12-03 · Oasis, aparte.** Medido antes: `node probar.mjs` → 62 bien, 0 mal. Movido lo de Oasis a
  `anfitriones/oasis/` (anfitrión, simulador, pruebas, `destino.mjs`), `lean/` al pack, y escritos
  `servir.mjs` y `pruebas/arnes.mjs`. `node construir.mjs` → suelto 88257 bytes, oasis 73149.
  `node probar.mjs` → 69 bien, 0 mal (las 62 de antes, menos la de `/libre`, más 3 de `servir.mjs`,
  3 de frontera, 1 de Oasis sobre el aviso de 42 y la de «no lleva nada de Oasis» partida en dos).
  `node anfitriones/oasis/probar.mjs` → 24 bien, 0 mal. La página de Oasis solo cambia en el nombre de
  un fichero en un comentario y en la nota de los intercambios; la ficha de Escuela, en nada. En vivo:
  `servir.mjs` da `/compila.html` (200, 88257 bytes) y el `.wasm` como `application/wasm`; el simulador
  da `/games/compila` y `/game-assets/compila/index.html` (200) y `/libre/compila.html` ya es 404.
  Sin pasar: `navegador.py` y `medir.py`.

- **2026-12-03 · Paso 3, sin cámara.** `entradas/camara.mjs` (abrir, motivos de fallo, visor, registro),
  `entradas/manos.mjs`, `entradas/voz.mjs`, y el motor de MediaPipe 1.2.3 en `terceros/mediapipe/`
  (tres ficheros de npm, con sus sumas). Cada destino lleva sus entradas: el suelto las tres, Oasis solo
  el movimiento. `node probar.mjs` → 62 bien, 0 mal (12 nuevas: dedos, lector de manos, órdenes de voz,
  motivos de cámara). `python3 pruebas/navegador.py` → 89 bien, 0 mal: sin cámara lo dice y sigue;
  la voz con reconocedor de mentira pide el sí, marca, sella, sigue y pregunta; el modo de ajuste
  enseña números y copia el registro; el motor se importa, compila y, sin modelo, dice cómo traerlo
  sin pedir la cámara ni salir del sitio. Preparado para mañana: `pruebas/listo.mjs`,
  `terceros/traer-modelo.mjs` y `pruebas/MANUAL.md`.
- **2026-12-03 · Paso 2.** `entradas/movimiento.mjs`: diferencia entre fotogramas en cuatro esquinas,
  un lector que convierte tiempos de agitación en `marcar`, `sellar`, `soltar` y `seguir`, y un visor.
  El lector es puro y se prueba sin cámara (`node probar.mjs` → 50 bien, 0 mal; 7 pruebas nuevas).
  En el navegador, con vídeo sintético dado a Chromium por `--use-file-for-fake-video-capture`
  (`python3 pruebas/navegador.py` → 61 bien, 0 mal): una mancha que se agita en la zona 3 marca y
  sella la opción 3, con doble clic y dentro del perfil upstream sin violar su política; una mancha
  quieta y una que cruza la imagen no hacen nada; la cámara nace apagada y al apagarla se sueltan
  sus pistas; el teclado responde con la cámara encendida. Corrección sobre lo dicho en el plan: es
  agitar, no dejar la mano quieta, porque lo que se detecta es movimiento.
- **2026-12-03 · Paso 1.** `m_sdk/oasis-sim` copiado aquí sin cambios: `node probar.mjs` → 28 bien,
  0 mal, en una carpeta con ñ. Después, separado: `nucleo/` (motor sin DOM, intenciones, pantallas),
  `entradas/teclado`, `ia/guion` (también dentro de la página), `anfitriones/` (suelto y Oasis),
  `simulador/`. `construir.mjs` pega los módulos y saca un HTML por anfitrión. Pruebas: las 28
  heredadas siguen bien y hay 15 nuevas (`node probar.mjs` → 43 bien, 0 mal); el juego en un
  navegador (`python3 pruebas/navegador.py` → 44 bien, 0 mal), incluida una partida entera con
  doble clic, solo teclado y ninguna petición de red; la sonda sobre el simulador nuevo
  (`python3 medidas/medir.py --comprobar` → 60 casillas coinciden). La ficha de Escuela sale idéntica.
- **2026-12-02 · Paso 0.** Investigación cerrada. Leídos los README de los 17 tutoriales de
  `fun-with-cv` y repasado su código en busca de APIs, umbrales y licencias. Medidos cinco anfitriones
  con la sonda (salida en `medidas/LEEME.md`). Comprobado el estado de MediaPipe y de la voz del
  navegador (`notas/hechos-comprobados.md`). Plan escrito. Ningún código.
