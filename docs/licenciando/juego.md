# Licenciando el consenso · el juego

*Ñ_SDK · juego 3 · qué es libre, qué es de otro y dónde se tocan · 4 dic 2026 · v.000*

[← Ñ_SDK](../index.html) · **Juego** · [Construcción](construccion.md) · [Comprobaciones](comprobaciones.md)

> **Esto es un plan: el juego todavía no existe.** Nada de lo que hay aquí está construido ni se ha
> jugado. Y nada de lo jurídico lo ha revisado una jurista: es un juego, no asesoramiento.

Estos tres documentos ordenan un plan de trabajo previo que no está publicado. Cuando aquí se lee «el
plan dice», es ese plan; lo que añade este documento se avisa en cada sitio.

Un teatro con acta. Alguien trae un repositorio publicado y quiere saber qué parte es libre, qué parte
es de otro y dónde se tocan. 42, la anfitriona de los juegos de ñ, conduce; un elenco de siete
personajes ([apartado 4](#4--el-reparto)) ayuda a deslindar, y un boletín (el B.O.E. de la partida) lo
deja escrito. El lema del juego es «De y entre los límites privativo/libre».

«B.O.E.» es aquí el registro de Arrakis Theater, el teatro del Scriptorium (el proyecto al que
pertenece ñ): un boletín donde queda escrito lo que pasa en una obra. No es el boletín del Estado.

Este documento cuenta solo a qué se juega. Cómo se haría está en [Construcción](construccion.md);
cómo se sabría que funciona, en [Comprobaciones](comprobaciones.md).

Este documento existe en dos formatos, con el mismo contenido: `juego.md` (este) y `juego.html`, con
la piel de `../puesta-en-marcha/`.

## 1 · La dinámica: deslinde

Los dos packs que ñ tiene hoy son un test (42 afirma y tú decides) y unos recorridos (eliges camino);
el catálogo lista además una página suelta, #LaLigaGate. Este sería una tercera dinámica: una mesa con
tres zonas y una cuarta para la duda. Cada pieza del repositorio es una carta, y jugar es decidir en
qué zona cae.

```mermaid
flowchart LR
  subgraph mesa["La mesa"]
    privativo["PRIVATIVO<br>de otro, con sus condiciones<br>6 · Material de mecenas"]
    comun["TERRENO COMÚN<br>donde lo libre y lo ajeno se tocan<br>5 · Puente a la capa legal"]
    libre["LIBRE<br>se puede copiar, cambiar y repartir<br>1 · LICENSE.md<br>2 · package.json<br>3 · MediaPipe<br>4 · Red P2P leída<br>7 · Textos del elenco"]
  end
  subgraph duda["La duda"]
    niebla["NIEBLA<br>todavía no se sabe<br>8 · Lo que escribe una IA<br>9 · «Intención de bromear»<br>10 · Licencia no reconocida"]
  end
  juega([Quien juega]) -->|"marca una zona y después sella"| mesa
  juega --> duda
  niebla -.->|"abre un recorrido corto para aclararla"| recorrido[Recorrido]
  mesa --> marcador["Marcador de cobertura<br>lo lleva Censo · fallar una carta lo baja"]
```

Las zonas previstas son las del plan, no un dictamen. Qué significa cada zona en una frase es
redacción de este documento; el plan solo fija sus nombres.

La cobertura es el marcador de la partida. El plan no dice qué mide exactamente: solo que fallar una
carta la baja y que Censo la cierra.

En la página, al elegir una carta se ilumina su zona y un texto dice de dónde sale.

Se jugaría con lo que ñ ya entiende: marcar, sellar, elegir, seguir y preguntar. Por eso valdrían el
teclado, la voz y los gestos sin añadir nada; no está probado, y así consta en
[Comprobaciones](comprobaciones.md#sin-comprobar). Marcar y sellar van separados a propósito: un gesto
mal leído no puede costarle una carta a nadie.

## 2 · Las diez cartas del caso de ejemplo

El caso se llama «un SDK libre en GitHub». Casi todas sus cartas salen de un repositorio de verdad, el
de Ñ_SDK, y se pueden ir a mirar. La 9 sale de repositorios hermanos, y de la 6 el repo solo guarda la
nota: el material es privado, de mecenas.

| N.º | Carta | De dónde sale | Zona prevista |
|:-:|---|---|---|
| 1 | La licencia del repositorio: GPL-3.0-or-later más la capa «Animus Iocandi» («intención de bromear», en latín) | `LICENSE.md` | Libre |
| 2 | El paquete dice «SEE LICENSE IN…» en vez de un nombre de licencia | `package.json` | Libre |
| 3 | MediaPipe, el motor que lee los dedos ante la cámara, con licencia Apache-2.0: tres ficheros fijados dentro del repositorio | `externos.json` | Libre |
| 4 | Una red P2P con licencia AGPL-3.0, leída pero no incluida | `externos.json` | Libre |
| 5 | Un puente sobre la interfaz pública de una capa legal | `anfitriones/tecous/` | Terreno común |
| 6 | Tutoriales de un tercero, privados y para sus mecenas, sin licencia en su raíz (su autor dio permiso para publicar con acreditación). ñ solo guarda notas propias sobre ellos | `notas/fun-with-cv.md` | Privativo |
| 7 | Los textos del elenco | `packs/` | Libre, con licencia de texto |
| 8 | Lo que escribe una IA generativa | Los commits con la línea `Co-Authored-By` | Niebla |
| 9 | Una licencia que declara «intención de bromear» | La AIPL v1.0 («Animus Iocandi Public License») de otros repositorios del Scriptorium, p. ej. [aleph-scriptorium](https://github.com/escrivivir-co/aleph-scriptorium/tree/integration/beta/scriptorium). No es la de la carta 1, aunque el `LICENSE.md` de Ñ_SDK llame «AIPLv1» a la suya | Niebla |
| 10 | GitHub no reconoce la licencia y la marca `NOASSERTION` | La ficha del repositorio en GitHub | Niebla |

A las tres cartas de la niebla el plan no les da zona, les da un recorrido. Cada carta llevaría
además las frases del elenco; todavía no están escritas.

El juego no nombra a ningún producto ajeno: dice «capa legal» (p. ej. TECOUS) y «red P2P» (p. ej.
Oasis). Mañana podrían ser otros.

## 3 · Los cuatro actos

Una partida va de vaciar los bolsillos a publicar. Cada acto deja algo escrito en el acta.

```mermaid
flowchart LR
  a1["1 · Inventario<br>se vacían los bolsillos:<br>las piezas del repo, en cartas"] --> a2["2 · Deslinde<br>cada carta a una zona; se sella<br>y el elenco reacciona"]
  a2 --> a3["3 · Papel<br>Glosa, Llana y Trazo montan<br>el acuerdo en tres capas"]
  a3 --> a4["4 · Sello<br>Nodo publica y Censo cierra<br>el marcador de cobertura"]
  a1 -.-> b1["Apertura<br>el commit y sus huellas"]
  a2 -.-> b2["Deslinde<br>una anotación por carta sellada"]
  a3 -.-> b3["Acuerdo<br>el papel montado"]
  a4 -.-> b4["Cierre<br>resumen, firmas y subida"]
  b4 --> red["Red P2P (p. ej. Oasis)"]
```

A trazos, lo que cada acto deja escrito. El acta es un boletín al que solo se añade: lo escrito no se
corrige ni se borra.

En el acto 2, fallar cuesta cobertura, y una carta en la niebla abre un recorrido corto.

## 4 · El reparto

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
| Glosa | Jurista | Lee el papel entero y anota al margen qué obliga, a quién y desde cuándo | Monta el papel (acto 3) |
| Llana | Lenguaje llano | Lo dice para que se entienda a la primera | Monta el papel (acto 3) |
| Trazo | Diseño legal | Dibuja lo que se ve en dos segundos | Monta el papel (acto 3) |
| Fiel | El fiel de la balanza | Pone la ley al lado: plazos, cifras y artículos | Reacciona a las cartas |
| Eco | Accesibilidad y lenguas | Hace que llegue a todo el mundo | Reacciona a las cartas |
| Nodo | Publicación | Lo publica en la web y en la red P2P, firmado y con fecha | Publica el cierre (acto 4) |
| Censo | Recuento | Cuenta qué se abre, qué se firma y cuánto se tarda | Lleva el marcador de cobertura y lo cierra (acto 4) |

## 5 · El papel, en tres capas

El acto 3 saca un acuerdo que se puede leer de tres maneras, de la más rápida a la más completa. Es
la misma idea de las capas legales (p. ej. TECOUS) y la que el elenco ya usa en «Fabricando consenso».

| Capa | Qué es | Quién la monta |
|---|---|---|
| Icono | Lo que se ve en dos segundos | Trazo |
| Resumen | Lo mismo, dicho para que se entienda a la primera | Llana |
| Original | El texto entero, con sus notas al margen | Glosa |

El plan dice que las tres montan el papel y que las capas son tres. Qué capa hace cada una se deduce
aquí de su oficio; no está fijado.

## 6 · Qué queda escrito en el acta

La partida lleva su propio boletín, el B.O.E. de la partida, y lo enseña al cerrar. Solo se le añade:
nada se corrige ni se borra. Cada anotación lleva una huella, un número que cambia si el texto cambia,
para que cualquiera pueda comprobar que nadie lo ha tocado. El acta no nombra a nadie.

| Acto | Anotación | Qué dice |
|---|---|---|
| 1 · Inventario | Apertura | La foto de entrada: de qué commit se parte y las huellas de las piezas |
| 2 · Deslinde | Deslinde | Una por cada carta sellada |
| 3 · Papel | Acuerdo | El acuerdo en tres capas |
| 4 · Sello | Cierre | El resumen de salida, con las firmas. Es lo que sube a la red P2P (p. ej. Oasis) |

Al acabar, quien juega podría descargarse el acta como una gaceta con la fecha del día. Cómo se llama
cada anotación en el registro está en [Construcción](construccion.md#1--el-recorrido-del-acta); qué
forma tiene ese fichero y cómo sube y baja de la red P2P, en
[sus apartados 2 y 3](construccion.md#2--las-tres-formas-del-boe).

## Sin decidir todavía

- **Las frases del elenco.** El plan dice que cada carta las lleva, pero no están escritas. Saldrían
  de una primera partida jugada de verdad, antes de escribir el pack.
- **La cobertura.** Se sabe que fallar una carta la baja y que Censo la cierra. El plan tampoco dice
  qué mide exactamente. No hay cifras: ni cuánto vale una carta ni cuánto cuesta un fallo.
- **Los recorridos de la niebla.** Las tres cartas en niebla abren uno cada una. Su contenido no existe.
- **Las zonas previstas.** Son las del plan. Ninguna jurista las ha revisado, y la de alguna carta
  puede cambiar al jugarla.
- **Fiel y Eco.** Están en el elenco, pero el plan no les da una tarea propia en ningún acto.
- **El puesto en el catálogo.** El plan dice que el juego entra «tercero». El catálogo ya tiene tres
  entradas: dos packs y la página suelta #LaLigaGate. Sería el tercer pack; queda por decidir si va
  delante o detrás de esa página.

---

[← Ñ_SDK](../index.html) · **Juego** · [Construcción](construccion.md) · [Comprobaciones](comprobaciones.md)

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
