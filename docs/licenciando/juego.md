# Licenciando el consenso · el juego

*Ñ_SDK · juego 3 · qué es libre, qué es de otro y dónde se tocan · 4 dic 2026 · v.003*

[← Ñ_SDK](../index.html) · **Juego** · [Construcción](construccion.md) · [Acta](acta.md) · [Comprobaciones](comprobaciones.md)

> **Escrito como plan el 4 de diciembre de 2026, antes de construir. El juego ya existe y se juega en
> [el portal](https://alephscriptorium-eng.github.io/ENYE_SDK/jugar/licencia.html) (versión 0.3.0). Lo que
> sigue espera su puesta al día: donde dice que algo falta, compruébalo en `ESTADO.md`.** Decía entonces: Nada de lo que hay aquí está construido ni se ha
> jugado. Y nada de lo jurídico lo ha revisado una jurista: es un juego, no asesoramiento.

Estos documentos ordenan un plan de trabajo previo que no está publicado, con las decisiones que se
tomaron sobre él el 4 de diciembre de 2026; donde chocan, mandan las decisiones. Cuando aquí se lee «el
plan dice», es ese plan ya corregido; lo que añade este documento se avisa en cada sitio.

Un teatro con acta. Alguien trae un repositorio publicado y quiere saber qué parte es libre, qué parte
es de otro y dónde se tocan. 42, la anfitriona de los juegos de ñ, conduce; un elenco de siete
personajes ([apartado 5](#5--el-reparto)) ayuda a deslindar, y un boletín (el B.O.E. de la partida) lo
deja escrito. El juego no receta una licencia: ayuda a elegirla. El lema del juego es «De y entre los
límites privativo/libre».

«B.O.E.» es aquí el registro de Arrakis Theater, el teatro del Scriptorium (el proyecto al que
pertenece ñ): un boletín donde queda escrito lo que pasa en una obra. No es el boletín del Estado.

Este documento cuenta solo a qué se juega. Cómo se haría está en [Construcción](construccion.md); qué
se escribe en el acta y cómo cambia, en [Acta](acta.md); cómo se sabría que funciona, en
[Comprobaciones](comprobaciones.md).

Este documento existe en dos formatos, con el mismo contenido: `juego.md` (este) y `juego.html`, con
la piel de `../puesta-en-marcha/`.

## 1 · La dinámica: deslinde

Los dos packs que ñ tiene hoy son un test (42 afirma y tú decides) y unos recorridos (eliges camino);
el catálogo lista además una página suelta, #LaLigaGate. Este sería una tercera dinámica: una mesa con
tres zonas y una cuarta para la duda. Cada pieza del repositorio es una carta, y jugar es decidir en
qué zona cae.

Hay dos clases de carta. Las **de hecho** tienen una zona cierta: fallarla cuesta cobertura. Las **de
decisión** no tienen acierto ni fallo: cada miembro del elenco enseña una consecuencia, elige quien
juega, y la elección queda en el acta con su motivo.

```mermaid
flowchart LR
  subgraph mesa["La mesa"]
    privativo["PRIVATIVO<br>de otro, con sus condiciones<br>6 · Material de mecenas"]
    comun["TERRENO COMÚN<br>donde lo libre y lo ajeno se tocan<br>5 · Puente a la capa legal"]
    libre["LIBRE<br>se puede copiar, cambiar y repartir<br>2 · package.json<br>3 · MediaPipe<br>4 · Red P2P leída<br>7 · Textos del elenco"]
  end
  subgraph duda["La duda"]
    niebla["NIEBLA<br>una zona más: aún no se sabe<br>8 · Lo que escribe una IA<br>10 · Licencia no reconocida"]
  end
  subgraph fuera["Fuera de las zonas"]
    decision["CARTAS DE DECISIÓN<br>sin acierto ni fallo: el elenco enseña<br>consecuencias y elige quien juega<br>1 · LICENSE.md<br>9 · «Intención de bromear»<br>11 · Código de un proveedor<br>12 · El kit publicado sin licencia"]
  end
  juega([Quien juega]) -->|"marca una zona y después sella"| mesa
  juega -->|"también es una zona: se marca y se sella"| duda
  juega -->|"elige, y dice por qué"| fuera
  niebla -.->|"al sellarla, abre un recorrido corto"| recorrido["Recorrido<br>acaba en una elección, con su motivo"]
  mesa --> marcador["Marcador de cobertura<br>lo lleva Censo · lo baja fallar una carta de hecho"]
  duda --> marcador
```

Las zonas previstas son las del plan, no un dictamen, y solo las tienen las cartas de hecho. Qué
significa cada zona en una frase es redacción de este documento; el plan solo fija sus nombres.

**La niebla es una zona, no una clase de carta.** Decidido el 4 de diciembre de 2026. Una carta de
hecho cuya zona es «niebla» se acierta sellándola en niebla; sellarla en otra zona cuesta cobertura.
Al sellarla abre un recorrido corto, que acaba en una elección de quien juega, con su motivo. En el
acta deja dos asientos: la carta sellada en niebla y la elección.

La cobertura es el marcador de la partida. El plan no dice qué mide exactamente: solo que fallar una
carta de hecho la baja y que Censo la cierra.

En la página, al elegir una carta de hecho se ilumina la zona que el plan le tiene prevista. Al elegir
una de decisión no se ilumina ninguna: el texto dice qué se decide.

Se jugaría con lo que ñ ya entiende: marcar, sellar, elegir, seguir y preguntar. Por eso valdrían el
teclado, la voz y los gestos sin añadir nada; no está probado, y así consta en
[Comprobaciones](comprobaciones.md#sin-comprobar). Marcar y sellar van separados a propósito: un gesto
mal leído no puede costarle una carta a nadie.

## 2 · Las doce cartas del caso de ejemplo

El caso se llama «un SDK libre en GitHub». Casi todas sus cartas salen de un repositorio de verdad, el
de Ñ_SDK, y se pueden ir a mirar. La 9 sale de repositorios hermanos. De la 6 el repo solo guarda la
nota: el material es privado, de mecenas. La 11 no está en el repositorio: está en el disco de quien
juega. La 12 sale de un repo hermano, público y sin `LICENSE`.

| N.º | Carta | De dónde sale | Clase | Zona prevista |
|:-:|---|---|---|---|
| 1 | La licencia del repositorio. Hoy es GPL-3.0-or-later más la capa «Animus Iocandi» («intención de bromear», en latín) | `LICENSE.md` | **De decisión** | Ninguna: se elige |
| 2 | El paquete dice «SEE LICENSE IN…» en vez de un nombre de licencia | `package.json` | De hecho | Libre |
| 3 | MediaPipe, el motor que lee los dedos ante la cámara, con licencia Apache-2.0: tres ficheros fijados dentro del repositorio | `externos.json` | De hecho | Libre |
| 4 | Una red P2P con licencia AGPL-3.0, leída pero no incluida | `externos.json` | De hecho | Libre |
| 5 | Un puente sobre la interfaz pública de una capa legal | `anfitriones/tecous/` | De hecho | Terreno común |
| 6 | Tutoriales de un tercero, privados y para sus mecenas, sin licencia en su raíz (su autor dio permiso para publicar con acreditación). ñ solo guarda notas propias sobre ellos | `notas/fun-with-cv.md` | De hecho | Privativo |
| 7 | Los textos del elenco | `packs/` | De hecho | Libre, con licencia de texto |
| 8 | Lo que escribe una IA generativa | Los commits con la línea `Co-Authored-By` | De hecho | Niebla |
| 9 | Una licencia que declara «intención de bromear» | La AIPL v1.0 («Animus Iocandi Public License») de otros repositorios del Scriptorium, p. ej. [aleph-scriptorium](https://github.com/escrivivir-co/aleph-scriptorium/tree/integration/beta/scriptorium). No es la de la carta 1, aunque el `LICENSE.md` de Ñ_SDK llame «AIPLv1» a la suya | **De decisión** | Ninguna: se elige |
| 10 | GitHub no reconoce la licencia y la marca `NOASSERTION` | La ficha del repositorio en GitHub | De hecho | Niebla |
| 11 | Código de un proveedor en tu disco. Quien juega decide cómo alojarlo o qué hacer con él | El disco de quien juega, fuera del repositorio | **De decisión** | Ninguna: se elige |
| 12 | El kit publicado sin licencia. Quien juega elige con qué licencia sale | Un repo hermano, público y sin `LICENSE`: un starter kit recién subido | **De decisión** | Ninguna: se elige |

Las cartas 8 y 10 son de hecho y su zona es la niebla: se aciertan sellándolas ahí, y cada una abre
después su recorrido corto. Las cuatro cartas de decisión se juegan en el acto 3
([apartado 4](#4--la-elección-y-la-protesta)). Cada carta llevaría además las frases del elenco;
todavía no están escritas.

El juego no nombra a ningún producto ajeno: dice «capa legal» (p. ej. TECOUS) y «red P2P» (p. ej.
Oasis). Mañana podrían ser otros.

## 3 · Los cinco actos

Una partida va de vaciar los bolsillos a publicar. Cada acto deja algo escrito en el acta.

```mermaid
flowchart LR
  a1["1 · Inventario<br>se vacían los bolsillos:<br>las piezas del repo, en cartas"] --> a2["2 · Deslinde<br>cada carta de hecho, a su zona;<br>se sella y el elenco reacciona"]
  a2 --> a3["3 · La elección<br>las cartas de decisión:<br>consecuencias a la vista<br>y elige quien juega"]
  a3 --> a4["4 · Papel<br>Glosa, Llana y Trazo montan<br>el acuerdo en tres capas"]
  a4 --> a5["5 · Sello<br>Nodo publica y Censo cierra<br>el marcador de cobertura"]
  a1 -.-> b1["Apertura<br>el commit y sus huellas"]
  a2 -.-> b2["Carta sellada<br>elección (si cae en niebla)"]
  a3 -.-> b3["Elección<br>lo elegido y su motivo"]
  a4 -.-> b4["Acuerdo<br>el papel montado"]
  a5 -.-> b5["Cierre<br>resumen, firmas y subida"]
  b5 --> red["Red P2P (p. ej. Oasis)"]
```

A trazos, lo que cada acto deja escrito. El acta es un boletín al que solo se añade: lo escrito no se
corrige ni se borra. El acto 2 deja un asiento por cada carta sellada y, si la carta cae en niebla,
también la elección de su recorrido. El acto 3 deja una elección por cada carta de decisión.

**Hay una sola clase «elección».** Decidido el 4 de diciembre de 2026. Una elección lleva de qué
carta sale (una carta de decisión, o una carta de hecho sellada en niebla), las opciones que había,
la elegida y el motivo. La carta de decisión no deja un asiento propio.

En el acto 2 se juegan las cartas de hecho: fallar cuesta cobertura. Una carta de hecho sellada en
niebla abre ahí mismo su recorrido corto, que acaba en una elección con su motivo.

**Las cartas de decisión se juegan en el acto 3, «La elección»**, donde no se puede fallar. Decidido
el 4 de diciembre de 2026. Si quien juega saca una carta de decisión en el acto 2, 42 no la rechaza:
la aparta a la vista («esta la guardo para la elección») y sigue. Apartarla no cuesta cobertura.

**La carta apartada no deja asiento.** Decidido el 4 de diciembre de 2026. Se ve en pantalla, pero no
se escribe en el acta. La carta aparece en el acta cuando se elige en el acto 3.

## 4 · La elección y la protesta

El juego no receta una licencia: ayuda a elegirla. En el acto 3 salen las cartas de decisión,
también las que 42 apartó en el acto 2. En cada una, cada miembro del elenco enseña una consecuencia
y elige quien juega. No hay acierto ni fallo. La elección queda en el acta con su motivo.

Sobre la licencia, la elección pone sobre la mesa estas opciones. No hay jerarquía: el orden de la
lista no dice nada.

- La GPL sola.
- La GPL con la capa «Animus Iocandi». Es lo que hoy dice el `LICENSE.md` de Ñ_SDK (carta 1).
- La AIPL v1.0, una parodia declarada (carta 9).
- La protesta como manifiesto aparte, fuera de la licencia.
- Una licencia de textos (Creative Commons).
- Una declaración de procedencia de lo generado por IA.

La carta 11 se decide igual: quien juega elige cómo alojar ese código o qué hacer con él. Sus opciones
no están escritas.

**La protesta.** «Animus Iocandi» lleva dentro una protesta, y el juego la trata como tema: se juega
con ella. Denuncia, como mínimo, dos cosas:

- Que se entrenen modelos con código copyleft sin respetar su licencia.
- La obra generada sin autor.

La lista queda abierta a propósito: se completa con lo que salga al jugar.

## 5 · El reparto

El juego toma el reparto de Arrakis Theater: alguien conduce, un elenco actúa, hay público y alguien
lleva el boletín entre bastidores. Arrakis Theater y su B.O.E. están publicados en
[el repositorio del Scriptorium en GitHub](https://github.com/escrivivir-co/aleph-scriptorium/tree/integration/beta/scriptorium).

| Papel en Arrakis Theater | En este juego |
|---|---|
| Maestra de ceremonias: conduce y da los turnos | **42** |
| Elenco en pantalla | Glosa, Llana, Trazo, Fiel, Eco, Nodo y Censo |
| Público | Quien juega y, si la partida se emite en directo, quienes la siguen por el chat |
| Casa Arrakis, en las sombras | Quien mueve los hilos (una persona o el servidor): abre y cierra el B.O.E. |

En el caso de ejemplo quien juega es Martín, del equipo de Ñ_SDK, que trae ese mismo repositorio.

El elenco es el mismo de «Fabricando consenso», sin cambios. Lo que sabe hacer cada personaje viene de
allí; lo que haría en este juego es lo que dice el plan.

| Personaje | Oficio | Qué sabe hacer | En este juego |
|---|---|---|---|
| 42 | La anfitriona | Recibe, pregunta qué traes y te presenta a quien sabe | Maestra de ceremonias: conduce la partida y da los turnos |
| Glosa | Jurista | Lee el papel entero y anota al margen qué obliga, a quién y desde cuándo | Monta el papel (acto 4) |
| Llana | Lenguaje llano | Lo dice para que se entienda a la primera | Monta el papel (acto 4) |
| Trazo | Diseño legal | Dibuja lo que se ve en dos segundos | Monta el papel (acto 4) |
| Fiel | El fiel de la balanza | Pone la ley al lado: plazos, cifras y artículos | Reacciona a las cartas y enseña una consecuencia en las de decisión |
| Eco | Accesibilidad y lenguas | Hace que llegue a todo el mundo | Reacciona a las cartas y enseña una consecuencia en las de decisión |
| Nodo | Publicación | Lo publica en la web y en la red P2P, firmado y con fecha | Publica el cierre (acto 5) |
| Censo | Recuento | Cuenta qué se abre, qué se firma y cuánto se tarda | Lleva el marcador de cobertura y lo cierra (acto 5) |

En las cartas de decisión, todo el elenco enseña una consecuencia, cada personaje la suya.

**42 tiene tres voces**, y se usa una u otra según la situación: el guion del pack, un modelo local, y
una persona o un agente que mueve los hilos en directo. Cómo se elige y cómo se enchufa cada una está
en [Construcción](construccion.md).

**Junto a 42, la capa legal.** En la página del juego, quien juega ve al lado de 42 el widget de una
capa legal (p. ej. TECOUS). Cómo se monta está en [Construcción](construccion.md).

## 6 · El papel, en tres capas

El acto 4 saca un acuerdo que se puede leer de tres maneras, de la más rápida a la más completa. Es
la misma idea de las capas legales (p. ej. TECOUS) y la que el elenco ya usa en «Fabricando consenso».

| Capa | Qué es | Quién la monta |
|---|---|---|
| Icono | Lo que se ve en dos segundos | Trazo |
| Resumen | Lo mismo, dicho para que se entienda a la primera | Llana |
| Original | El texto entero, con sus notas al margen | Glosa |

El plan dice que las tres montan el papel y que las capas son tres. Qué capa hace cada una se deduce
aquí de su oficio; no está fijado.

## 7 · Qué queda escrito en el acta

Cada acto deja su anotación en el B.O.E. de la partida, un boletín al que solo se añade y que se enseña
al cerrar; qué dice cada anotación y cómo cambia el boletín está en [Acta](acta.md).

Decidido el 4 de diciembre de 2026, sobre el acta: tres cosas. Cada repositorio que se
deslinda es una obra, y la partida es la sesión: varias partidas sobre el mismo repositorio escriben
en el mismo registro. En cada anotación, «quién» es solo un papel (jugador, 42, Glosa…): no lleva el
nombre de una persona ni una clave pública. La identidad real aparece únicamente en la firma, al
subir a la red. En el caso de ejemplo, el acta diría «jugador», no «Martín». Y la apertura y el
cierre no admiten reemplazo ni lápida: una partida mal cerrada se cierra con otra partida.

## Sin decidir todavía

- **Las frases del elenco.** El plan dice que cada carta las lleva, pero no están escritas. Saldrían
  de una primera partida jugada de verdad, antes de escribir el pack.
- **La cobertura.** Se sabe que fallar una carta de hecho la baja y que Censo la cierra. El plan tampoco dice
  qué mide exactamente. No hay cifras: ni cuánto vale una carta ni cuánto cuesta un fallo.
- **El contenido de los recorridos.** Las cartas 8 y 10 abren uno cada una al sellarse. Qué pasos
  tiene cada recorrido y qué opciones ofrece su elección no está escrito.
- **Las zonas previstas.** Son las del plan y solo las tienen las cartas de hecho. Ninguna jurista las
  ha revisado, y la de alguna carta puede cambiar al jugarla.
- **Fiel y Eco.** Están en el elenco y, como todos, enseñan una consecuencia en las cartas de decisión.
  Fuera de eso, el plan no les da una tarea propia en ningún acto.
- **Las consecuencias y las opciones.** Qué consecuencia enseña cada personaje en cada carta de
  decisión no está escrito. Las opciones de la carta 11 tampoco.
- **La lista de la protesta.** Está abierta a propósito: tiene dos denuncias fijas y se completa
  jugando.
- **Qué baja y qué sube (supuesto sin confirmar).** Se supone que el boletín sigue el ciclo «baja lo
  aprobado, sube lo sellado» con la red P2P (p. ej. Oasis). Nadie lo ha confirmado.
- **Los identificadores (supuesto sin confirmar).** Se supone que tienen la forma
  `<OBRA>-<TIPO>-<fecha>`. Tampoco está confirmado.
- **El puesto en el catálogo.** El plan dice que el juego entra «tercero». El catálogo ya tiene tres
  entradas: dos packs y la página suelta #LaLigaGate. Sería el tercer pack; queda por decidir si va
  delante o detrás de esa página.

---

[← Ñ_SDK](../index.html) · **Juego** · [Construcción](construccion.md) · [Acta](acta.md) · [Comprobaciones](comprobaciones.md)

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
