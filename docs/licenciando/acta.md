# Licenciando el consenso · el acta

*Ñ_SDK · juego 3 · el acta · qué mensajes hay · cómo muta el registro · 4 dic 2026 · v.004*

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · **Acta** · [Comprobaciones](comprobaciones.md)

> **Escrito como plan el 4 de diciembre de 2026, antes de construir. El juego ya existe y se juega en
> [el portal](https://alephscriptorium-eng.github.io/ENYE_SDK/jugar/licencia.html) (versión 0.3.0). Lo que
> sigue espera su puesta al día: donde dice que algo falta, compruébalo en `ESTADO.md`.** Decía entonces: Nada de lo que hay aquí está construido ni se ha
> jugado. Y nada de lo jurídico lo ha revisado una jurista: es un juego, no asesoramiento.

Este documento es el cuarto de la familia. Como los otros tres, ordena un plan de trabajo previo que
no está publicado. Lo que añade este documento se marca como **propuesta**. Lo que ya está decidido
lleva la fecha: «Decidido el 4 de diciembre de 2026».

La partida deja escrito lo que pasa en un acta. El acta es un registro al que solo se añade. Tiene la
forma del «B.O.E.» del Scriptorium, que es el boletín de su Teatro Arrakis y no el boletín del Estado.
Sube a una red P2P y baja de ella.

Aquí está solo qué mensajes hay y cómo cambia el registro cuando llega uno. Sirve para entenderlo antes
de construir nada. A qué se juega está en [Juego](juego.md). Los ficheros y las fases están en
[Construcción](construccion.md). Lo que nadie ha comprobado todavía, en
[Comprobaciones](comprobaciones.md).

**La regla que lo gobierna todo:** solo se añade. Nada se borra y nada se pisa.

Este documento existe en dos formatos, con el mismo contenido: `acta.md` (este) y `acta.html`, con la
piel de `../puesta-en-marcha/`.

## 1 · Glosario

Catorce palabras. Ninguna es de un producto: valen para cualquier registro de este tipo.

| Palabra | Qué es |
|---|---|
| Registro | El conjunto de asientos de una obra, de todos sus autores. Solo se le añade. Se lee ordenado por fecha y, si dos fechas empatan, por huella. Ese orden se calcula: no está escrito en los asientos. Por eso una fusión puede colocar un asiento «en medio». |
| Cadena de un autor | En la red, la fila de mensajes de un mismo autor. Cada mensaje enlaza con el anterior de ese autor y lleva su número de orden. Ahí no se puede intercalar nada: cada autor solo añade al final de la suya. |
| Asiento | Cada cosa apuntada en el registro. Una vez escrito, no cambia. |
| Huella | Un número corto que se calcula del contenido de un asiento. Si el contenido cambia, la huella cambia. |
| Firma | La marca de quien publica un asiento en la red. Los demás pueden comprobarla. Es el único sitio donde aparece una identidad real. |
| Reemplazo | Un asiento nuevo que dice «valgo en lugar de aquel». El anterior sigue en el registro. |
| Lápida | Un asiento que dice «aquel ya no vale». Lo marca; no lo quita. |
| Fusión | Juntar dos copias del registro de una obra en una sola, con todos los asientos de las dos. |
| Conflicto | **Propuesta.** Dos asientos vigentes que hablan de lo mismo (la misma carta o el mismo identificador) y no están unidos por un reemplazo. Se quedan los dos y el choque se apunta. |
| Bajada | Traer de la red los asientos que han publicado otros. |
| Subida | Publicar en la red los asientos propios que todavía no estaban allí. |
| Obra | **Decidido el 4 de diciembre de 2026.** Cada repositorio que se deslinda es una obra. Cada asiento dice de qué obra es, para no mezclar registros. |
| Partida | **Decidido el 4 de diciembre de 2026.** La partida es la sesión de juego sobre una obra. Varias partidas sobre el mismo repositorio escriben en el mismo registro, el de esa obra. |
| Vigente | El asiento que vale ahora: el último de una serie de reemplazos, si no tiene lápida. |

Registro y cadena no son lo mismo. El registro es de la obra y su orden se calcula. La cadena es de
cada autor y su orden está escrito en cada mensaje. Lo que cambia con cada operación es el registro.

## 2 · Los mensajes

Una partida escribe cinco clases de asiento. Todas llevan los mismos campos comunes: de qué **obra** es,
qué **clase** de asiento es, **cuándo** se escribe, **quién** lo escribe, su **contenido** y su
**huella**. Al subir a la red, cada asiento lleva además la **firma** de quien lo publica.

**Decidido el 4 de diciembre de 2026.** En «quién» va solo un papel (jugador, 42, Glosa…). No va el
nombre de una persona ni una clave pública. La identidad real aparece únicamente en la firma, al
subir a la red. El motivo: el registro no se borra. Jugar en local no debe dejar rastro personal, y
publicar tiene que ser un acto consciente.

El acta tampoco nombra productos. Eso es lo que significa que el acta «no nombra a nadie», como dice
[Construcción](construccion.md): ni productos, ni personas (solo papeles).

| Clase de asiento | Cuándo se escribe | Campos mínimos propios |
|---|---|---|
| Apertura | Al empezar la partida. Una sola vez | La obra: el repositorio que se deslinda. El identificador de la partida. La foto de partida: de qué versión del repositorio se parte y las huellas de sus piezas. Las reglas de la partida |
| Carta de hecho | Cada vez que se sella una carta de hecho | Qué carta es. En qué zona se sella |
| Elección | En el acto 3, cada vez que se elige en una carta de decisión. También en el acto 2, al acabar el recorrido de una carta de hecho sellada en niebla | De qué carta sale: una carta de decisión, o una carta de hecho sellada en niebla. Las opciones que había. La opción elegida. El motivo |
| Acuerdo («papel») | Al montar el papel | El texto del acuerdo, con sus capas |
| Cierre | Al acabar la partida. Una sola vez | El resumen de la partida. La huella del registro entero. Las firmas. El identificador que da la capa legal (p. ej. TECOUS) a la versión aceptada. Qué se pide hacer con el cierre en la red |

Una carta de hecho tiene una zona cierta: se puede fallar, y deja su propio asiento. Una carta de
decisión no tiene acierto ni fallo y no deja asiento propio: lo que queda escrito es la elección, con
su motivo. Las reglas del juego están en [Juego](juego.md).

**Decidido el 4 de diciembre de 2026.** Hay una sola clase «elección». No existe una clase de asiento
«carta de decisión»: la carta de decisión es una clase de carta del juego, no de asiento. Toda
elección dice de qué carta sale. Así se sabe si viene de una carta de decisión o de una carta de
hecho sellada en niebla.

**Decidido el 4 de diciembre de 2026.** La niebla es una zona, no una clase de carta. Una carta de
hecho cuya zona es «niebla» se acierta sellándola en niebla; sellarla en otra zona cuesta cobertura.
Al sellarla abre un recorrido corto, que acaba en una elección de quien juega, con su motivo. En el
acta deja dos asientos: la carta sellada en niebla y la elección.

**Decidido el 4 de diciembre de 2026.** Las cartas de decisión se juegan en el acto 3, «La
elección». Si quien juega saca una en el acto 2, 42 no la rechaza: la aparta a la vista y sigue.
Apartarla no cuesta cobertura.

**Decidido el 4 de diciembre de 2026.** La carta apartada no deja asiento. Se ve en pantalla, pero no
se escribe nada en el acta. La carta aparece en el acta cuando se elige en el acto 3, dentro del
asiento de la elección.

Además de estas cinco, hay dos clases que no cuentan nada de la partida y solo hablan de otro asiento:
el **reemplazo** y la **lápida**. Las dos apuntan al asiento del que hablan. Están en el apartado
siguiente. **Decidido el 4 de diciembre de 2026:** la apertura y el cierre no admiten ni reemplazo
ni lápida. Y solo el mismo papel que escribió un asiento puede reemplazarlo o ponerle lápida: está
en [Quién puede enmendar](#quién-puede-enmendar).

> **No está dicho.** Las fuentes no dicen si el asiento de una carta de hecho apunta también si se
> acertó.

## 3 · Cómo muta el registro

El registro cambia de siete maneras. En todas vale la misma regla: solo se añade; nada se borra ni se
pisa. Lo que muta es el registro. Cada autor, por su parte, solo añade al final de su cadena.

La figura parte de un registro de tres asientos, ya ordenados (apertura, carta A y carta B), y enseña
qué le añade cada operación. Las flechas entre asientos son el orden de lectura, no un enlace escrito
en ellos. En `acta.html` se elige la operación con un botón.

```mermaid
flowchart LR
  subgraph registro["El registro propio"]
    s1["1 · Apertura<br>foto de partida"] --> s2["2 · Carta A<br>sellada"] --> s3["3 · Carta B<br>sellada"]
    s3 --> alta["ALTA<br>Carta C, asiento nuevo"]
    s3 --> reemplazo["REEMPLAZO<br>Carta B, bis"]
    s3 --> lapida["LÁPIDA"]
    s3 --> fusion["FUSIÓN o BAJADA<br>Carta D, la que faltaba"]
    s3 --> otra["CONFLICTO<br>otra versión de la carta B, sin reemplazo"]
    otra --> conflicto["asiento de conflicto<br>(propuesta)"]
  end
  reemplazo -. "reemplaza a: la 3 ya no está vigente" .-> s3
  lapida -. "marca a: la 3 ya no está vigente" .-> s3
  conflicto -. "apunta a las dos, que siguen vigentes" .-> s3
  copia["La otra copia, o la red P2P"] -- "solo lo que falta, de la misma obra y con firma válida" --> fusion
  copia --> otra
  s3 -- "SUBIDA: un mensaje por asiento que faltaba allí" --> red["La red P2P"]
```

Cada rama que sale del asiento 3 es una operación distinta: se leen de una en una, no todas a la vez.

| Operación | Qué se añade al registro de partida | Qué queda vigente |
|---|---|---|
| Alta | El asiento 4, carta C, al final | Los cuatro |
| Reemplazo | El asiento 4, «carta B, bis», que apunta al 3 | El 1, el 2 y el 4. El 3 sigue en el registro, pero ya no vale |
| Lápida | El asiento 4, una lápida que marca al 3 | El 1 y el 2. El 3 no se borra |
| Fusión | El asiento 4, carta D, que solo estaba en la otra copia. Los de la misma huella no se repiten | Los cuatro |
| Conflicto | Otra versión de la carta B, que no reemplaza a la 3, y un asiento que apunta el choque (propuesta) | Las dos cartas B, además del 1 y el 2 |
| Bajada | De cuatro mensajes de la red, solo la carta D. Los otros ya se tenían, traen una firma que no vale o son de otra obra | Los cuatro |
| Subida | Nada en el registro propio. En la red, el asiento 3, que faltaba allí | Lo mismo que antes |

### Alta

- **Qué la provoca.** Pasa algo en la partida que hay que dejar escrito: se abre, se sella una carta,
  se elige, se monta el papel o se cierra.
- **Qué se añade.** Un asiento nuevo, con su huella. Lleva la fecha más reciente y por eso se lee el
  último.
- **Qué queda vigente.** El asiento nuevo y todos los que ya lo estaban.
- **Qué no pasa.** No se toca ningún asiento anterior. Y no entra un asiento con un identificador que
  ya existe: eso sería un reemplazo, no un alta.

### Reemplazo

- **Qué lo provoca.** Un asiento ya escrito hay que corregirlo o ponerlo al día.
- **Qué se añade.** Un asiento nuevo, entero, que apunta al anterior y dice que vale en su lugar. Lo
  escribe el mismo papel que escribió el anterior.
- **Qué queda vigente.** El nuevo. El anterior sigue en el registro, pero ya no está vigente.
- **Qué no pasa.** El anterior no se cambia ni se quita. Un reemplazo escrito por otro papel no cuenta.
  En local se mira el papel, no la persona: está en [Quién puede enmendar](#quién-puede-enmendar).
  Hay asientos que no admiten reemplazo: están en [Lo que no se enmienda](#lo-que-no-se-enmienda).

### Lápida

- **Qué la provoca.** Un asiento tiene que dejar de valer y no hay otro que ponga en su lugar.
- **Qué se añade.** Un asiento que apunta al que deja de valer. Lo escribe el mismo papel que escribió
  ese asiento.
- **Qué queda vigente.** De esa serie de reemplazos, nada. El resto del registro sigue igual.
- **Qué no pasa.** El asiento marcado no se borra: sigue ahí y se puede leer. Una lápida escrita por
  otro papel no vale. En local se mira el papel, no la persona: está en
  [Quién puede enmendar](#quién-puede-enmendar). Hay asientos que no admiten lápida: están en
  [Lo que no se enmienda](#lo-que-no-se-enmienda).

### Fusión

- **Qué la provoca.** Hay dos copias del registro de la misma obra y se quieren juntar. Pasa en cada
  bajada. Pasa también cuando dos partidas sobre el mismo repositorio han escrito cada una en su
  copia.
- **Qué se añade.** Los asientos de la otra copia que no se tenían. Se sabe cuáles son por la huella:
  misma huella, mismo asiento. Después se vuelve a calcular el orden: por fecha y, si dos fechas
  empatan, por huella.
- **Qué queda vigente.** Se vuelve a mirar sobre el conjunto, con las mismas reglas del reemplazo y la
  lápida.
- **Qué no pasa.** No se pierde ningún asiento de ninguna de las dos copias. Ninguno se repite.
  Ninguno pisa a otro.

Un asiento que llega con una fecha anterior queda colocado en medio del registro, no al final. Eso no
rompe la regla: no se ha cambiado ningún asiento. El orden del registro no está escrito en ningún
sitio: se calcula cada vez. La cadena de cada autor no se toca: ahí ese asiento sigue donde su autor
lo añadió, y nadie ha intercalado nada.

### Conflicto

- **Qué lo provoca.** Al fusionar, dos asientos chocan. **Propuesta para el juego:** chocan dos
  asientos vigentes que hablan de lo mismo (la misma carta o el mismo identificador) y no están unidos
  por un reemplazo. Tener la misma fecha no basta: dos cartas distintas selladas en el mismo segundo
  no chocan.
- **Lo que dicen las fuentes.** Dan tres casos: dos asientos con la misma fecha, dos que cambian el
  mismo campo en el mismo segundo y dos que piden acciones que no pueden pasar a la vez.
- **Qué se añade.** Los dos asientos se quedan. El choque se apunta. Los guiones de red lo apuntan en
  un fichero de estado, fuera del registro; la ficha del agente prevé además una disposición de
  conflicto. **Propuesta:** que sea un asiento más, que apunta a los dos.
- **Qué queda vigente.** Los dos, hasta que alguien lo resuelva con otro asiento.
- **Qué no pasa.** No gana ninguno de forma automática. No se descarta ninguno. La fusión no se para
  por un conflicto.

### Bajada

- **Qué la provoca.** Se quiere tener lo que otros han publicado, por ejemplo antes de empezar una
  partida.
- **Qué se añade.** Se leen de la red los mensajes de esta clase de registro. Se apartan los de otra
  obra y los que tienen una firma que no vale. Con lo que queda se hace una fusión.
- **Qué queda vigente.** Lo que salga de la fusión.
- **Qué no pasa.** No se publica nada. No se borra nada de lo propio. Un mensaje con la firma mal no
  entra.

### Subida

- **Qué la provoca.** Hay asientos propios que todavía no están en la red, por ejemplo al cerrar una
  partida.
- **Qué se añade.** En la red, un mensaje por cada asiento que no se había subido. Cada mensaje va al
  final de la cadena de quien lo publica. En el registro propio, nada: fuera de él se apunta qué
  huellas ya están subidas.
- **Qué queda vigente.** Lo mismo que antes.
- **Qué no pasa.** El mismo asiento no sube dos veces. Y no hay vuelta atrás: lo publicado no se
  borra. Si después sobra, solo cabe una lápida; para la apertura y el cierre, ni eso.

### Quién puede enmendar

**Decidido el 4 de diciembre de 2026.** En el asiento, «quién» es solo un papel. Por eso en local no
hay identidad que comprobar.

- **En local se comprueba por papel.** Solo el mismo papel que escribió un asiento puede reemplazarlo
  o ponerle lápida. Un reemplazo o una lápida de otro papel no cuenta.
- **En la red se comprueba por firma.** La identidad de verdad aparece con la firma, al subir.
  Comprobar que quien enmienda es quien firmó el original es cosa del anfitrión. La definición
  genérica del acta no lo hace.
- **Es un límite conocido.** En local, la regla no distingue a dos personas que juegan con el mismo
  papel. Se acepta así: jugar en local no deja rastro personal. La garantía de identidad empieza al
  publicar.

### Lo que no se enmienda

Son dos reglas. La primera está decidida. La segunda sigue siendo **propuesta**.

- **La apertura y el cierre. Decidido el 4 de diciembre de 2026.** No admiten reemplazo ni lápida.
  Una partida mal cerrada no se corrige: se cierra con otra partida. El motivo: el cierre lleva la
  huella del registro y las firmas.
- **Lo que ya tiene votos u opiniones. Propuesta.** No se enmienda: se escribe otro asiento. La
  regla está tomada de la red P2P de ejemplo (p. ej. Oasis). Allí un documento con opiniones no
  admite versión nueva, y una votación con votos u opiniones no admite ni versión nueva ni lápida.
  Está en el [apartado 4](#4--en-una-red-p2p-p-ej-oasis).

## 4 · En una red P2P (p. ej. Oasis)

Así se llama cada cosa en Oasis. Está leído el 4 dic 2026 en la copia local de su código,
`~/repos/aleph`, en el commit `0d5d5e98`. Esa copia puede ir por detrás de la publicada. Las rutas de
la tabla cuelgan de esa carpeta. Una de ellas está en `node_modules`: es una dependencia instalada y
no forma parte de ese commit.

| Término genérico | Término suyo | Fichero donde se ha leído |
|---|---|---|
| Asiento | Un mensaje: tiene `key` y `value`, con `author`, `sequence`, `timestamp` y `content` | `src/backend/dedupe.js` (función `versionEntry`) |
| Cadena del autor | `previous` y `sequence` de cada mensaje. `previous` es la primera clave y lleva el identificador del mensaje anterior del mismo autor. `sequence` es la del anterior más uno. El primer mensaje lleva `previous: null` y `sequence: 1` | `src/server/node_modules/ssb-validate/index.js`. Se usa en `src/models/typed_log.js`: al ordenar, entre dos mensajes del mismo autor con la misma fecha decide `value.sequence` |
| Clase de asiento | `content.type`: `document`, `votes`, `tombstone`… | `src/models/documents_model.js`, `src/models/votes_model.js` |
| Quién publica el mensaje | `value.author`. Los documentos repiten al autor dentro, en `content.author`; las votaciones, en `content.createdBy`. No es el «quién» del asiento, que es solo un papel | `src/models/documents_model.js`, `src/models/votes_model.js` |
| Reemplazo | Otro mensaje del mismo tipo con `replaces: <key del anterior>` | `src/models/documents_model.js` (`updateDocumentById`), `src/models/votes_model.js` (`updateVoteById`) |
| Lápida | Mensaje `type: "tombstone"` con `target`, `deletedAt` y `author` | `src/models/documents_model.js` (`deleteDocumentById`), `src/models/tombstone_validator.js` |
| Lápida que vale | La que devuelve `buildValidatedTombstoneSet`: su autor es el autor del mensaje al que apunta | `src/models/tombstone_validator.js` |
| Primer asiento de una serie de reemplazos | `rootOf`; en los documentos, `rootId` | `src/backend/dedupe.js` (función `versionGroups`) |
| Vigente | `tipOf`: la última versión escrita por el autor de la primera. En los documentos, `resolveCurrentId` | `src/backend/dedupe.js` (`versionGroups`), `src/models/documents_model.js` |
| Reemplazo de otro autor | `isForeign`: está en el grupo, pero no puede ser la vigente | `src/backend/dedupe.js` (`versionGroups`) |
| Subida | `publish`. Desde la terminal, la orden `publish-json <json>`, que publica el objeto tal cual | `pub/tools/ssb-admin.js` |
| Bajada | No hay una orden de bajar. Cada modelo lee todos los mensajes de sus tipos con `readTyped` y calcula lo vigente cada vez | `src/models/documents_model.js`, `src/models/votes_model.js` |
| Un fichero entero publicado | Mensaje `document`: `url` (el fichero), `title`, `description`, `tags`, `author`, `createdAt` y, si se da, `license` | `src/models/documents_model.js` (`createDocument`) |
| Voto u opinión sobre un asiento | `votesVote` con `target` y `choice`; `documentOpinion` con `target` y `category` | `src/models/votes_model.js`, `src/models/documents_model.js` |
| Huella, firma, fusión y conflicto | No tienen un nombre propio en lo leído | Todos los de esta tabla |

Sobre la última fila: cada mensaje tiene su `key`, pero no se ha leído cómo se calcula. Tampoco cómo
se comprueba la firma: los modelos se fían de `value.author`. De `ssb-validate` y de `typed_log.js`
solo se ha leído lo que dice la fila «Cadena del autor».

**Lo que hay que saber.**

- **Cada autor tiene su cadena, y no se puede intercalar nada en ella.** Un mensaje solo entra si su
  `previous` es el último mensaje de ese autor y su `sequence` es la siguiente. El registro del acta
  no es esa cadena: se monta leyendo mensajes de varios autores y ordenándolos.
- **Una versión nueva es otro mensaje.** Lleva `replaces` con la clave de la anterior. En los
  documentos se publica además una lápida de la anterior, y va primero: lápida y después versión
  nueva. En las votaciones, `updateVoteById` publica solo la versión nueva.
- **Solo cuentan las versiones del autor del original.** La vigente se busca entre las que escribió el
  autor de la primera. Gana la de `sequence` más alto y, si empatan, la de `timestamp` más alto. Una
  versión de otro autor no puede ser la vigente. Aquí «autor» es quien firma el mensaje, no el papel
  del asiento.
- **Una lápida solo vale si la firma ese autor.** Si el autor de la lápida no es el autor del mensaje
  al que apunta, se ignora. Hay una excepción para los mensajes de tipo `feed`, que miran
  `content.author`.
- **Un mensaje publicado no se borra: la lápida lo marca.** «Borrar» un documento es publicar una
  lápida de su versión vigente. Desde entonces el documento deja de salir en las listas. El mensaje
  sigue en la red.
- **Un documento con opiniones ya no admite versión nueva.** El modelo lo rechaza
  (`updateDocumentById`).
- **Una votación con votos u opiniones queda cerrada.** No admite ni versión nueva ni lápida: el
  modelo responde `VOTE_LOCKED` (`isVoteLocked`, en `updateVoteById` y `deleteVoteById`).
- **El acta no tiene modelo propio allí.** `publish-json` publica cualquier objeto sin mirar su tipo.
  En `src/` no hay nada que lea mensajes `scriptorium-boe`: decidir cuál está vigente le tocaría al
  plugin.

> **Sin comprobar.** Todo esto está leído en el código. No se ha ejecutado nada: ni `publish-json`, ni
> una versión nueva, ni una lápida.

## 5 · En el B.O.E. del Scriptorium

El B.O.E. está escrito de tres formas. La **gaceta** es un fichero por día, `boe-AAAA-MM-DD.json`. El
**mensaje de red** es `type: "scriptorium-boe"`, versión 1.0.0, uno por entrada. La **sesión** es
`scriptorium-boe/0.1`: un bloque que abre y un resumen que cierra.

La gaceta y el mensaje de red están leídos en la copia de `~/repos/tablero/b-sdk/originales/`. Viene
de [escrivivir-co/aleph-scriptorium](https://github.com/escrivivir-co/aleph-scriptorium/tree/integration/beta/scriptorium),
rama `integration/beta/scriptorium`, commit `35fd75463fe3`; lo dice `b-sdk/PROCEDENCIA.md`. La sesión
no está en esa copia: solo está en la página de la sala Parlament,
`~/repos/aleph/pub/site/parlament/index.html`.

| Término genérico | En la gaceta | En el mensaje de red | En la sesión | Fichero donde se ha leído |
|---|---|---|---|---|
| Registro | El fichero del día, con `fecha` y `numero` | En local, `{obra_id, entradas[]}`. En la red, los mensajes de una obra | No lo nombra | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/publicar-boe.prompt.md` |
| Asiento | Una disposición: su línea en `sumario` y su cuerpo en `secciones` | `entrada` | `boe.block#0` al abrir y `summary_out` al cerrar | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/publicar-boe.prompt.md`, la página de Parlament |
| Clase de asiento | El principio del `identificador` (`ARRAKIS-GENESIS-*`, `GIT-TURNO-*`, `DECO-CONFLICTO-*`) y la `seccion`, de la I a la V | `entrada.tipo` | El nombre del bloque | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/publicar-boe.prompt.md` |
| Obra | No la lleva. La gaceta de ejemplo lleva `teatro` | `obra_id` | `obra_id`, y `session_id` para la sesión | `ARCHIVO/PLUGINS/ARG_BOARD/BOE/boe-2025-12-20.json`, `…/network/prompts/publicar-boe.prompt.md` |
| Cuándo | `fecha` y `fecha_disposicion` | `entrada.timestamp` | No lo lleva | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/publicar-boe.prompt.md` |
| Quién | `encabezado.organo` | `entrada.actor`, y en `origen`, `scriptorium_id` | No lo lleva | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/publicar-boe.prompt.md` |
| Huella | No la lleva | `entrada.hash` | `snapshot_in.hash` al abrir y `summary_out.hash_boe` al cerrar, escritas `sha256:…` | `…/network/prompts/publicar-boe.prompt.md`, la página de Parlament |
| Firma | `encabezado.firma`: un nombre escrito, como «Director Arrakis» | `origen.autor_pubkey`. Al recibir se comprueba que la clave es válida y que el mensaje no se ha tocado | `signatures`, una lista | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/recibir-boe.prompt.md`, la página de Parlament |
| Reemplazo | No existe. Si el `identificador` ya está, el guion manda «actualizar campos»: pisa | No existe | No existe | `…/arg-board/prompts/boe-agregar.prompt.md` |
| Lápida | No existe | No existe | No existe | Buscada en toda la copia, sin resultado |
| Fusión | No existe | «Fusionar con BOE local»: se añaden las entradas cuyo `hash` no se tenía y se ordena por `timestamp` | No existe | `…/network/prompts/recibir-boe.prompt.md` |
| Conflicto | Disposiciones `DECO-CONFLICTO-*` y `DECO-RESOLUCION-*` | `conflictos_pendientes`, en `sync-state.json` | No existe | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/sincronizar-boe.prompt.md` |
| Bajada | No existe | El guion «recibir» | `snapshot_in`: la foto que se toma de la red al abrir | `…/network/prompts/recibir-boe.prompt.md`, la página de Parlament |
| Subida | No sube a la red. Tiene un campo `publicado` | El guion «publicar»: un mensaje por entrada que no esté en `entradas_publicadas` | `summary_out`, con `target_main_action` | `…/arg-board/agents/boe.agent.md`, `…/network/prompts/publicar-boe.prompt.md`, la página de Parlament |

Los puntos suspensivos de las rutas son `.github_V1/plugins`, bajo `b-sdk/originales/`. Esa carpeta
empieza por punto: se ve con `ls -a`. «La página de Parlament» es
`~/repos/aleph/pub/site/parlament/index.html`.

Leída la tabla por columnas: el B.O.E. del Scriptorium sabe dar de alta, fusionar, apuntar conflictos,
bajar y subir. No tiene reemplazo ni lápida. Esas dos operaciones las pone la red P2P.

Cómo usa el juego cada una de las tres formas está en [Construcción](construccion.md).

## 6 · Lo que no cuadra en las fuentes

Son cuatro puntos del material del B.O.E. que se contradicen o faltan. Están apuntados en
`b-sdk/MAPEO.md`, que lista alguno más. Lo que sigue a cada uno es una propuesta de este documento:
nadie la ha aprobado.

| Qué no cuadra | Qué dicen las fuentes | Propuesta |
|---|---|---|
| Inmutable, pero «se actualiza» | La ficha del agente dice «nunca modifiques disposiciones publicadas». El guion de agregar dice que, si el identificador ya existe, se actualizan sus campos. No se dice cuándo una disposición pasa a estar publicada | **Propuesta.** Actualizar es siempre un reemplazo: un asiento nuevo que apunta al anterior. Y en el acta no hay borrador: un asiento es definitivo desde su alta |
| Dos esquemas para el mismo fichero | El guion de publicar espera `{obra_id, entradas[]}`. La gaceta de ejemplo tiene `sumario` y `secciones`, y no lleva ni obra ni huella en cada entrada | **Propuesta.** El registro es la lista de asientos. La gaceta se saca de él, para leer y para descargar. De la gaceta no se vuelve al registro |
| No se dice cómo se calcula la huella | El mensaje de red lleva `hash` y la sesión escribe `sha256:…`. Ningún fichero dice de qué se calcula | **Propuesta.** SHA-256 del asiento escrito siempre de la misma manera, sin contar la propia huella ni la firma. Qué campos entran sigue [sin decidir](#7--sin-decidir) |
| La dirección de publicación | Los guiones llaman a `http://localhost:3000/api/publish` y a `/api/feed`. En la red P2P local (p. ej. Oasis) no se han encontrado esas rutas. Lo que sí hay es la orden `publish-json` | **Propuesta.** La definición genérica no fija ninguna dirección: dice qué es subir y qué es bajar. El cómo lo pone cada anfitrión en su carpeta, y primero contra un simulador |

## 7 · Sin decidir

- **El ciclo «baja lo aprobado, sube lo sellado».** Es un supuesto sin confirmar. Bajaría la gaceta
  anterior de la obra y lo que 42 tiene aprobado saber. Subirían los asientos nuevos y el cierre.
- **Los identificadores.** La forma genérica `<OBRA>-<TIPO>-<fecha>` es otro supuesto sin confirmar.
  `ARRAKIS-GENESIS-20251220` vale solo como ejemplo. En el original lo primero es un órgano
  (`ARRAKIS`, `GIT`, `DECO`), no una obra. Y la fecha va escrita de dos maneras: `2025-10-15` en la
  ficha del agente y `20251220` en la gaceta de ejemplo. Tampoco está dicho cómo se escribe el
  identificador de una obra, es decir, de un repositorio.
- **Cómo se calcula la huella.** De qué campos, escritos en qué orden. Tampoco está dicho cómo se
  calcula la huella del registro entero que va en el cierre. Después de una fusión, esa huella ya no
  es la misma.
- **Qué forma de gaceta se descarga.** Hay dos: la de la ficha del agente y la de la gaceta de
  ejemplo. No está elegida.
- **El conflicto.** Son dos propuestas de este documento. Una, qué cuenta como choque: dos asientos
  vigentes que hablan de lo mismo y no están unidos por un reemplazo. Otra, que el choque se apunte
  como un asiento más. Los guiones de red lo apuntan fuera del registro.
- **Lo que ya tiene votos u opiniones.** Es una propuesta más: que no se enmiende y se escriba otro
  asiento.
- **Cómo viaja el Acuerdo a la red.** Una opción es que el Acuerdo viaje además como mensaje de
  documento. En la red P2P de ejemplo (p. ej. Oasis) ese mensaje ya trae reemplazo, lápida y un campo
  de licencia, donde iría lo elegido. El resto subiría como asientos del boletín. No está decidido.

## 8 · Qué queda fuera

- **La sincronización entre clientes.** Aquí se define qué es bajar, subir y fusionar. Tener varios
  clientes al día entre sí, y cada cuánto, no entra.
- **Publicar en una red real.** Pide permiso expreso, cada vez: un mensaje publicado no se borra.

Después de este documento viene un plugin simple, de enviar y recibir contra un simulador: está en
[Construcción](construccion.md).

---

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · **Acta** · [Comprobaciones](comprobaciones.md)

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
