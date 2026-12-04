# Licenciando el consenso · el acta

*Ñ_SDK · juego 3 · el acta · qué mensajes hay · cómo muta la cadena · 4 dic 2026 · v.001*

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · **Acta** · [Comprobaciones](comprobaciones.md)

> **Esto es un plan: el juego todavía no existe.** Nada de lo que hay aquí está construido ni se ha
> jugado. Y nada de lo jurídico lo ha revisado una jurista: es un juego, no asesoramiento.

Este documento es el cuarto de la familia. Como los otros tres, ordena un plan de trabajo previo que no
está publicado. Lo que añade este documento se marca como **propuesta**.

La partida deja escrito lo que pasa en un acta. El acta es un registro al que solo se añade. Tiene la
forma del «B.O.E.» del Scriptorium, que es el boletín de su Teatro Arrakis y no el boletín del Estado.
Sube a una red P2P y baja de ella.

Aquí está solo qué mensajes hay y cómo cambia la cadena cuando llega uno. Sirve para entenderlo antes
de construir nada. A qué se juega está en [Juego](juego.md). Los ficheros y las fases están en
[Construcción](construccion.md). Lo que nadie ha comprobado todavía, en
[Comprobaciones](comprobaciones.md).

**La regla que lo gobierna todo:** solo se añade. Nada se borra y nada se pisa.

Este documento existe en dos formatos, con el mismo contenido: `acta.md` (este) y `acta.html`, con la
piel de `../puesta-en-marcha/`.

## 1 · Glosario

Diez palabras, y dos de apoyo. Ninguna es de un producto: valen para cualquier registro de este tipo.

| Palabra | Qué es |
|---|---|
| Registro | La lista ordenada de todo lo que se ha dejado escrito. Solo se le añade. |
| Asiento | Cada cosa apuntada en el registro. Una vez escrito, no cambia. |
| Huella | Un número corto que se calcula del contenido de un asiento. Si el contenido cambia, la huella cambia. |
| Firma | La marca que dice quién escribió un asiento. Los demás pueden comprobarla. |
| Reemplazo | Un asiento nuevo que dice «valgo en lugar de aquel». El anterior sigue en el registro. |
| Lápida | Un asiento que dice «aquel ya no vale». Lo marca; no lo quita. |
| Fusión | Juntar dos copias del mismo registro en una sola, con todos los asientos de las dos. |
| Conflicto | Dos asientos que chocan entre sí. Se quedan los dos y el choque se apunta. |
| Bajada | Traer de la red los asientos que han publicado otros. |
| Subida | Publicar en la red los asientos propios que todavía no estaban allí. |
| Obra | El asunto del que trata un registro. Cada asiento dice de qué obra es, para no mezclar registros. |
| Vigente | El asiento que vale ahora: el último de una cadena de reemplazos, si no tiene lápida. |

«Cadena» es el registro visto como una fila de asientos, del primero al último.

## 2 · Los mensajes

Una partida escribe seis clases de asiento. Todas llevan los mismos campos comunes: de qué **obra** es,
qué **clase** de asiento es, **cuándo** se escribe, **quién** lo escribe, su **contenido** y su
**huella**. Al subir a la red, cada asiento lleva además la **firma** de quien lo publica.

| Clase de asiento | Cuándo se escribe | Campos mínimos propios |
|---|---|---|
| Apertura | Al empezar la partida. Una sola vez | El identificador de la partida. La foto de partida: de qué versión del repositorio se parte y las huellas de sus piezas. Las reglas de la partida |
| Carta de hecho | Cada vez que se sella una carta de hecho | Qué carta es. En qué zona se sella |
| Carta de decisión | Cada vez que se sella una carta de decisión | Qué carta es. Qué se decide. El motivo |
| Elección | En el acto de la elección, después de sellar las cartas | Las opciones que había sobre la mesa. La opción elegida. El motivo |
| Acuerdo («papel») | Al montar el papel | El texto del acuerdo, con sus capas |
| Cierre | Al acabar la partida. Una sola vez | El resumen de la partida. La huella del registro entero. Las firmas. El identificador que da la capa legal (p. ej. TECOUS) a la versión aceptada. Qué se pide hacer con el cierre en la red |

Una carta de hecho tiene una zona cierta: se puede fallar. Una carta de decisión no tiene acierto ni
fallo: elige quien juega, y por eso lleva motivo. Las reglas del juego están en [Juego](juego.md).

Además de estas seis, hay dos clases que no cuentan nada de la partida y solo hablan de otro asiento:
el **reemplazo** y la **lápida**. Las dos apuntan al asiento del que hablan. Están en el apartado
siguiente.

> **No está dicho.** Las fuentes no dicen si el asiento de una carta de hecho apunta también si se
> acertó. Tampoco qué va en «quién»: está [sin decidir](#7--sin-decidir).

## 3 · Cómo muta la cadena

La cadena cambia de siete maneras. En todas vale la misma regla: solo se añade; nada se borra ni se
pisa.

La figura parte de una cadena de tres asientos (apertura, carta A y carta B) y enseña qué le añade
cada operación. En `acta.html` se elige la operación con un botón.

```mermaid
flowchart LR
  subgraph registro["El registro propio"]
    s1["1 · Apertura<br>foto de partida"] --> s2["2 · Carta A<br>sellada"] --> s3["3 · Carta B<br>sellada"]
    s3 --> alta["ALTA<br>Carta C, asiento nuevo"]
    s3 --> reemplazo["REEMPLAZO<br>Carta B, bis"]
    s3 --> lapida["LÁPIDA"]
    s3 --> fusion["FUSIÓN o BAJADA<br>Carta D, la que faltaba"]
    s3 --> otra["CONFLICTO<br>otra carta B, misma fecha"]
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

| Operación | Qué se añade a la cadena de partida | Qué queda vigente |
|---|---|---|
| Alta | El asiento 4, carta C, al final | Los cuatro |
| Reemplazo | El asiento 4, «carta B, bis», que apunta al 3 | El 1, el 2 y el 4. El 3 sigue en la cadena, pero ya no vale |
| Lápida | El asiento 4, una lápida que marca al 3 | El 1 y el 2. El 3 no se borra |
| Fusión | El asiento 4, carta D, que solo estaba en la otra copia. Los de la misma huella no se repiten | Los cuatro |
| Conflicto | Otra carta B con la misma fecha que la 3, y un asiento que apunta el choque (propuesta) | Las dos cartas B, además del 1 y el 2 |
| Bajada | De cuatro mensajes de la red, solo la carta D. Los otros ya se tenían, traen una firma que no vale o son de otra obra | Los cuatro |
| Subida | Nada en la cadena propia. En la red, el asiento 3, que faltaba allí | Lo mismo que antes |

### Alta

- **Qué la provoca.** Pasa algo en la partida que hay que dejar escrito: se abre, se sella una carta,
  se elige, se monta el papel o se cierra.
- **Qué se añade.** Un asiento nuevo al final, con su huella.
- **Qué queda vigente.** El asiento nuevo y todos los que ya lo estaban.
- **Qué no pasa.** No se toca ningún asiento anterior. Y no entra un asiento con un identificador que
  ya existe: eso sería un reemplazo, no un alta.

### Reemplazo

- **Qué lo provoca.** Un asiento ya escrito hay que corregirlo o ponerlo al día.
- **Qué se añade.** Un asiento nuevo, entero, que apunta al anterior y dice que vale en su lugar. Lo
  escribe quien escribió el anterior.
- **Qué queda vigente.** El nuevo. El anterior sigue en el registro, pero ya no está vigente.
- **Qué no pasa.** El anterior no se cambia ni se quita. Un reemplazo escrito por otro autor no cuenta.

### Lápida

- **Qué la provoca.** Un asiento tiene que dejar de valer y no hay otro que ponga en su lugar.
- **Qué se añade.** Un asiento que apunta al que deja de valer. Lo firma quien escribió ese asiento.
- **Qué queda vigente.** De esa cadena de reemplazos, nada. El resto del registro sigue igual.
- **Qué no pasa.** El asiento marcado no se borra: sigue ahí y se puede leer. Una lápida firmada por
  otro no vale.

### Fusión

- **Qué la provoca.** Hay dos copias del mismo registro y se quieren juntar. Pasa en cada bajada.
- **Qué se añade.** Los asientos de la otra copia que no se tenían. Se sabe cuáles son por la huella:
  misma huella, mismo asiento. Después se ordena todo por fecha y, si dos fechas empatan, por huella.
- **Qué queda vigente.** Se vuelve a mirar sobre el conjunto, con las mismas reglas del reemplazo y la
  lápida.
- **Qué no pasa.** No se pierde ningún asiento de ninguna de las dos copias. Ninguno se repite.
  Ninguno pisa a otro.

Un asiento que llega con una fecha anterior queda colocado en medio de la cadena, no al final. Eso no
rompe la regla: no se ha cambiado ningún asiento. Cambia el orden en que se leen.

### Conflicto

- **Qué lo provoca.** Al fusionar, dos asientos chocan. Las fuentes dan tres casos: tienen la misma
  fecha, cambian lo mismo en el mismo segundo o piden cosas que no pueden pasar a la vez.
- **Qué se añade.** Los dos asientos se quedan. El choque se apunta. Los guiones de red lo apuntan en un fichero de estado, fuera del registro; la ficha del agente prevé además una disposición de conflicto. **Propuesta:** que sea un asiento más, que apunta a
  los dos.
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
- **Qué se añade.** En la red, un mensaje por cada asiento que no se había subido. En el registro
  propio, nada: fuera de él se apunta qué huellas ya están subidas.
- **Qué queda vigente.** Lo mismo que antes.
- **Qué no pasa.** El mismo asiento no sube dos veces. Y no hay vuelta atrás: lo publicado no se
  borra. Si después sobra, solo cabe una lápida.

## 4 · En una red P2P (p. ej. Oasis)

Así se llama cada cosa en Oasis. Está leído el 4 dic 2026 en la copia local de su código,
`~/repos/aleph`, en el commit `0d5d5e98`. Esa copia puede ir por detrás de la publicada. Las rutas de
la tabla cuelgan de esa carpeta.

| Término genérico | Término suyo | Fichero donde se ha leído |
|---|---|---|
| Asiento | Un mensaje: tiene `key` y `value`, con `author`, `sequence`, `timestamp` y `content` | `src/backend/dedupe.js` (función `versionEntry`) |
| Clase de asiento | `content.type`: `document`, `votes`, `tombstone`… | `src/models/documents_model.js`, `src/models/votes_model.js` |
| Quién lo escribe | `value.author`. Los documentos repiten al autor dentro, en `content.author`; las votaciones, en `content.createdBy` | `src/models/documents_model.js`, `src/models/votes_model.js` |
| Reemplazo | Otro mensaje del mismo tipo con `replaces: <key del anterior>` | `src/models/documents_model.js` (`updateDocumentById`), `src/models/votes_model.js` (`updateVoteById`) |
| Lápida | Mensaje `type: "tombstone"` con `target`, `deletedAt` y `author` | `src/models/documents_model.js` (`deleteDocumentById`), `src/models/tombstone_validator.js` |
| Lápida que vale | La que devuelve `buildValidatedTombstoneSet`: su autor es el autor del mensaje al que apunta | `src/models/tombstone_validator.js` |
| Primer asiento de una cadena de reemplazos | `rootOf`; en los documentos, `rootId` | `src/backend/dedupe.js` (función `versionGroups`) |
| Vigente | `tipOf`: la última versión escrita por el autor de la primera. En los documentos, `resolveCurrentId` | `src/backend/dedupe.js` (`versionGroups`), `src/models/documents_model.js` |
| Reemplazo de otro autor | `isForeign`: está en el grupo, pero no puede ser la vigente | `src/backend/dedupe.js` (`versionGroups`) |
| Subida | `publish`. Desde la terminal, la orden `publish-json <json>`, que publica el objeto tal cual | `pub/tools/ssb-admin.js` |
| Bajada | No hay una orden de bajar. Cada modelo lee todos los mensajes de sus tipos con `readTyped` y calcula lo vigente cada vez | `src/models/documents_model.js`, `src/models/votes_model.js` |
| Un fichero entero publicado | Mensaje `document`: `url` (el fichero), `title`, `description`, `tags`, `author`, `createdAt` y, si se da, `license` | `src/models/documents_model.js` (`createDocument`) |
| Voto u opinión sobre un asiento | `votesVote` con `target` y `choice`; `documentOpinion` con `target` y `category` | `src/models/votes_model.js`, `src/models/documents_model.js` |
| Huella, firma, fusión y conflicto | No tienen un nombre propio en los ficheros leídos | Los cinco de esta tabla |

Sobre la última fila: cada mensaje tiene su `key`, pero en estos ficheros no se ha leído cómo se
calcula. Tampoco cómo se comprueba la firma: los modelos se fían de `value.author`.

**Lo que hay que saber.**

- **Una versión nueva es otro mensaje.** Lleva `replaces` con la clave de la anterior. En los
  documentos se publica además una lápida de la anterior, y va primero: lápida y después versión
  nueva. En las votaciones, `updateVoteById` publica solo la versión nueva.
- **Solo cuentan las versiones del autor del original.** La vigente se busca entre las que escribió el
  autor de la primera. Gana la de `sequence` más alto y, si empatan, la de `timestamp` más alto. Una
  versión de otro autor no puede ser la vigente.
- **Una lápida solo vale si la firma ese autor.** Si el autor de la lápida no es el autor del mensaje
  al que apunta, se ignora. Hay una excepción para los mensajes de tipo `feed`, que miran
  `content.author`.
- **Un mensaje publicado no se borra: la lápida lo marca.** «Borrar» un documento es publicar una
  lápida de su versión vigente. Desde entonces el documento deja de salir en las listas. El mensaje
  sigue en la red.
- **Un documento con opiniones ya no admite versión nueva.** El modelo lo rechaza.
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
  `ARRAKIS-GENESIS-20251220` vale solo como ejemplo. En el original lo primero es un órgano (`ARRAKIS`,
  `GIT`, `DECO`), no una obra. Y la fecha va escrita de dos maneras: `2025-10-15` en la ficha del
  agente y `20251220` en la gaceta de ejemplo.
- **Cómo se calcula la huella.** De qué campos, escritos en qué orden. Tampoco está dicho cómo se
  calcula la huella del registro entero que va en el cierre. Después de una fusión, esa huella ya no
  es la misma.
- **Qué forma de gaceta se descarga.** Hay dos: la de la ficha del agente y la de la gaceta de
  ejemplo. No está elegida.
- **Qué es «obra» en el juego.** Puede ser el juego o cada partida. Las fuentes no lo dicen.
- **Qué va en «quién».** [Juego](juego.md) dice que el acta no nombra a nadie. El mensaje de red del
  Scriptorium lleva un actor y la clave pública del autor. Falta decir qué se escribe ahí.
- **El conflicto como asiento.** Es una propuesta de este documento. Los guiones de red lo apuntan fuera del registro.

## 8 · Qué queda fuera

- **La sincronización entre clientes.** Aquí se define qué es bajar, subir y fusionar. Tener varios
  clientes al día entre sí, y cada cuánto, no entra.
- **Publicar en una red real.** Pide permiso expreso, cada vez: un mensaje publicado no se borra.

Después de este documento viene un plugin simple, de enviar y recibir contra un simulador: está en
[Construcción](construccion.md).

---

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · **Acta** · [Comprobaciones](comprobaciones.md)

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
