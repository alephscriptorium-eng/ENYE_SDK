# Licenciando el consenso · construcción

*Ñ_SDK · juego 3 · piezas · dónde vive cada una · fases · permisos · 4 dic 2026 · v.003*

[← Ñ_SDK](../index.html) · [Juego](juego.md) · **Construcción** · [Acta](acta.md) · [Comprobaciones](comprobaciones.md)

> **Escrito como plan el 4 de diciembre de 2026, antes de construir. El juego ya existe y se juega en
> [el portal](https://alephscriptorium-eng.github.io/ENYE_SDK/jugar/licencia.html) (versión 0.3.0). Lo que
> sigue espera su puesta al día: donde dice que algo falta, compruébalo en `ESTADO.md`.** Decía entonces: Del juego no hay nada construido ni se ha jugado. Lo
> único hecho es traer a esta máquina el B.O.E. original (la fase A). Y nada de lo jurídico lo ha
> revisado una jurista: es un juego, no asesoramiento.

Estos cuatro documentos ordenan un plan de trabajo previo que no está publicado, y las decisiones que
se han tomado después sobre él. Cuando aquí se lee «el plan dice», es ese plan. Donde una decisión
posterior lo cambia, manda la decisión y se avisa.

Aquí está solo cómo se construye: qué piezas hacen falta, dónde vive cada una, en qué orden se hacen y
qué pide permiso. Cómo se juega está en [Juego](juego.md). Qué mensajes forman el acta y cómo cambia
su cadena está en [Acta](acta.md). Cómo se comprueba cada fase, y lo que nadie ha comprobado todavía,
está en [Comprobaciones](comprobaciones.md).

**Palabras de la casa.** El kit es lo común de Ñ_SDK: el núcleo, las entradas (teclado, voz, gestos y
cámara), las voces de 42, `servir.mjs` y `construir.mjs`. Un pack es el contenido de un juego, como
datos. Un anfitrión es el sitio donde corre el juego: cada producto ajeno tiene su carpeta en
`anfitriones/`. La página suelta es el juego construido en un solo fichero HTML, que se abre sin
servidor. El `snapshotId` es el identificador que la capa legal da a la versión del documento que se
acepta.

Este documento existe en dos formatos, con el mismo contenido: `construccion.md` (este) y
`construccion.html`, con la piel de `../puesta-en-marcha/`.

## 1 · El recorrido del acta

La partida escribe en un acta. El acta es un registro que solo crece: no se corrige, se añade. A su
alrededor hay tres piezas: la capa legal, montada en la página; el fichero que se descarga; y el
plugin que envía y recibe.

```mermaid
flowchart TB
  subgraph partida["La partida escribe"]
    direction LR
    p1["1 · Inventario<br>las piezas del repo"] --> p2["2 · Deslinde<br>cada carta, en su zona"] --> p3["3 · La elección<br>quien juega elige"] --> p4["4 · Papel<br>el acuerdo en tres capas"] --> p5["5 · Sello<br>cierre y firmas"]
  end
  acta["EL ACTA · nucleo/acta.mjs<br>registro que solo crece · cada anotación con su huella SHA-256 · no nombra a nadie"]
  p1 -->|"apertura: commit y huellas"| acta
  p2 -->|"carta sellada, y elección si cae en niebla"| acta
  p3 -->|"elección: lo elegido y su motivo"| acta
  p4 -->|"acuerdo: las tres capas"| acta
  p5 -->|"cierre: las firmas"| acta
  legal["Capa legal montada (p. ej. TECOUS) · en la página de 42<br>anfitriones/tecous/destino.mjs · nueva<br>puente.mjs y simulador.mjs · ya existen"]
  fichero["Fichero del acta<br>se descarga y se guarda<br>su forma está en Acta"]
  plugin["Plugin de enviar y recibir<br>anfitriones/oasis/ · nuevo<br>solo contra el simulador"]
  legal -->|"el snapshotId, al cierre"| acta
  acta -->|"se descarga de la página"| fichero
  acta <-->|"envía lo nuevo y añade lo recibido"| plugin
  legal -.->|"cuando haya clave y dominio"| widget["Widget real (p. ej. TECOUS)<br>con clave pk_ y dominio autorizado<br>solo con permiso expreso"]
  plugin -->|"enviar"| sim["Simulador de red P2P (p. ej. Oasis)<br>ya existe<br>anfitriones/oasis/simulador/"]
  sim -->|"recibir"| plugin
  plugin -.-> real["Red P2P real (p. ej. Oasis)<br>solo con permiso expreso:<br>lo publicado no se borra"]
```

Línea continua: lo que se construye o ya existe en este repo. A trazos: lo ajeno de verdad, que no
entra sin permiso expreso. Qué pasa en cada acto está en [Juego](juego.md). El nombre exacto de cada
anotación, y qué le pasa a la cadena cuando se añade, se reemplaza o se retira una, está en
[Acta](acta.md).

Decidido el 4 de diciembre de 2026: cuatro cosas del acta. El detalle está en [Acta](acta.md).

- **Obra y partida.** Cada repositorio que se deslinda es una obra. La partida es la sesión. Varias
  partidas sobre el mismo repositorio escriben en el mismo registro.
- **«No nombra a nadie» significa dos cosas.** El acta no nombra productos y no nombra personas. En
  cada anotación, «quién» es solo un papel (jugador, 42, Glosa…): no lleva el nombre de una persona
  ni una clave pública. La identidad real aparece únicamente en la firma, al subir a la red. Así,
  jugar en local no deja rastro personal, y publicar es un acto consciente.
- **La apertura y el cierre no se enmiendan.** No admiten reemplazo ni lápida: una partida mal
  cerrada se cierra con otra partida.
- **Quién puede enmendar.** En local se comprueba por papel: solo el mismo papel que escribió un
  asiento puede reemplazarlo o ponerle lápida; la identidad de verdad se comprueba en la red, con la
  firma, y es cosa del anfitrión.

## 2 · Las tres formas del B.O.E.

El B.O.E. original es del Scriptorium
([escrivivir-co/aleph-scriptorium](https://github.com/escrivivir-co/aleph-scriptorium/tree/integration/beta/scriptorium),
rama `integration/beta/scriptorium`). Ya está copiado en `~/repos/tablero/b-sdk/originales/`, y leído
en `~/repos/tablero/b-sdk/MAPEO.md`. Allí aparece escrito de tres maneras, y ningún documento del
original las reconcilia.

| Forma | Qué es | Dónde está |
|---|---|---|
| Gaceta | Un fichero por día, `boe-AAAA-MM-DD.json`, con su sumario y sus secciones | En la copia: los agentes `boe` y `arrakis`, sus guiones y una gaceta de ejemplo |
| Mensaje de red | Una entrada por mensaje: `type: "scriptorium-boe"`, versión 1.0.0 | En la copia: los tres guiones de publicar, recibir y sincronizar |
| Sesión | Un bloque que abre y un resumen que cierra: `scriptorium-boe/0.1` | Solo en la sala Parlament, una página del Scriptorium. No está en la copia |

Para construir basta con esto:

- **ñ no copia ninguna de las tres tal cual.** Sigue su propia separación. La definición genérica del
  acta va en el kit, en `nucleo/acta.mjs`, y no nombra a nadie: ni productos, ni personas (solo
  papeles). Lo que es propio de una red P2P (p. ej. Oasis) va en `anfitriones/oasis/`.
- **Primero el documento, después el código.** Los tipos de mensaje y cómo cambia la cadena se
  escriben antes en [Acta](acta.md). `nucleo/acta.mjs` se escribe siguiendo ese documento.
- **El original deja huecos que el documento tiene que cerrar.** No dice cómo se calcula la huella
  (`hash`) ni de qué. Dice que una disposición publicada no se modifica, y en otro guion, que se
  actualiza si su identificador ya existe. Y el guion de publicar espera un fichero con otra forma
  que la gaceta de ejemplo. El detalle está en el `MAPEO.md` de la copia.

Las tres formas campo a campo, y cuál sigue el acta de ñ, están en [Acta](acta.md).

## 3 · El plugin de enviar y recibir

El Scriptorium tiene tres guiones para mover el B.O.E. por una red P2P: publicar, recibir y
sincronizar. Aquí se hace menos: un plugin simple con dos órdenes, enviar y recibir.

- **Vive en la carpeta del anfitrión.** El plan lo llama `anfitriones/oasis/boe.mjs`. El kit no lo
  importa ni lo nombra, y borrar esa carpeta no puede romper nada más.
- **Va solo contra el simulador** que ya existe en `anfitriones/oasis/simulador/`. Sus pruebas van en
  `anfitriones/oasis/probar.mjs`, y las que ya hay en esa carpeta siguen pasando.
- **Enviar** convierte en mensajes las anotaciones del acta que aún no se han enviado. **Recibir**
  añade al acta las que no tenía. Qué se hace cuando dos chocan está en [Acta](acta.md).
- **La sincronización entre clientes queda fuera.** No se construye en este plan.
- **La red real no se toca.** Los guiones originales publican en una dirección local que no se ha
  encontrado en esta máquina (ver [Comprobaciones](comprobaciones.md#sin-comprobar)). Para una subida
  real hay una herramienta en disco, `~/repos/aleph/pub/tools/ssb-admin.js`, con la orden
  `publish-json <json>`. No se usa sin permiso expreso: lo publicado en una red P2P real no se borra.

## 4 · Las piezas y dónde vive cada una

Hay cuatro sitios. Todos son carpetas locales; ninguno se publica sin permiso.

| Sitio | Qué es |
|---|---|
| `tablero/b-sdk/` | La copia del B.O.E. original (B de B.O.E.), junto a los demás repos de `~/repos/tablero/`. Ya existe |
| `tablero/enye_tecous-sdk/` | Un clon local de ñ, que no está en GitHub. Aquí se construye primero, en una rama nueva, `licencia` |
| `tablero/ñ-sdk/` | Este repo. Recibe el juego cuando ya funciona en el clon |
| `ox` | El repo que cuida la máquina donde se monta (`~/repos/ox`): sus instaladores, sus mandos y su bitácora |

| Pieza | Dónde | Qué hace | Fase |
|---|---|---|:-:|
| Copia del B.O.E. | `b-sdk/originales/` | 22 ficheros del repo del Scriptorium, tal cual, en el commit `35fd75463fe3` de su rama | A · hecha |
| Papeles de la copia | `b-sdk/PROCEDENCIA.md`, `MAPEO.md`, `README.md` | El commit y la fecha de cada fichero; cómo se lee lo traído y qué no cuadra; qué es la carpeta y cómo se pone al día | A · hecha |
| Script de traída | `ox/scripts/13-tablero-boe.sh` | Trae esos ficheros con un clon parcial de GitHub, sin sesión, y reescribe `PROCEDENCIA.md`. Se ha ejecutado dos veces: la segunda no cambió nada | A · hecha |
| Skill | `ox/.claude/skills/licenciando/SKILL.md` | La orden `/licenciando`: conduce una partida en la terminal leyendo el pack como datos. Es también la tercera voz de 42. Está por escribir | B |
| Documento del acta | `docs/licenciando/acta.md`, `acta.html` | Los tipos de mensaje y cómo cambia la cadena. Se escribe antes que el código | antes de C |
| Tipo de pack «deslinde» | `nucleo/contenido.mjs`, `construir.mjs`, `nucleo/deslinde.mjs` | La revisión del contenido, con las dos clases de carta; la entrada del tipo en `POR_TIPO`, que está en `construir.mjs`; y el motor con su pantalla, junto a `recorrido.mjs` | C |
| Acta | `nucleo/acta.mjs` | La definición genérica del registro que solo crece, con huellas SHA-256 hechas con WebCrypto. No nombra a nadie: ni productos, ni personas (solo papeles) | C |
| Pack | `packs/licencia/` | `contenido.json` (elenco, cartas de las dos clases, capas y fuentes), `intercambios.json` (lo que 42 tiene aprobado saber) y `thumbnail.svg` | C |
| Capa legal montada | `anfitriones/tecous/destino.mjs` | Pieza nueva. Le dice a `construir.mjs` cómo sacar la página de 42 con la capa legal dentro, usando `puente.mjs` contra `simulador.mjs` | C |
| Plugin de enviar y recibir | `anfitriones/oasis/boe.mjs` | Convierte el acta en mensajes de red y los envía y recibe contra el simulador | C |
| Pruebas | `probar.mjs`, `anfitriones/oasis/probar.mjs`, `anfitriones/tecous/probar.mjs` | Las del tipo y el acta en la raíz; las de cada anfitrión, en su carpeta | C |
| Página del juego | `dist/licencia.html` | La saca `construir.mjs`. Tiene que pesar menos de 100 KB | C |
| Sitio en el catálogo | `docs/catalogo.html`, `docs/jugar/` | El juego entra en el catálogo. El plan dice «tercero», pero el catálogo ya tiene tres entradas y la tercera es la página #LaLigaGate, que no es un pack: queda por decidir el puesto. `CHANGELOG.md` y `ESTADO.md` se ponen al día | D |
| Mando | `ox/bin/licencia`, `ox/scripts/78-licencia-launcher.sh` | Encender, apagar y abrir el juego, con su icono. Fila nueva en la tabla de mandos de ox | D |

Las rutas sin carpeta delante son de ñ: primero en el clon, después en este repo.

### El tipo «deslinde» y las dos clases de carta

El pack tiene dos clases de carta y un acto más, «La elección». Las reglas están en
[Juego](juego.md). Lo que aquí se dice de la niebla, de la carta de decisión que sale antes de
tiempo y de la clase «elección» está decidido el 4 de diciembre de 2026. Para construir, esto es lo
que cambia:

- **La revisión del contenido** (`nucleo/contenido.mjs`) tiene que conocer las dos clases. A una
  carta de hecho le exige su zona cierta. A una carta de decisión no le exige ninguna: le exige las
  opciones y lo que dice de cada una el elenco. La niebla es una zona más, no una clase de carta:
  una carta de hecho con zona «niebla» lleva además su recorrido corto, que acaba en una elección.
- **El motor** (`nucleo/deslinde.mjs`) puntúa solo las cartas de hecho. Una carta de decisión no
  tiene acierto ni fallo. Sellar en niebla una carta cuya zona es la niebla es acertar; sellarla en
  otra zona cuesta cobertura. Si en el acto 2 sale una carta de decisión, el motor no la rechaza: la
  aparta a la vista para el acto 3, y la cobertura no cambia. La carta apartada no deja asiento en
  el acta.
- **La pantalla** tiene un paso más, el de «La elección».
- **El acta** tiene una sola clase «elección». Dice de qué carta sale, las opciones que había, la
  elegida y el motivo. Una carta de decisión no deja asiento propio: deja su elección, en el acto 3.
  Una carta de hecho sellada en niebla deja dos asientos: la carta y la elección de su recorrido.
- **`construir.mjs`** hoy distingue dos tipos, `juego` y `recorridos`. Hay que añadir el tercero en
  `POR_TIPO` y en `tipoDe`, la función que decide el tipo de un pack.

### La capa legal, montada en la página

La decisión es montar ya la capa legal en la página de 42, sin esperar a tener clave.

- **Pieza nueva:** `anfitriones/tecous/destino.mjs`. `construir.mjs` busca un `destino.mjs` en cada
  carpeta de `anfitriones/` y saca una página por cada uno. No hay que tocar el kit.
- **Con lo que ya existe:** el puente (`anfitriones/tecous/puente.mjs`) escucha a la capa legal y
  guarda su `snapshotId`. El simulador (`anfitriones/tecous/simulador.mjs`) hace de capa legal en las
  pruebas, sin clave y sin hablar con ningún servidor.
- **El cierre del acta guarda el `snapshotId`** que da el puente.
- **Pasa al widget real** cuando haya una clave pública `pk_` y un dominio autorizado. Eso es darse
  de alta como cliente, y pide permiso expreso.
- **No se pide ningún cambio a la capa legal (p. ej. TECOUS).** Todo va por su interfaz pública.
- **Lo que ñ pone encima:** sus entradas (teclado, voz, gestos y cámara) y, para el simulador de
  inteligencia, un registro verificable y la capa legal.

### 42, con tres voces

La voz de 42 se elige según la situación. Las tres leen el mismo pack.

| Voz | Dónde | Estado |
|---|---|---|
| El guion del pack | `ia/guion.mjs` | Ya está en el kit |
| Un modelo local, por Ollama | `ia/cuarentaydos.mjs` | Ya está en el kit. Sin probar con un modelo de verdad: es la fase E |
| Claude, mediante una skill | `~/repos/ox/.claude/skills/licenciando/` | Por escribir |

## 5 · Las fases, de la A a la F

El orden ha cambiado. La fase A ya está hecha. Ahora se juega primero, después se escribe el
documento del acta, y solo entonces se construye. La verificación de cada fase, con su comando y lo
que tiene que salir, está en
[Comprobaciones](comprobaciones.md#3--la-comprobación-de-cada-fase).

```mermaid
flowchart LR
  a["Fase A · hecha<br>traer el B.O.E.<br>b-sdk/ y ox"] --> b["Fase B<br>jugar una partida<br>con la elección y la protesta"]
  b --> doc["El acta<br>su documento:<br>mensajes y cadena"]
  doc --> c["Fase C<br>tipo, acta, pack,<br>widget y plugin<br>enye_tecous-sdk"]
  c --> d["Fase D<br>instalarlo<br>ñ-sdk y ox"]
  d --> e["Fase E<br>42 con un modelo local<br>ox: sus servicios"]
  e --> f["Fase F<br>registrar<br>commits, sin push"]
```

Debajo de cada fase, el sitio donde se trabaja. Casi toda la obra está en la fase C. La fase E no
construye nada del juego: prueba 42 con un modelo local, algo que el kit ya trae.

### A · Traer el B.O.E. (hecha)

- Existe `~/repos/tablero/b-sdk/`, con `originales/`, `PROCEDENCIA.md`, `MAPEO.md` y `README.md`.
- `originales/` tiene 22 ficheros del repo `escrivivir-co/aleph-scriptorium`, rama
  `integration/beta/scriptorium`, commit `35fd75463fe3`. `PROCEDENCIA.md` da el commit y la fecha de
  cada uno.
- Lo trae `~/repos/ox/scripts/13-tablero-boe.sh`: un clon parcial de GitHub, sin sesión, que baja solo
  esos ficheros. Se ha ejecutado dos veces y la segunda no cambió nada.
- La forma de sesión no está en la copia. Solo está en la sala Parlament, y los seis enlaces de esa
  página a su documentación en GitHub dan 404. Queda apuntado en `MAPEO.md`.
- Sobre GitHub, solo lectura. El clon local del Scriptorium (`~/repos/aleph`) no se toca.

### B · Jugar una partida

- Se juega una partida de verdad, sin programa: quien mueve los hilos hace de 42 y del elenco y lleva
  el acta a mano.
- La partida incluye el acto de «La elección» y la protesta. Lo que salga se apunta para el pack. Qué
  son los dos, en [Juego](juego.md).
- La skill `/licenciando` sirve para repetir la partida cuando se quiera. Lee el pack como datos
  (`packs/licencia/`) y puede mirar el repo de quien juega, en solo lectura.
- La skill lleva el acta de la partida y la enseña al cerrar.
- Se trabaja solo con la interfaz pública de los productos ajenos.
- Avisa siempre de que es un juego y no asesoramiento.

### El documento del acta

- Antes de escribir código se escribe [Acta](acta.md): qué mensajes hay y cómo cambia la cadena.
- Su fuente es la copia de la fase A, leída en `~/repos/tablero/b-sdk/MAPEO.md`.
- Usa palabras genéricas, y deja en un apartado propio los términos de una red P2P concreta (p. ej.
  Oasis).

### C · Construir, en el clon

Se trabaja en `~/repos/tablero/enye_tecous-sdk`, en una rama nueva, `licencia`. Ese clon va por detrás
de ñ-sdk: no tiene el juego «Fabricando consenso» ni el catálogo, y todavía usa el nombre antiguo,
`anfitriones/tcu`, para la carpeta que aquí es `anfitriones/tecous`.

1. **Ponerlo al día.** El clon ya tiene un remoto, llamado `ñ`, que apunta a la carpeta local de
   ñ-sdk: no hace falta añadir otro. Va 3 commits por detrás de `main`, sin divergencia (medido el 4
   dic 2026). Se trae con `git fetch ñ` y se fusiona `main`. Si hay un conflicto que no sea trivial,
   se para y se consulta.
2. **El tipo «deslinde».** Revisión del contenido en `nucleo/contenido.mjs`, entrada en `POR_TIPO`
   (`construir.mjs`), motor y pantalla en `nucleo/deslinde.mjs`, y sus pruebas. Con las dos clases de
   carta y el acto de «La elección».
3. **El acta.** `nucleo/acta.mjs`, siguiendo [Acta](acta.md). La página deja descargarla.
4. **El pack.** `packs/licencia/` con sus tres ficheros.
5. **La capa legal, montada.** `anfitriones/tecous/destino.mjs`, con el puente contra el simulador.
   El cierre del acta guarda el `snapshotId`.
6. **El plugin de enviar y recibir.** `anfitriones/oasis/boe.mjs`, contra el simulador, con sus
   pruebas.
7. **Construir y probar.** `node construir.mjs` saca `dist/licencia.html`; `node probar.mjs` tiene
   que pasar entero.

**Cómo se reparte.** Los pasos 2 y 3 fijan el contrato: el tipo y el acta. Detrás, el trabajo de pack
(paso 4) y el de montaje (pasos 5 y 6) se reparten, cada uno en su rama. Lo revisa quien no lo
escribió. Es la regla de `AGENTS.md` para cuando trabajan varios.

### D · Instalarlo

- La rama `licencia` se trae a `~/repos/tablero/ñ-sdk` y se construye.
- El juego se añade en `docs/catalogo.html` y en `docs/jugar/` (el puesto, por decidir: ver la tabla
  del apartado 4). `CHANGELOG.md` y `ESTADO.md`, al día.
- En ox, el mando `bin/licencia` y su instalador `scripts/78-licencia-launcher.sh`, y una fila nueva
  en su tabla de mandos.

### E · 42 con un modelo local

- No se escribe código. Se encienden los servicios de la máquina y se le dice a ñ qué modelo usar:
  `ENYE_MODELO=<modelo>` en `~/.config/enye/env`.
- El modelo no está elegido. Los pasos y lo que hay que ver en cada uno están en
  [Comprobaciones](comprobaciones.md#5--42-con-un-modelo-local-en-la-gpu).

### F · Registrar

- En ox: entrada en `BITACORA.md`, casillas en `ROADMAP.md` y commit en `main`. El script de la fase
  A está en ox todavía sin commit.
- En tablero: commits en `enye_tecous-sdk` y en `ñ-sdk`. **Sin push.**

## 6 · Qué se reutiliza

Casi todo el suelo ya está. Esto es lo que se aprovecha sin rehacerlo.

| Qué | Dónde | Cómo se usa |
|---|---|---|
| El kit y sus dos tipos de pack | `nucleo/contenido.mjs`, `construir.mjs` | «deslinde» entra como tercer tipo, igual que entró «recorridos» |
| El elenco y las capas | `packs/consenso/contenido.json` | Tal cual |
| Las intenciones | `nucleo/intenciones.mjs` | `marcar`, `sellar`, `elegir`, `seguir` y `preguntar`. No se toca ninguna entrada: ni teclado, ni voz, ni gestos |
| Dos voces de 42 | `ia/guion.mjs`, `ia/cuarentaydos.mjs`, `servir.mjs` | Responden sobre los intercambios aprobados del pack |
| Puente y simulador de la capa legal | `anfitriones/tecous/puente.mjs`, `simulador.mjs` | El puente da el `snapshotId`; el simulador hace de capa legal sin clave |
| Simulador de red P2P | `anfitriones/oasis/simulador/` | Recibe y devuelve los mensajes del acta |
| La copia del B.O.E. | `~/repos/tablero/b-sdk/` | Fuente del documento del acta. No se edita |
| El remoto `ñ` del clon | `~/repos/tablero/enye_tecous-sdk` | Para traer `main` de ñ-sdk sin añadir nada |
| El mando de otro juego | `ox/bin/consenso`, `ox/scripts/77-consenso-launcher.sh` | Se copia el patrón para `licencia` |

Que una pieza exista no quiere decir que esté probada. Hasta dónde lo está cada una, y lo que hay que
medir antes de tocar nada, está en [Comprobaciones](comprobaciones.md).

## 7 · Qué pide permiso expreso

Nada de esto se hace porque el plan lo nombre. Se pregunta cada vez.

| Qué | Por qué |
|---|---|
| Volver a bajar ficheros de terceros | Las leyes de este repo (`AGENTS.md`, ley 3) piden permiso para bajarlos. La traída del B.O.E. ya está hecha; repetirla o ampliarla se pregunta |
| `git push` y GitHub Pages | Es publicar. El 4 dic 2026 `gh auth status` dice que la sesión está abierta, con la cuenta `alephscriptorium-eng`: poder subir no es permiso para subir |
| Publicar en una red P2P real (p. ej. Oasis) | Un mensaje publicado allí no se borra. La herramienta existe (`~/repos/aleph/pub/tools/ssb-admin.js`, orden `publish-json <json>`) y no se usa sin permiso |
| Darse de alta como cliente de la capa legal (p. ej. TECOUS) y usar una clave pública `pk_` real | Es salir del simulador y entrar en el producto de otro, con un dominio autorizado a nuestro nombre |
| Abrir o tocar una carpeta local con código de un proveedor | No se abre ni se toca |

**Fuera de este plan:**

- La sincronización del acta entre clientes de la red P2P.
- Pedir cambios a la capa legal (p. ej. TECOUS). Todo se hace por su interfaz pública.
- Un sustituto propio y libre de la pieza que la capa legal pone en la página. Queda para otra vuelta.

---

[← Ñ_SDK](../index.html) · [Juego](juego.md) · **Construcción** · [Acta](acta.md) · [Comprobaciones](comprobaciones.md)

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
