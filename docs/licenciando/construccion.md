# Licenciando el consenso · construcción

*Ñ_SDK · juego 3 · piezas · las tres formas del B.O.E. · fases · permisos · 4 dic 2026 · v.000*

[← Ñ_SDK](../index.html) · [Juego](juego.md) · **Construcción** · [Comprobaciones](comprobaciones.md)

> **Esto es un plan: el juego todavía no existe.** Nada de lo que hay aquí está construido ni se ha
> jugado. Y nada de lo jurídico lo ha revisado una jurista: es un juego, no asesoramiento.

Estos tres documentos ordenan un plan de trabajo previo que no está publicado. Cuando aquí se lee «el
plan dice», es ese plan; lo que añade este documento se avisa en cada sitio.

Aquí está solo cómo se construye: qué piezas hacen falta, dónde vive cada una y en qué orden se hacen.
Cómo se juega está en [Juego](juego.md). Cómo se comprueba cada fase, y lo que nadie ha comprobado
todavía, está en [Comprobaciones](comprobaciones.md).

Qué es el B.O.E. de la partida se cuenta en [Juego](juego.md).

**Palabras de la casa.** El kit es lo común de Ñ_SDK: el núcleo, las entradas (teclado, voz y gestos),
las voces de 42, `servir.mjs` y `construir.mjs`. Un pack es el contenido de un juego, como datos. Un
anfitrión es el sitio donde corre el juego: cada producto ajeno tiene su carpeta en `anfitriones/`. La
página suelta es el juego construido en un solo fichero HTML, que se abre sin servidor; no es
#LaLigaGate, la página del catálogo que no es un pack. El `snapshotId` es el identificador que la capa
legal da a la versión del documento que se acepta.

Este documento existe en dos formatos, con el mismo contenido: `construccion.md` (este) y
`construccion.html`, con la piel de `../puesta-en-marcha/`.

## 1 · El recorrido del acta

La partida escribe en un acta. El acta es un registro que solo crece: no se corrige, se añade. De ella
salen las tres formas que el B.O.E. ya tiene escritas, y una de las tres sube a la red P2P y baja de
ella.

```mermaid
flowchart TB
  subgraph partida["La partida escribe"]
    direction LR
    p1["1 · Inventario<br>las piezas del repo"] --> p2["2 · Deslinde<br>cada carta, sellada en su zona"] --> p3["3 · Papel<br>el acuerdo en tres capas"] --> p4["4 · Sello<br>cierre y firmas"]
  end
  acta["EL ACTA · nucleo/acta.mjs<br>registro que solo crece · cada anotación con su huella SHA-256 · no nombra a nadie"]
  p1 -->|"GENESIS · snapshot_in: commit y huellas"| acta
  p2 -->|"DESLINDE · una anotación por carta sellada"| acta
  p3 -->|"ACUERDO · el acuerdo"| acta
  p4 -->|"summary_out y firmas"| acta
  subgraph formas["Tres formas del mismo registro"]
    sesion["Sesión<br>scriptorium-boe/0.1<br>boe.block#0 abre · summary_out cierra"]
    gaceta["Gaceta<br>boe-AAAA-MM-DD.json<br>sumario y secciones, para leer"]
    mensaje["Mensaje de red<br>scriptorium-boe, versión 1.0.0<br>uno por anotación, con su huella"]
  end
  acta -->|"abre y cierra la partida"| sesion
  acta -->|"se descarga de la página"| gaceta
  acta -->|"boe.mjs la convierte"| mensaje
  legal["Capa legal (p. ej. TECOUS)<br>su puente da el snapshotId<br>anfitriones/tecous/ · ya existe"] -.->|"el snapshotId se guarda dentro de summary_out"| sesion
  mensaje -->|"publicar lo nuevo"| sim["Simulador de red P2P (p. ej. Oasis)<br>ya existe<br>anfitriones/oasis/simulador/"]
  sim -->|"recibir y fusionar"| mensaje
  mensaje -.-> real["Red P2P real (p. ej. Oasis)<br>solo con permiso expreso:<br>lo publicado no se borra"]
```

Línea continua: lo que el plan construye. A trazos: lo ajeno. La capa legal ya tiene puente. La red
P2P real no entra sin permiso expreso. Qué pasa en cada acto está en
[Juego](juego.md#3--los-cuatro-actos).

[Juego](juego.md#6--qué-queda-escrito-en-el-acta) llama a las cuatro anotaciones por su nombre llano.
En el registro se llaman así:

| En Juego | En el registro |
|---|---|
| Apertura (acto 1) | `GENESIS`, con el campo `snapshot_in`: el commit de partida y las huellas |
| Deslinde (acto 2) | Una disposición `DESLINDE` por cada carta sellada |
| Acuerdo (acto 3) | Disposición `ACUERDO` |
| Cierre (acto 4) | `summary_out`, con las firmas |

## 2 · Las tres formas del B.O.E.

El B.O.E. está escrito de tres maneras en el repo del Scriptorium
([escrivivir-co/aleph-scriptorium](https://github.com/escrivivir-co/aleph-scriptorium/tree/integration/beta/scriptorium),
rama `integration/beta/scriptorium`) y en la sala Parlament, una página del Scriptorium que presenta
Arrakis Theater y la forma de sesión del B.O.E. El juego usa las tres, cada una para una cosa.

| Forma | Cómo se reconoce | Qué lleva | Para qué la usa el juego |
|---|---|---|---|
| Gaceta | Un fichero por día: `boe-AAAA-MM-DD.json` | `fecha`, `numero`, `sumario` y `secciones`. Cada disposición tiene un identificador que empieza por `ARRAKIS-<TIPO>-` y acaba en la fecha. No se cambia: solo se le añade | Leerla y guardarla. La página suelta deja descargar el acta con esta forma |
| Mensaje de red | `type: "scriptorium-boe"`, versión 1.0.0 | `obra_id`; `entrada` con `timestamp`, `tipo`, `actor`, `contenido` y `hash`; `origen` con `scriptorium_id` y `autor_pubkey` | Viajar. Cada anotación del acta sube a la red P2P como un mensaje |
| Sesión | `scriptorium-boe/0.1` | `boe.block#0` con `snapshot_in`, y `summary_out` con `hash_boe`, `signatures` y `target_main_action` | Abrir y cerrar la partida. El cierre guarda además el `snapshotId` de la capa legal |

La forma de sesión trae una regla escrita: «lo que no pasa por BOE + summary_out + firma no existe
para Oasis». En el original, la gaceta la lleva un agente llamado `BOE`; el agente `Arrakis` es el
director del teatro.

- **Por decidir al escribir el mapeo.** En el material bajado la gaceta aparece con dos formas
  distintas de `sumario` y `secciones`: la de la ficha del agente `BOE` y la del fichero de ejemplo
  `boe-2025-12-20.json`. También difiere el identificador: `ARRAKIS-GENESIS-2025-10-15` en la ficha
  del agente; `ARRAKIS-GENESIS-20251220` y `ARRAKIS-ACTOR-ALEPH-20251220` en el fichero de ejemplo.
  El plan no dice cuál sigue el acta al descargarse.

## 3 · Cómo sube y baja de la red P2P

El Scriptorium tiene tres guiones para mover el B.O.E. por una red P2P (p. ej. Oasis). El plan los
rehace en un solo fichero, `anfitriones/oasis/boe.mjs`, que es de la carpeta de ese anfitrión: el kit
no lo importa ni lo nombra.

| Guion | Sentido | Qué hace |
|---|---|---|
| Publicar | Sube | Convierte en mensajes las anotaciones que aún no se han publicado y las manda |
| Recibir | Baja | Lee los mensajes, se queda con los de la misma obra, añade los que no tenía (los distingue por su `hash`) y ordena por fecha. Si dos tienen la misma fecha, por `hash` |
| Sincronizar | Los dos | Publica y después recibe |

En el plan, publicar y recibir van **solo contra el simulador**. Los guiones originales publican en
una dirección local que no se ha encontrado en esta máquina: el detalle está en
[Comprobaciones](comprobaciones.md#sin-comprobar).

Recibir nunca borra ni pisa: dos anotaciones con la misma fecha se quedan las dos. Es la misma regla del
acta, que solo crece.

## 4 · Las piezas y dónde vive cada una

Hay cuatro sitios. Todos son carpetas locales; ninguno se publica sin permiso.

| Sitio | Qué es |
|---|---|
| `tablero/b-sdk/` | Carpeta nueva (B de B.O.E.) junto a los demás repos de `~/repos/tablero/`. Guarda la copia del B.O.E. original |
| `tablero/enye_tecous-sdk/` | Un clon local de ñ, que no está en GitHub. Aquí se construye primero, en la rama `licencia` |
| `tablero/ñ-sdk/` | Este repo. Recibe el juego cuando ya funciona en el clon |
| `ox` | El repo que cuida la máquina donde se monta (`~/repos/ox`): sus instaladores, sus mandos y su bitácora |

| Pieza | Dónde | Qué hace | Fase |
|---|---|---|:-:|
| Copia del B.O.E. | `b-sdk/originales/` | Los ficheros de GitHub tal cual: los agentes `boe` y `arrakis`, los guiones `boe-*`, publicar, recibir y sincronizar, `teatro-generar-boe`, la carpeta `.arrakis/`, la gaceta de ejemplo y la licencia | A |
| Papeles de la copia | `b-sdk/PROCEDENCIA.md`, `MAPEO.md`, `README.md` | De dónde viene cada fichero (repo, rama, commit y fecha); cómo encajan las tres formas y qué enlaces de la sala Parlament están rotos; qué es la carpeta y cómo se pone al día | A |
| Script de traída | `ox/scripts/13-tablero-boe.sh` | Baja esos ficheros por HTTPS público y reescribe `PROCEDENCIA.md`. Se puede repetir. El número 13 estaba libre el día de la medida: ver [Comprobaciones](comprobaciones.md#1--el-punto-de-partida-medido-hoy) | A |
| Skill | `ox/.claude/skills/licenciando/SKILL.md` | La orden `/licenciando`: conduce una partida en la terminal leyendo el pack como datos | B |
| Tipo de pack «deslinde» | `nucleo/contenido.mjs`, `construir.mjs`, `nucleo/deslinde.mjs` | La revisión del contenido, la entrada del tipo en `POR_TIPO`, y el motor con su pantalla, junto a `recorrido.mjs` | C |
| Acta | `nucleo/acta.mjs` | El registro que solo crece, con huellas SHA-256 hechas con WebCrypto. No nombra a nadie | C |
| Pack | `packs/licencia/` | `contenido.json` (elenco, cartas, capas y fuentes), `intercambios.json` (lo que 42 tiene aprobado saber) y `thumbnail.svg` | C |
| Subir y bajar | `anfitriones/oasis/boe.mjs` | Convierte el acta en mensajes de red y los publica y recibe contra el simulador | C |
| Enlace con la capa legal | el cierre del acta y `anfitriones/tecous/` | El `summary_out` guarda el `snapshotId` que da el puente | C |
| Pruebas | `probar.mjs`, `anfitriones/oasis/probar.mjs` | Las del tipo y el acta en la raíz; las de subir y bajar, en la carpeta del anfitrión | C |
| Página del juego | `dist/licencia.html` | La saca `construir.mjs`. Tiene que pesar menos de 100 KB | C |
| Sitio en el catálogo | `docs/catalogo.html`, `docs/jugar/` | El juego entra en el catálogo como tercer pack. El plan dice «tercero», pero el catálogo ya tiene tres entradas y la tercera es la página #LaLigaGate, que no es un pack: queda por decidir el puesto. `CHANGELOG.md` y `ESTADO.md` se ponen al día | D |
| Mando | `ox/bin/licencia`, `ox/scripts/78-licencia-launcher.sh` | Encender, apagar y abrir el juego, con su icono. Fila nueva en la tabla de mandos de ox | D |

Las rutas sin carpeta delante son de ñ: primero en el clon, después en este repo.

## 5 · Las fases, de la A a la F

Seis fases, en este orden. La verificación de cada una, con su comando y lo que tiene que salir, está
en [Comprobaciones](comprobaciones.md#3--la-comprobación-de-cada-fase).

```mermaid
flowchart LR
  a["Fase A<br>traer el B.O.E.<br>b-sdk/ y ox"] --> b["Fase B<br>jugar y la skill<br>ox"]
  b --> c["Fase C<br>tipo, acta y pack<br>enye_tecous-sdk"]
  c --> d["Fase D<br>instalarlo<br>ñ-sdk y ox"]
  d --> e["Fase E<br>42 con modelo local<br>ox: sus servicios"]
  e --> f["Fase F<br>registrar<br>commits, sin push"]
```

Debajo de cada fase, el sitio donde se trabaja. Casi toda la obra está en la fase C. La fase E no
construye nada del juego: prueba 42 con un modelo local, algo que el kit ya trae.

### A · Traer el B.O.E.

- Se crea `tablero/b-sdk/`, al estilo de sus vecinas `j-sdk` y `k-sdk`, dos carpetas de `tablero/` que
  guardan material traído de fuera (las dos llevan `PROCEDENCIA.md` y `README.md`; `k-sdk`, además,
  `MAPEO.md`), con una carpeta nueva `originales/`.
- Se escribe `ox/scripts/13-tablero-boe.sh`, para que la máquina sepa volver a traerlo.
- Sobre GitHub, solo lectura. El clon local del Scriptorium (`~/repos/aleph`) no se toca.
- La copia de la sala Parlament que hay en ese clon es un resumen, y seis de sus siete enlaces a
  GitHub dan 404 (medido el 4 dic 2026; el de `LICENSE.md` responde: ver
  [Comprobaciones](comprobaciones.md#1--el-punto-de-partida-medido-hoy)). Por eso el material se trae
  de GitHub y los enlaces rotos se apuntan en `MAPEO.md`.

### B · Jugar y la skill

- Primero se juega una partida de verdad, sin programa: quien mueve los hilos hace de 42 y del elenco
  y lleva el acta a mano. Lo que salga se apunta para el pack.
- Después se escribe la skill `/licenciando`, para repetir la partida cuando se quiera. Quién habla y
  cómo, en [Juego](juego.md#4--el-reparto).
- La skill lee el pack como datos (`packs/licencia/`) y puede mirar el repo de quien juega, en solo
  lectura.
- Lleva el B.O.E. de la partida y lo enseña al cerrar.
- Sala limpia: se trabaja solo con la interfaz pública, sin abrir código privativo ajeno. La carpeta
  `tablero/tecous_code/` sigue sin abrirse.
- Avisa siempre de que es un juego y no asesoramiento.

### C · El pack, en el clon

Se trabaja en `tablero/enye_tecous-sdk`, rama `licencia`. Ese clon va por detrás de ñ-sdk: no tiene el
juego «Fabricando consenso» ni el catálogo, y todavía usa el nombre antiguo, `anfitriones/tcu`, para
la carpeta que aquí es `anfitriones/tecous`.

1. **Ponerlo al día.** Traer `main` de ñ-sdk por un remoto local y fusionar. El clon ya tiene un
   remoto que apunta ahí y va 3 commits por detrás, sin divergencia (medido el 4 dic 2026: ver
   [Comprobaciones](comprobaciones.md#1--el-punto-de-partida-medido-hoy)); queda por decidir si se usa
   ese remoto o el `enye` que pide el plan. Si hay un conflicto que no sea trivial, se para y se
   consulta.
2. **El tipo «deslinde».** Revisión del contenido en `nucleo/contenido.mjs`, entrada en `POR_TIPO`,
   motor y pantalla en `nucleo/deslinde.mjs`, y sus pruebas.
3. **El acta.** `nucleo/acta.mjs`. La página suelta deja descargarla como gaceta.
4. **El pack.** `packs/licencia/` con sus tres ficheros.
5. **Subir y bajar.** `anfitriones/oasis/boe.mjs`, contra el simulador, con sus pruebas.
6. **La capa legal.** El cierre guarda el `snapshotId` que da el puente de `anfitriones/tecous/`.
7. **Construir.** `node construir.mjs` saca `dist/licencia.html`.

### D · Instalarlo

- La rama `licencia` se trae a `tablero/ñ-sdk` y se construye.
- El juego se añade como tercer pack en `docs/catalogo.html` y en `docs/jugar/` (el puesto, por
  decidir: ver la tabla del apartado 4). `CHANGELOG.md` y `ESTADO.md`, al día.
- En ox, el mando `bin/licencia` y su instalador `scripts/78-licencia-launcher.sh`, y una fila nueva
  en su tabla de mandos.

### E · 42 con un modelo local

- No se escribe código. Se encienden los servicios de la máquina y se le dice a ñ qué modelo usar:
  `ENYE_MODELO=<modelo>` en `~/.config/enye/env`.
- El modelo no está elegido. Los pasos y lo que hay que ver en cada uno están en
  [Comprobaciones](comprobaciones.md#4--42-con-un-modelo-local-en-la-gpu).

### F · Registrar

- En ox: entrada en `BITACORA.md`, casillas en `ROADMAP.md` y commit en `main`.
- En tablero: commits en `enye_tecous-sdk` y en `ñ-sdk`. **Sin push.**

## 6 · Qué se reutiliza

Casi todo el suelo ya está. Esto es lo que el plan aprovecha sin rehacerlo.

| Qué | Dónde | Cómo se usa |
|---|---|---|
| El kit y sus dos tipos de pack | `nucleo/contenido.mjs`, `construir.mjs` | «deslinde» entra como tercer tipo, igual que entró «recorridos» |
| El elenco y las capas | `packs/consenso/contenido.json` | Tal cual |
| Las intenciones | `nucleo/intenciones.mjs` | `marcar`, `sellar`, `elegir`, `seguir` y `preguntar`. No se toca ninguna entrada: ni teclado, ni voz, ni gestos |
| 42 con un modelo local | `ia/cuarentaydos.mjs`, `servir.mjs` | Responde sobre los intercambios aprobados del pack |
| Puente con la capa legal | `anfitriones/tecous/` | Da el `snapshotId` |
| Simulador de red P2P | `anfitriones/oasis/` | Recibe y devuelve los mensajes del B.O.E. |
| El mando de otro juego | `ox/bin/consenso`, `ox/scripts/77` | Se copia el patrón para `licencia` |
| La forma de las carpetas vecinas | `tablero/j-sdk`, `tablero/k-sdk` | Modelo para `b-sdk`: `PROCEDENCIA.md`, `README.md` y, de `k-sdk`, `MAPEO.md`. `originales/` es nueva |

Que una pieza exista no quiere decir que esté probada. Hasta dónde lo está cada una, y lo que hay que
medir antes de tocar nada, está en [Comprobaciones](comprobaciones.md).

## 7 · Qué pide permiso expreso

Nada de esto se hace porque el plan lo nombre. Se pregunta cada vez.

| Qué | Por qué |
|---|---|
| Bajar los ficheros del B.O.E. (fase A) | Son de terceros, y las leyes de este repo (`AGENTS.md`, ley 3) piden permiso para bajarlos |
| `git push` y GitHub Pages | Es publicar. El plan decía que la sesión de GitHub no valía; mirado el 4 dic 2026, `gh auth status` la da por abierta (ver [Comprobaciones](comprobaciones.md#1--el-punto-de-partida-medido-hoy)). Se vuelve a mirar antes de subir |
| Publicar en una red P2P real (p. ej. Oasis) | Un mensaje publicado allí no se borra |
| Usar una clave real de la capa legal (p. ej. una clave pública `pk_` de TECOUS) | Es salir del simulador y entrar en el producto de otro |
| Abrir `tablero/tecous_code/` | Es código privativo ajeno. El plan trabaja en sala limpia, solo con la interfaz pública |

- **Fuera de este plan.** Un sustituto propio y libre de la pieza que la capa legal (p. ej. TECOUS)
  pone en la página, compatible con su cola de órdenes. Queda para otra vuelta.

---

[← Ñ_SDK](../index.html) · [Juego](juego.md) · **Construcción** · [Comprobaciones](comprobaciones.md)

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
