# Puesta en marcha de ñ · periféricos, conexiones y presets

*4 de diciembre de 2026 · v.001*

Un puesto es un equipo preparado para jugar: periféricos enchufados, servicios arrancados y una voz
para 42. Esta guía enseña qué pide cada forma de jugar y deja el protocolo para montar el tuyo desde un
`git clone`. Cada pieza lleva su marca: **hay** (existe en el repo y está probada), **a medias** (existe
con cabos sueltos) o **por pedir** (está diseñada y espera a quien la construya).

Los nombres de producto son ejemplos: el kit nombra la función («red P2P», «capa legal», «modelo
local») y cada caja admite otro.

Este documento existe en tres formatos:

| Formato | Fichero | Para |
|---|---|---|
| Markdown | `esquemas.md` (este) | Leerlo en el repo o pegarlo en un texto |
| Página | `esquemas.html` + `fanzine.css` + `esquemas.css` | Verlo con su piel y tocar el mapa |
| Imágenes | `img/*.png` | Adjuntarlo en un correo. Se rehacen con `node docs/puesta-en-marcha/capturar.mjs` (Chrome o Firefox) |

## 1 · El mapa del puesto

![Mapa del puesto](img/1-mapa.png)

El mapa con cada preset elegido (lo que exige, en negro; lo opcional, a trazos; lo demás, apagado):
[solo chat](img/1-mapa-chat.png) · [carácter](img/1-mapa-caracter.png) · [audio](img/1-mapa-audio.png) ·
[modal](img/1-mapa-modal.png) · [gestual básico](img/1-mapa-gestual.png) · [gestual completo](img/1-mapa-dedos.png) ·
[con acta](img/1-mapa-acta.png) · [agente en la terminal](img/1-mapa-agente.png) · [capa legal](img/1-mapa-legal.png) ·
[acta en la red](img/1-mapa-red.png).

Quien juega, delante del navegador. A un lado, lo que se enchufa. Al otro, lo que se arranca. En el
centro, lo que el juego deja. En la página se elige un tipo de juego y un preset y el mapa enciende lo
que piden.

```mermaid
flowchart LR
  subgraph enchufa["Se enchufa"]
    pantalla[Pantalla]
    teclado[Teclado]
    raton[Ratón]
    camara[Cámara]
    micro[Micrófono]
    altavoces[Altavoces]
  end
  juega([Quien juega]) -->|"elige juego y preset"| nav
  nav["Navegador: la página del juego<br>WebAssembly · reconocimiento de voz · guardar"]
  pantalla --> nav
  teclado --> nav
  raton --> nav
  camara --> nav
  micro --> nav
  altavoces --> nav
  nav --> deja["Lo que deja<br>puntos · un camino · un acta"]
  juega -.->|"o juega sin navegador"| terminal["Terminal: 42 con un agente que lee el pack<br>p. ej. Claude Code y una skill"]
  subgraph arranca["Se arranca"]
    servir["Servidor del juego · servir.mjs · hay"]
    modelo["Modelo local · p. ej. Ollama · a medias"]
    gestos["Motor y modelo de gestos · terceros/mediapipe/ · hay"]
    legal["Capa legal · p. ej. TECOUS · simulada"]
    red["Red P2P en contenedores · p. ej. Oasis"]
    sim["Simulador de red P2P · el de Oasis · hay"]
    otros["Tu siguiente vendor: el que tú conectes"]
  end
  nav -->|"pide el estado de los servicios"| servir
  nav -->|"al encender «Dedos»"| gestos
  nav -->|"carga su widget"| legal
  servir -->|"pregunta su dirección de salud"| modelo
  servir --> red
  servir --> sim
  servir -.-> otros
  deja -.->|"subir y bajar el acta · por pedir"| red
```

El navegador prueba por sí mismo los periféricos y sus capacidades. Los servicios los pregunta el
servidor local: con doble clic, esa mitad queda fuera.

| Tipo de juego | Ejemplo | Qué deja |
|---|---|---|
| Test | «¿Compila?» | Puntos y racha, que se quedan en la página |
| Recorrido | «Fabricando consenso» | El camino seguido y un acuerdo en tres capas |
| Deslinde | «Licenciando el consenso» | Un acta: cada carta sellada y cada elección, con su motivo |

## 2 · Periféricos: lo multimedia

![Periféricos](img/2-perifericos.png)

Cada forma de manejar el juego es una entrada que se enciende desde la barra de la página. Todas
mandan las mismas órdenes al juego, así que se combinan y se cambian en mitad de la partida.

| Entrada | Se enchufa | Pide al navegador | Dónde vale | Estado |
|---|---|---|---|---|
| Teclado y ratón | Teclado; el ratón es opcional | Nada | Doble clic, servido y web | Hay |
| «Agitar» | Cámara | Permiso de cámara. Mira el movimiento, sin modelo | Doble clic, servido y web | A medias: a falta de probarla con personas |
| «Dedos» | Cámara | Permiso de cámara y WebAssembly, más el motor y el modelo de gestos | Servido en tu equipo | A medias: a falta de probarla con cámara de verdad |
| «Voz» | Micrófono | Permiso de micrófono y reconocimiento de voz | Doble clic, servido y web | A medias: a falta de probarla con personas |
| Leer en alto a 42 | Altavoces | Síntesis de voz | | Por pedir |

Para saber si tu equipo está listo para «Dedos»: `npm run modelo` baja el modelo de gestos una vez y
`npm run listo` dice qué falta.

## 3 · Servicios y conexiones

![Servicios y conexiones](img/3-conexiones.png)

Lo que se arranca fuera de la página. El producto de cada función vive en su carpeta,
`anfitriones/<suyo>/`, y se declara en `externos.json`. Así el juego funciona entero sin ninguno y cada
conexión se añade o se retira sola.

| Función | Ejemplo | Cómo se arranca | Cómo se comprueba | Estado |
|---|---|---|---|---|
| Servidor del juego | El del kit | `node servir.mjs --puerto 3011` | `http://localhost:3011/` lista las páginas construidas | Hay |
| Modelo local para 42 | Ollama | Con el modelo bajado y su servicio en marcha: `OLLAMA_MODEL=<modelo> node servir.mjs` | `/42/estado` dice qué modelo hay detrás | A medias: responde, y a veces afirma de más |
| Motor y modelo de gestos | MediaPipe | `npm run modelo`, una vez | `npm run listo` | Hay |
| Capa legal | TECOUS | Nada: el kit trae un puente con su interfaz pública y una cola simulada | `dist/tecous/licencia.html`: una franja enseña el documento cargado | A medias: simulada. Con el producto real, por pedir |
| Red P2P en contenedores | Oasis | Sus contenedores, con tu propio arrancador | Su interfaz responde en tu equipo | A medias: el juego se sirve dentro; subir el acta, por pedir |
| Simulador de red P2P | El de Oasis | `npm run red-p2p` | `http://localhost:3100/games` | Hay |
| Tu siguiente vendor | El que conectes | Con tu arrancador | Con su dirección de salud | Ver el protocolo, paso 6 |

El servidor del juego escucha solo en tu equipo. El modelo local y los contenedores son servicios
pesados: conviene que arranquen cuando hacen falta y se apaguen después.

## 4 · Las voces de 42

![Las voces de 42](img/4-voces.png)

42 es la anfitriona de los juegos y tiene tres voces. Las tres beben del mismo conocimiento aprobado,
los intercambios del pack, y se distinguen por dónde corren y por lo que cuestan.

| Voz | Dónde corre | Qué pide | Medido | Estado |
|---|---|---|---|---|
| Guion | Dentro de la página | Nada | Responde al instante, con el intercambio aprobado más parecido | Hay |
| Modelo local (p. ej. Ollama) | En tu equipo: un botón más en la página, o un mando de terminal | El servidor del juego y el modelo en marcha. Con tarjeta gráfica, mejor | En un portátil con 6 GB de memoria gráfica: unos 58 tokens por segundo en caliente; la primera respuesta del día tarda decenas de segundos mientras carga | A medias: afirma de más o se apoya en el intercambio equivocado |
| Agente en la terminal (p. ej. Claude Code con una skill) | En la terminal, fuera del navegador | El repo clonado y una skill que le dice cómo llevar el juego | Unos 8 segundos por respuesta. Mira el repositorio de verdad, pinta las pantallas y guarda la partida | A medias: montado en un puesto; la skill, por pedir en este repo |

Las cifras son de un solo puesto y de una tarde: sirven para entender qué cuesta cada voz. Una
velocidad se apunta en caliente, con el modelo ya cargado.

## 5 · Qué pide cada preset

![Qué pide cada preset](img/5-presets.png)

Un preset es una combinación con nombre: periféricos, servicios y voz. Los seis primeros valen para
cualquier tipo de juego; los cuatro últimos nacen con el deslinde.

| Preset | Qué es | Teclado | Cámara | Micro | Altavoces | Servidor | Además | Tipo de juego |
|---|---|:-:|:-:|:-:|:-:|:-:|---|---|
| Solo chat | Teclado y 42 de guion | ● | · | · | · | · | Nada. Vale con doble clic | Todos |
| Carácter (por confirmar) | 42 con un modelo detrás y su presentación de personaje | ● | · | · | · | ● | Un modelo local en marcha | Todos |
| Audio | Mandar con la voz y dictar la pregunta | ○ | · | ● | ○ | · | Reconocimiento de voz en el navegador | Todos |
| Modal (por confirmar) | El juego incrustado en el marco de una red P2P | ● | · | · | · | · | Una red P2P en contenedores, o su simulador | Test |
| Gestual básico | «Agitar» la mano, sin modelo | ○ | ● | · | · | · | Nada. Vale con doble clic | Todos |
| Gestual completo | «Dedos»: contar dedos y puño | ○ | ● | · | · | ● | WebAssembly, motor y modelo de gestos | Todos |
| Con acta | El deslinde con guion: al cerrar, el acta se descarga | ● | · | · | · | · | Nada. Vale con doble clic | Deslinde |
| Agente en la terminal | Un agente mueve a 42 y al elenco mirando el repositorio de verdad | ● | · | · | · | · | Terminal, el repo clonado y la skill del juego | Deslinde |
| Capa legal (simulada) | El acuerdo se monta junto al documento que custodia la capa legal | ● | · | · | · | · | Hoy, la cola simulada. Con el producto real, su clave y su dominio | Recorrido y deslinde |
| Acta en la red (por pedir) | El acta sube a una red P2P y otra partida la baja | ● | · | · | · | ● | Una red P2P o su simulador, y un plugin que está por pedir | Deslinde |

● lo exige · ○ opcional · la pantalla la piden todos. Los presets se suman: «Con acta» más «Carácter»
es el deslinde con 42 en un modelo local.

Cómo se juega, se construye y se comprueba el deslinde está en sus cuatro documentos:
[juego](../licenciando/juego.md), [construcción](../licenciando/construccion.md),
[acta](../licenciando/acta.md) y [comprobaciones](../licenciando/comprobaciones.md).

## 6 · Protocolo para tu puesto

![Protocolo para tu puesto](img/6-protocolo.png)

Seis pasos, del `git clone` a un puesto propio. Cada paso funciona solo y deja el siguiente a tu
criterio: los arrancadores y los presets de tu equipo los escribes tú.

1. **Clona y juega.** Abre `dist/compila.html` con doble clic. Teclado, ratón y 42 de guion: ningún servicio.
2. **Sirve el juego.** `npm start`. Mira `/42/estado`: dice qué voz tiene 42.
3. **Enchufa un periférico.** Cámara o micrófono. Enciende su entrada en la barra y da el permiso.
4. **Arranca un servicio.** Escribe su arrancador con tres órdenes, `on`, `off` y `status`, y apunta su dirección de salud.
5. **Escribe tu preset.** Qué periféricos y servicios pide y qué juego abre. Un nombre y una lista.
6. **Conecta un vendor.** Su carpeta en `anfitriones/`, su línea en `externos.json` y su caja en este mapa.

Un puesto ya montado, como ejemplo. Es un portátil con tarjeta gráfica donde nada pesado arranca con el
sistema: cada servicio tiene su mando y un duende lleva la bitácora de lo que se instala. Los mandos
son de ese equipo; aquí sirve su forma.

| Mando | Qué arranca | Qué comprueba | Depende de |
|---|---|---|---|
| `ia on \| off \| status` | El modelo local y el motor de contenedores | Qué servicios están activos y qué contenedores corren | Se niega a apagar si la red P2P sigue encendida |
| `oasis on \| off \| status \| abrir` | El cliente de la red P2P, en contenedores | Que su interfaz responde | El motor de contenedores |
| `enye on \| off \| status \| abrir \| log` | El servidor del juego, como servicio de usuario con su puerto | Que la página responde, qué voz tiene 42 y si el modelo de gestos está bajado | Node. Con una variable, el modelo local |
| `ox-cuadre` | Nada: solo mira | Que el sistema y el controlador de la tarjeta gráfica cuadran | Se pasa antes de cargar un modelo |
| `licenciando-ollama` | 42 con el modelo local, en la terminal | Seis puntos al abrir; al pie de cada respuesta, tokens, segundos y carga de la gráfica | `ia` y `ox-cuadre` |
| Skill `licenciando` | 42 y el elenco con un agente, en la terminal | Lee el pack y el repositorio antes de afirmar; guarda la partida | El repo clonado |

## 7 · Por pedir

![Por pedir](img/7-por-pedir.png)

- **El mando de preset.** Una orden que, dado un preset, arranca lo que pide, comprueba periféricos y
  servicios y abre el juego: `puesto <preset> on | off | status`, con los presets como datos.
- **La página de comprobación.** Un HTML autónomo que prueba cada periférico y pregunta a cada servicio.
  Su plan está en el anexo.
- **La skill del agente, en el repo.** Hoy vive en un puesto. Aquí iría como plantilla: cómo llevar un
  pack desde la terminal.
- **El plugin del acta.** Subir y bajar el acta por una red P2P. Su vocabulario está en el documento
  del [acta](../licenciando/acta.md).
- **La capa legal de verdad.** Probar el puente con el producto real: pide ser cliente, con clave y dominio.
- **Dos lecturas por confirmar.** «Carácter» se lee como 42 con un modelo detrás y una presentación de
  personaje. «Modal», como el juego incrustado en el marco de un anfitrión.

## Anexo · la página de comprobación, en plan

### A · De dónde saldría la página

![De dónde saldría la página](img/a-fabrica.png)

El mismo método que el juego: datos y módulos entran en `construir.mjs` y sale un HTML que se abre
solo. El catálogo es la unidad documental; el canvas y los documentos se generan de él.

```mermaid
flowchart LR
  catalogo["comprobar/catalogo.json<br>periféricos, servicios, presets"] -->|datos| construir
  modulos["comprobar/*.mjs y plantilla<br>sondas, evaluar, lienzo"] --> construir
  ajeno["anfitriones/oasis/comprobar.json<br>red P2P (p. ej. Oasis) y Modal"] -.->|"solo si la carpeta está"| construir
  construir["construir.mjs (ya existe)"] --> pagina["dist/comprobar.html<br>autónomo, menos de 100 KB"]
  construir --> docs["docs/puesta-en-marcha/*.md<br>tablas de presets y servicios"]
  pagina --> clic["Doble clic: prueba los periféricos"]
  pagina --> servida["servir.mjs: además, los servicios"]
  pagina --> artefacto["Artefacto de claude.ai: todo se marca a mano"]
```

El fragmento de la red P2P (p. ej. Oasis) va a trazos porque es de un anfitrión ajeno: el catálogo
del kit no lo nombra, y sin esa carpeta la página sale sin sus servicios. Es la misma regla que ya
siguen `destino.mjs` y `probar.mjs`.

### B · Qué se puede medir en cada sitio

![Qué se puede medir en cada sitio](img/b-donde.png)

| Dónde se abre | Periféricos | Capacidades del navegador | Servicios |
|---|---|---|---|
| Doble clic | En vivo | En vivo | A mano |
| Servida por `servir.mjs` | En vivo | En vivo | En vivo: los pregunta el servidor |
| Artefacto de claude.ai | A mano: allí faltan cámara y micrófono | A mano | A mano |

El artefacto sirve para enseñar el mapa y repasar la lista en una reunión. Para dar por bueno un
puesto hay que abrir la página en el propio puesto.

### C · La comprobación, paso a paso

![La comprobación, paso a paso](img/c-guia.png)

1. **Elige el preset.** El mapa apaga lo que sobra y la lista se queda en lo que pide.
2. **Prueba lo enchufado.** Un botón por periférico. La cámara enseña su imagen; los altavoces dan un
   tono y preguntan si se ha oído.
3. **Prueba lo arrancado.** Cada servicio dice si responde y con qué orden se arranca.
4. **Lee el veredicto.** «Listo para Audio», o «Falta: micrófono sin permiso», con el remedio al lado.
5. **Copia el informe.** La lista en Markdown, para pegarla donde se lleve el control de los puestos.

## La piel

`fanzine.css` es una copia sin cambios de la piel fanzine de la familia (la de `pub.escrivivir.co`,
vía el skill `site-web`; aquí llegó desde `m_sdk/assets/fanzine.css`). `esquemas.css` solo maqueta:
no añade colores.
