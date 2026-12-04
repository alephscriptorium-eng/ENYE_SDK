# Licenciando el consenso · comprobaciones

*Ñ_SDK · juego 3 · qué se mide antes · qué se espera de cada fase · qué queda sin comprobar · 4 dic 2026 · v.003*

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · [Acta](acta.md) · **Comprobaciones**

> **Escrito como plan el 4 de diciembre de 2026, antes de construir. El juego ya existe y se juega en
> [el portal](https://alephscriptorium-eng.github.io/ENYE_SDK/jugar/licencia.html) (versión 0.3.0). Lo que
> sigue espera su puesta al día: donde dice que algo falta, compruébalo en `ESTADO.md`.** Decía entonces: Nada de lo que hay aquí está construido ni se ha
> jugado. Y nada de lo jurídico lo ha revisado una jurista: es un juego, no asesoramiento.

Estos documentos ordenan un plan de trabajo previo que no está publicado. Cuando aquí se lee «el
plan dice», es ese plan. El 4 de diciembre de 2026 se tomaron varias decisiones que cambian ese
plan: donde chocan, mandan las decisiones, y aquí se avisa.

Cómo se sabrá que cada parte del juego 3 funciona. Cada comprobación es un comando y la salida que se
espera de él. Hoy hay dos cosas medidas: el punto de partida y la única fase hecha, que trae a la
máquina el material del B.O.E. (la gaceta donde el juego deja su acta). Todo lo demás está sin hacer,
y así se dice.

De qué va el juego se cuenta en [Juego](juego.md). Qué piezas se construyen y en qué orden, en
[Construcción](construccion.md). Qué mensajes forman el acta y cómo cambia la cadena, en
[Acta](acta.md). Aquí no se repite.

Este documento existe en dos formatos, con el mismo contenido: `comprobaciones.md` (este) y
`comprobaciones.html`, con la piel de `../puesta-en-marcha/`.

## 1 · El punto de partida, medido hoy

Antes de tocar nada se mide lo que hay. Esta medida se tomó el 4 de diciembre de 2026, a las 16:08, en
la rama `docs/licenciando` de Ñ_SDK, sobre el commit `f5abbc5`, con Node `v24.22.0`. Quien llegue
después la repite: lo escrito aquí es lo que había ese día.

```
$ node probar.mjs
[…]
── anfitriones/tecous/probar.mjs
Puente con el widget TCU (cola simulada, según su documentación pública)
  ok  sin widget en la página, el puente no hace nada y no rompe
[…]
  ok  el puente escucha los cinco eventos documentados y ninguno más

88 pruebas bien, 0 mal.
```

«TCU» es el nombre de la pieza que la capa legal de ejemplo (TECOUS) pone en la página. La salida va
tal cual.

**88 pruebas bien, 0 mal.** Ese es el suelo. Si después de un cambio el número baja o aparece un
fallo, se para y se cuenta. No se arregla un fallo cambiando la prueba.

| Qué se miró | Comando | Lo que salió |
|---|---|---|
| Las pruebas de Ñ_SDK | `node probar.mjs` | 88 pruebas bien, 0 mal. Sale con 0. Son 56 del kit, 24 del simulador de red P2P y 8 del puente con la capa legal |
| Las del simulador de red P2P, solas | `node anfitriones/oasis/probar.mjs` | 24 pruebas bien, 0 mal. Son las mismas 24 que van dentro de las 88 |
| Lo que pesan las páginas construidas | `wc -c dist/*.html` | 91 742 bytes «¿Compila?», 101 922 «Fabricando consenso» y 33 605 «¿Compila? #LaLigaGate», la página del catálogo que no es un pack |
| Dónde pone la prueba el tope de «100 KB» | `sed -n 426,431p probar.mjs` | Divide entre 1024: el tope son 102 400 bytes. A «Fabricando consenso» le quedan 478 |
| Las piezas del juego 3 en Ñ_SDK | `ls packs/licencia nucleo/deslinde.mjs nucleo/acta.mjs anfitriones/oasis/boe.mjs` | Ninguna existe |
| Lo que hay hoy de la capa legal | `ls anfitriones/tecous` | `LEEME.md`, `probar.mjs`, `puente.mjs` y `simulador.mjs`. Falta `destino.mjs`, la pieza que montaría el widget en una página |
| El documento del acta | `ls docs/licenciando/acta.md docs/licenciando/acta.html` | A la hora de la medida no existía ninguno de los dos. Se está escribiendo |
| La carpeta del B.O.E. en tablero | `ls ~/repos/tablero/b-sdk` y `find ~/repos/tablero/b-sdk/originales -type f \| wc -l` | Existe: `MAPEO.md`, `originales`, `PROCEDENCIA.md` y `README.md`. En `originales` hay 22 ficheros. Detalle más abajo |
| Los números de script en ox, el repo que cuida la máquina | `ls ~/repos/ox/scripts \| grep -E '^(13\|78)-'` y `git -C ~/repos/ox status --short scripts/` | El 13 ya está ocupado por `13-tablero-boe.sh`, que todavía no está en git (`??`). El 78 sigue libre |
| La skill y el mando en ox | `ls -d ~/repos/ox/.claude/skills/licenciando ~/repos/ox/bin/licencia` | Ninguno existe |
| El clon donde se haría el pack | `git -C ~/repos/tablero/enye_tecous-sdk remote -v` y `ls anfitriones` | Rama `main`. Su único remoto se llama `ñ` y apunta a la carpeta local de Ñ_SDK: no hace falta añadir otro. Todavía usa el nombre antiguo, `anfitriones/tcu`, para la carpeta que aquí es `anfitriones/tecous` |
| Cuánto va el clon por detrás | `git -C ~/repos/tablero/enye_tecous-sdk log --oneline -1` y `status --short`; en Ñ_SDK, `git merge-base --is-ancestor 69df4d3 main`, `git rev-list --count 69df4d3..main` y `git rev-list --count main..69df4d3` | El clon está en `69df4d3`, sin cambios a medias. Ese commit es antepasado de `main`: va 3 commits por detrás y no tiene ninguno propio (el segundo recuento da 0). La fusión sería un avance rápido. No se ha hecho `fetch` en el clon: se ha comparado desde Ñ_SDK, sin cambiar nada |
| La sesión de GitHub | `gh auth status` | Abierta: cuenta `alephscriptorium-eng`, protocolo `https`, permisos `gist`, `read:org` y `repo`. El plan decía que no valía. La clave no se copia aquí |
| Los enlaces de la sala Parlament, la página del Scriptorium que presenta el B.O.E. | `grep -o 'href="https://github.com[^"]*"' ~/repos/aleph/pub/site/parlament/index.html \| sort -u` y, con cada dirección, `curl -s -o /dev/null -w '%{http_code}'` | Siete enlaces a GitHub. Seis dan 404; el de `LICENSE.md` da 200. El plan decía «sus seis enlaces» |
| El modelo local | `systemctl is-active ollama` | `inactive` |
| Quién escucha en los puertos | `ss -ltn \| grep -E ':(3000\|3002\|3010\|11434)\s'` | Nadie: todo está apagado |
| El fichero que elige el modelo de 42 | `ls ~/.config/enye/env` | No existe |
| La tarjeta gráfica | `nvidia-smi --query-gpu=name,memory.total --format=csv,noheader` | NVIDIA GeForce RTX 3060 Laptop GPU, 6144 MiB. El controlador responde |

Todo se miró en solo lectura, salvo la fase A, que se volvió a pasar: solo lee de GitHub y reescribe su
propia carpeta.

### La fase A, hecha y vuelta a medir

La fase A trae a `~/repos/tablero/b-sdk` lo que el Scriptorium tiene escrito en GitHub sobre el
B.O.E., tal cual, y apunta de dónde sale cada fichero. Se da por buena si pasar el guion otra vez no
cambia nada. Se midió con la huella md5 del fichero de procedencia y con una huella de todos los
originales juntos, antes y después de dos pasadas.

```
$ cd ~/repos/tablero/b-sdk
$ md5sum PROCEDENCIA.md
897a7b31a87e1ea9617078df283ac25d  PROCEDENCIA.md
$ (cd originales && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 md5sum | md5sum)
a48bd52cfd12c1b30a536ec638699268  -
$ bash ~/repos/ox/scripts/13-tablero-boe.sh
b-sdk al día: 22 ficheros del commit 35fd75463fe3
[…]
$ md5sum PROCEDENCIA.md
897a7b31a87e1ea9617078df283ac25d  PROCEDENCIA.md
$ bash ~/repos/ox/scripts/13-tablero-boe.sh
b-sdk al día: 22 ficheros del commit 35fd75463fe3
[…]
$ md5sum PROCEDENCIA.md
897a7b31a87e1ea9617078df283ac25d  PROCEDENCIA.md
$ (cd originales && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 md5sum | md5sum)
a48bd52cfd12c1b30a536ec638699268  -
$ sed -n 3,4p PROCEDENCIA.md
Copia literal de ficheros del repo <https://github.com/escrivivir-co/aleph-scriptorium>,
rama `integration/beta/scriptorium`, en el commit `35fd75463fe3` (2026-07-23).
```

Las dos huellas salen iguales las tres veces. Son 22 ficheros del commit `35fd75463fe3`. Lo que esto no
prueba: que esos 22 sean todo el material que hay en GitHub. Eso sigue en
[«Sin comprobar»](#sin-comprobar).

### Lo que la red P2P de ejemplo guarda de un documento

El acta subirá a una red P2P (p. ej. Oasis). Antes solo se habían visto los nombres de sus tipos de
mensaje. Hoy se han leído los campos en la copia local de Oasis, `~/repos/aleph`, en el commit
`0d5d5e98`. Se ha leído el código; no se ha encendido ni se ha publicado nada.

```
$ cd ~/repos/aleph
$ sed -n 154,165p src/models/documents_model.js
      const content = {
        type: "document",
        url: blobId,
        createdAt: new Date().toISOString(),
        author: userId,
        tags,
        title: title || "",
        description: description || "",
        opinions: {},
        opinions_inhabitants: [],
        ...(license ? { license } : {})
      };
$ grep -n 'replaces: tipId\|type: "tombstone"' src/models/documents_model.js
194:        replaces: tipId,
203:      const tombstone = { type: "tombstone", target: tipId, deletedAt: updatedAt, author: userId };
222:      const tombstone = { type: "tombstone", target: tipId, deletedAt: new Date().toISOString(), author: userId };
$ grep -n 'targetAuthors.get(target) !== author' src/models/tombstone_validator.js
25:    if (targetAuthors.get(target) !== author && targetContentAuthors.get(target) !== author) continue;
```

| Qué | Lo que se ha leído |
|---|---|
| Un documento | Un mensaje de tipo `document` con `url`, `title`, `description`, `tags`, `author` y `createdAt`. Lleva además un campo `license`, que solo se escribe si se da |
| Una versión nueva | Otro `document` con `replaces`, que señala al anterior, y además una lápida del anterior: un mensaje `tombstone` con `target` |
| Cuándo vale una lápida | Solo si la firma el autor del mensaje al que señala. La de otro autor se descarta (`tombstone_validator.js`, línea 25) |
| La ruta `/api/publish` de los guiones antiguos | `grep -rn "api/publish" ~/repos/aleph/src \| head` no da ninguna línea: no está. En los originales bajados sí aparece, en `publicar-boe.prompt.md`, contra `localhost:3000` |
| Lo que sí existe para publicar | `grep -n "publish-json" ~/repos/aleph/pub/tools/ssb-admin.js` da las líneas 74, 149 y 151: la herramienta tiene una orden `publish-json` que publica el objeto que se le pasa. No se ha ejecutado |

## 2 · La escalera de comprobaciones

Siete peldaños. El orden cambió el 4 de diciembre: primero se juega una partida en directo, después se
escribe el documento del acta y solo entonces se construye. Las fases conservan su letra; el documento
del acta, que es nuevo, va entre la B y la C y no tiene letra. Cada peldaño se cierra con su
comprobación antes de subir al siguiente. Qué se hace en cada fase está en
[Construcción](construccion.md#5--las-fases-de-la-a-a-la-f).

```mermaid
flowchart BT
  hoy["HOY · node probar.mjs<br>88 pruebas bien, 0 mal · medido el 4 dic 2026"]
  a["A · bash scripts/13-tablero-boe.sh, dos veces<br>traer el B.O.E. a la carpeta de trabajo<br>salió: 22 ficheros y la misma huella md5 tras cada pasada<br>HECHA · 4 DIC"]
  b["B · Partida en directo, a ojo<br>jugar antes de construir: lo que salga pasa al caso de ejemplo<br>se espera: partida cerrada, con la elección y su motivo apuntados<br>SIN HACER"]
  doc["DOC · ls docs/licenciando/acta.md docs/licenciando/acta.html<br>el documento del acta: sus mensajes y cómo cambia la cadena<br>se espera: los dos formatos, con el mismo contenido<br>SIN HACER"]
  c["C · node construir.mjs · node probar.mjs<br>tipo «deslinde», acta, pack, widget montado y plugin de enviar y recibir<br>se espera: las 88 de hoy más las nuevas, 0 mal; menos de 100 KB<br>SIN HACER"]
  d["D · licencia abrir<br>instalado en Ñ_SDK y en la máquina<br>se espera: localhost:3010/licencia.html y su ficha en el catálogo<br>SIN HACER"]
  e["E · ollama ps · enye status<br>42 con un modelo local<br>se espera: 100 % GPU y «ollama:modelo» detrás de 42<br>SIN HACER"]
  f["F · Registrar: bitácora, casillas y commits<br>todavía sin comando<br>se espera: todo apuntado y ningún push<br>SIN HACER"]
  hoy --> a --> b --> doc --> c --> d --> e --> f
  classDef pendiente stroke-dasharray: 5 4
  class b,doc,c,d,e,f pendiente
```

El suelo y el peldaño A están medidos. Los otros seis llevan «sin hacer» porque nada del juego está
construido ni jugado. Un peldaño se cierra con sus pruebas; después, el siguiente. Cuando una fase se
cierre, su casilla pasa a llevar la fecha, el comando y la salida.

## 3 · La comprobación de cada fase

La misma escalera, con cada comprobación en su fila. Una fase puede tener varias. Las que no se hacen
con un comando, sino mirando, llevan «a ojo». Donde dice «prueba nueva», la prueba todavía no está
escrita: se escribe con la pieza y entra en el comando de su fila.

| Fase | Comando | Resultado esperado | Estado |
|---|---|---|---|
| A · Traer el B.O.E. | `ls ~/repos/tablero/b-sdk` | La carpeta existe, con los ficheros originales, su procedencia, el mapa de las tres formas y su léeme. Salió: `MAPEO.md`, `originales` (22 ficheros), `PROCEDENCIA.md` y `README.md` | Hecha · 4 dic |
| A | `bash ~/repos/ox/scripts/13-tablero-boe.sh`, dos veces seguidas, con `md5sum PROCEDENCIA.md` antes y después | La segunda pasada no cambia nada. Salió: la huella es `897a7b31a87e1ea9617078df283ac25d` las tres veces. La salida entera está en el [apartado 1](#la-fase-a-hecha-y-vuelta-a-medir) | Hecha · 4 dic |
| B · Jugar en directo | Una partida entera en la sesión (a ojo) | La partida se abre, se juega y se cierra. Lo que salga queda apuntado para el caso de ejemplo del pack | Sin hacer |
| B | Leer lo apuntado al cerrar (a ojo) | Cada carta de decisión tiene apuntada la opción elegida y su motivo. Cada carta sellada en niebla tiene apuntada además la elección de su recorrido. Está también la lista de lo que denuncia la protesta, que se trabaja jugando | Sin hacer |
| Documento del acta | `ls docs/licenciando/acta.md docs/licenciando/acta.html` | Existen los dos formatos, con el mismo contenido | Sin hacer |
| Documento del acta | `grep -ciE 'alta\|reemplazo\|lápida\|fusión\|conflicto\|bajada\|subida' docs/licenciando/acta.md` y leerlo (a ojo) | Cuenta los mensajes del acta y cómo cambia la cadena en esos siete casos, con palabras que valen para cualquier red P2P. Lo que es solo de la red de ejemplo (p. ej. Oasis) va en un apartado propio | Sin hacer |
| C · Construir, en el clon | `git status` y `git log --oneline -1`, en el clon y después de fusionar | Árbol limpio y `main` de Ñ_SDK fusionada | Sin hacer |
| C | `node probar.mjs` | En verde: las 88 de hoy, más las del tipo «deslinde», las del acta, las del widget montado y las de enviar y recibir. 0 mal | Sin hacer |
| C | `node probar.mjs`, prueba nueva del tipo «deslinde»: cartas de decisión | Elegir cualquier opción de una carta de decisión deja la cobertura como estaba. Fallar una carta de hecho sí la baja. Sacar una carta de decisión en el acto 2 tampoco la cambia: 42 la aparta a la vista para el acto 3 y sigue. La carta apartada no deja asiento en el acta | Sin hacer |
| C | `node probar.mjs`, prueba nueva del tipo «deslinde»: la niebla | Sellar en niebla una carta de hecho cuya zona es la niebla cuenta como acierto y abre su recorrido. Sellarla en otra zona baja la cobertura | Sin hacer |
| C | `node probar.mjs`, prueba nueva del acta: la elección | Tras elegir en una carta de decisión, el acta tiene un solo asiento nuevo, de clase «elección»: dice de qué carta sale, las opciones que había, la elegida y el motivo. Tras una carta de hecho sellada en niebla tiene dos: la carta y la elección de su recorrido. Ninguna clase de asiento se llama «carta de decisión» | Sin hacer |
| C | `node probar.mjs`, prueba nueva del acta: quién | En todos los asientos, «quién» es un papel (jugador, 42, Glosa…). Ninguno lleva el nombre de una persona ni una clave pública | Sin hacer |
| C | `node probar.mjs`, prueba nueva del acta: quién enmienda | Un reemplazo o una lápida que escribe un papel distinto del que escribió el asiento no cuenta. En local no se comprueba la identidad: eso lo hace el anfitrión en la red, con la firma | Sin hacer |
| C | `node probar.mjs`, prueba nueva del acta: obra y partida | Dos partidas sobre el mismo repositorio escriben en el mismo registro: los asientos de las dos llevan la misma obra | Sin hacer |
| C | `node probar.mjs`, prueba nueva del acta: apertura y cierre | Un reemplazo o una lápida que apunta a una apertura o a un cierre no entra en el registro | Sin hacer |
| C | `node anfitriones/tecous/probar.mjs`, prueba nueva: la página de 42 con el widget de la capa legal montado, contra el simulador | El puente recibe `ready` | Sin hacer |
| C | `node anfitriones/tecous/probar.mjs`, prueba nueva: la misma página sin el widget | La página de 42 sigue funcionando. Hoy solo está probado el puente suelto («sin widget en la página, el puente no hace nada y no rompe») | Sin hacer |
| C | `node anfitriones/oasis/probar.mjs`, prueba nueva: el plugin de enviar y recibir, contra el simulador | Lo que se envía se recibe igual | Sin hacer |
| C | `node anfitriones/oasis/probar.mjs`, prueba nueva: recibir dos veces | La segunda vez no duplica nada | Sin hacer |
| C | `node anfitriones/oasis/probar.mjs`, entero | En verde en cada paso: las 24 de hoy más las nuevas | Sin hacer |
| C | `node construir.mjs` y `wc -c dist/licencia.html` | La página sale y pesa menos de 100 KB (102 400 bytes, como lo mide la prueba) | Sin hacer |
| D · Instalarlo | `licencia abrir` | Se abre `http://localhost:3010/licencia.html` | Sin hacer |
| D | Abrir el catálogo (a ojo) | El juego 3 aparece en el catálogo con su ficha, como tercer pack. El plan dice «el tercero», pero el catálogo ya tiene tres entradas y la tercera es la página #LaLigaGate: el puesto está por decidir | Sin hacer |
| D | Jugar una partida entera en el navegador y descargar la gaceta (a ojo) | Las huellas de la gaceta cuadran al recalcularlas | Sin hacer |
| E · 42 con un modelo local | `ollama ps` y `enye status` | El modelo al 100 % en la GPU, y `ollama:<modelo>` detrás de 42. Detalle en el [apartado 5](#5--42-con-un-modelo-local-en-la-gpu) | Sin hacer |
| F · Registrar (sin comando) | Todavía sin comando | Entrada en la bitácora de la máquina, casillas al día y commits en los dos repos. Ningún `push` | Sin hacer |

La fase F no tiene comando en el plan: habrá que escribirlo antes de darla por cerrada. El plan tampoco
dice con qué herramienta se recalculan las huellas de la gaceta. Para la fase A el plan no decía cómo
ver que la segunda pasada «no cambia nada»: se ha hecho con `md5sum`.

Las filas de la niebla, de la carta de decisión que sale en el acto 2, de la elección, de «quién», de
quién enmienda, de obra y partida y de la apertura y el cierre comprueban reglas ya fijadas. Decidido
el 4 de diciembre de 2026. Las reglas están en [Juego](juego.md) y en [Acta](acta.md).

Las pruebas del widget van siempre contra el simulador de la capa legal. Montar el widget de verdad
pide una clave `pk_` y un dominio autorizado: queda fuera, y solo se haría con permiso expreso.

## 4 · Las tres voces de 42

42 es quien conduce la partida y responde a las preguntas. Podrá hablar con tres voces, y se elige una
según la situación: el guion que trae el pack, un modelo que corre en la propia máquina, o Claude con
una skill. Cada voz tiene su comprobación.

| Voz | Comando | Resultado esperado | Hoy | Estado |
|---|---|---|---|---|
| El guion del pack | `node probar.mjs`, prueba nueva con el pack del juego 3 | Sin ningún modelo encendido, 42 responde con los intercambios aprobados del pack | Con los packs que ya existen, la prueba «la página de 42 responde con los intercambios aprobados» pasa | Sin hacer |
| Un modelo local | `enye status` y una pregunta a 42 dentro del juego 3 (a ojo) | `enye status` dice `ollama:<modelo>` y 42 responde con ese modelo. Detalle en el [apartado 5](#5--42-con-un-modelo-local-en-la-gpu) | Las pruebas pasan con un Ollama de mentira. `systemctl is-active ollama` → `inactive` | Sin hacer |
| Claude con una skill | `/licenciando` (a ojo) | Abre la partida leyendo el pack como datos, 42 la conduce y, al cerrar, enseña el B.O.E. de esa partida. Avisa de que es un juego, no asesoramiento | La skill no existe: `ls -d ~/repos/ox/.claude/skills/licenciando` no la encuentra | Sin hacer |

Cómo se elige la voz en cada situación no está escrito todavía. Va en [«Sin decidir»](#sin-decidir).

## 5 · 42 con un modelo local en la GPU

Es la segunda de las tres voces. 42 puede responder con un modelo que corre en la propia máquina
(Ollama). El código que lo hace existe, y sus pruebas pasan con un Ollama de mentira. **Nunca se ha
probado con un Ollama de verdad.** Esta fase lo prueba, y de paso comprueba que el modelo usa la
tarjeta gráfica y no el procesador.

```mermaid
flowchart LR
  env["~/.config/enye/env<br>ENYE_MODELO=modelo<br>(el fichero no existe hoy)"]
  enye["enye off; enye on<br>lo pasa como OLLAMA_MODEL"]
  servir["servir.mjs<br>42: «ollama:modelo»"]
  ollama["Ollama<br>el modelo, en la GPU"]
  env --> enye --> servir --> ollama
  enye -.- c1["se comprueba con: enye status<br>servidor  active"]
  servir -.- c2["se comprueba con: enye status<br>42  modelo local: ollama:…"]
  ollama -.- c3["se comprueba con: ollama ps → 100 % GPU<br>nvidia-smi → memoria ocupada"]
  classDef pendiente stroke-dasharray: 5 4
  class env pendiente
```

La caja a trazos es lo único que falta por escribir: una línea. El resto ya existe y se ha leído en
el código (`servir.mjs` y el mando `enye`), pero no se ha visto funcionar con un modelo de verdad.

| Paso | Comando | Resultado esperado | Hoy |
|---|---|---|---|
| 1 · Encender | `ia on` | Ollama arrancado | `systemctl is-active ollama` → `inactive` |
| 2 · Ver que usa la GPU | `journalctl -u ollama -b \| grep -iE 'cuda\|gpu\|vram'` | Líneas que nombran la tarjeta y su memoria | Sin hacer |
| 2 | `ollama ps` | El modelo cargado, al 100 % en GPU | Sin hacer |
| 2 | `nvidia-smi` | Memoria de la tarjeta ocupada por Ollama | El controlador responde: RTX 3060 Laptop, 6144 MiB |
| 3 · Poner el modelo detrás de 42 | Una línea `ENYE_MODELO=<modelo>` en `~/.config/enye/env`; `enye off; enye on`; `enye status` | `enye status` dice `ollama:<modelo>` en la fila de 42 | El fichero no existe |
| 4 · Preguntar | Una pregunta a 42 dentro del juego 3 (a ojo) | 42 responde con el modelo. Se apunta la velocidad en tokens por segundo | Sin hacer |

El plan no fija qué modelo se usa ni qué velocidad se da por buena: se apunta la que salga. Con esta
fase se cierra además un pendiente de la máquina: comprobar que Ollama usa la GPU después del último
cambio de controlador.

## Sin decidir

Lo que hace falta decidir antes de poder escribir su comprobación. Mientras no se decida, no hay nada
que medir.

- **El ciclo del acta.** Se supone que la partida «baja lo aprobado y sube lo sellado»: baja la gaceta
  anterior y los intercambios aprobados para 42, y sube lo que la partida deja sellado. Es un
  supuesto: nadie lo ha confirmado.
- **Los identificadores.** Se supone que cada pieza del acta se llama `<OBRA>-<TIPO>-<fecha>`. También
  es un supuesto sin confirmar.
- **Cómo se elige la voz de 42.** Hay tres voces y se elige «según la situación». Quién elige y con
  qué orden no está escrito.
- **El puesto en el catálogo.** El catálogo ya tiene tres entradas. Falta decidir en qué puesto entra
  el juego 3.
- **El comando de la fase F.** Registrar no tiene comando. Hay que escribirlo antes de dar la fase por
  cerrada.
- **El modelo local.** No está elegido qué modelo se pone detrás de 42 ni qué velocidad se da por
  buena.

## Sin comprobar

Lo que el plan afirma o supone y nadie ha medido. Va aquí y no al texto como si fuera cierto.

- **Lo jurídico.** Nada de lo jurídico ha pasado por una jurista: ni las zonas de las cartas de hecho,
  ni las consecuencias que enseñan las cartas de decisión, ni los textos del acuerdo. El juego lo dirá
  en su portada. Es un juego, no asesoramiento.
- **La ruta de publicación de los guiones originales.** Los tres guiones del B.O.E. bajados de
  GitHub (publicar, recibir y sincronizar) llaman a `http://localhost:3000`: publican en
  `/api/publish` y leen de `/api/status` y `/api/feed`. En esta máquina el puerto 3000 es de otro
  programa y la red P2P (p. ej. Oasis) vive en el 3002. Hoy se ha buscado `/api/publish` en el código
  de la copia local y no está. No se ha mirado en otras versiones ni con la red encendida. Por eso el
  plugin envía y recibe solo contra el simulador.
- **La herramienta de publicar que sí existe.** `ssb-admin.js` tiene la orden `publish-json`. Se ha
  leído, no se ha ejecutado: publicar en una red P2P real no se puede deshacer.
- **Los campos de la red P2P, en marcha.** Los campos de `document` y la regla de la lápida se han
  leído en el código. No se ha visto un mensaje real con ellos.
- **Si está todo el material.** El guion de la fase A baja los ficheros que se llaman «boe» o
  «arrakis» y dos carpetas. Trajo 22. Quizá haya más material del teatro y del B.O.E. con otro nombre
  o en otra rama.
- **La carpeta con código de un proveedor.** En la máquina hay una carpeta local con código de un
  proveedor de capa legal. Ni se abre ni se toca. Nada de lo que aquí se dice sale de ella, y lo que
  contiene queda sin comprobar. En el juego será una carta de decisión: quien juega decide qué hace
  con ella.
- **42 con un modelo de verdad.** Nunca probado con un Ollama real. Tampoco se ha medido si el modelo
  cabe en los 6 GB de la tarjeta.
- **La capa legal de verdad.** El puente con la capa legal (p. ej. TECOUS) solo se ha probado contra
  su simulador. El identificador que el acta guardaría de ella saldrá, por tanto, del simulador.
- **Voz y gestos en el juego nuevo.** El plan dice que servirán sin tocar nada, porque el juego usa
  las órdenes que el kit ya entiende. No está probado: en «Fabricando consenso» (el juego 2) tampoco
  lo está.
- **El peso.** No se sabe si la página del juego 3 cabrá en 102 400 bytes. Nace con el mismo tope
  que las demás, y la de «Fabricando consenso» se queda a 478 de él. Ahora, además, lleva montado el
  widget.

## Qué queda fuera

Lo que estas comprobaciones no prueban, aunque todas salgan bien.

Todas las pruebas van contra simuladores: ninguna publica en una red P2P real (p. ej. Oasis) ni usa
una clave real de la capa legal (p. ej. TECOUS). Guardar el `snapshotId` en el cierre se prueba, por
tanto, solo contra el simulador.

**La sincronización entre clientes queda fuera.** El plugin es simple: envía y recibe. Que dos
clientes de la red se pongan de acuerdo entre sí no se construye ni se prueba en esta vuelta.

El widget de verdad también queda fuera: pide una clave `pk_` y un dominio autorizado, y darse de alta
como cliente solo se hace con permiso expreso. Tampoco se prueba que el juego esté publicado, ni la
validez jurídica del acuerdo: para eso hace falta una jurista. Qué pide permiso expreso y por qué está
en [Construcción](construccion.md#7--qué-pide-permiso-expreso).

---

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · [Acta](acta.md) · **Comprobaciones**

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
