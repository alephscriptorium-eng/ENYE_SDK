# Puesta en marcha de ñ · los esquemas del plan

> **Esto es un plan.** Nada de lo que se describe aquí comprueba nada todavía. Las piezas que ya
> existen en Ñ_SDK van con su nombre de fichero; lo que habría que construir se dice en la figura 3.

Qué tiene que estar enchufado y arrancado para cada forma de usar ñ, y cómo sería la página que lo
comprueba. Para quien monta un puesto y para quien decide si el plan se construye.

Este documento existe en tres formatos, con el mismo contenido:

| Formato | Fichero | Para |
|---|---|---|
| Markdown | `esquemas.md` (este) | Leerlo en el repo o pegarlo en un texto |
| Página | `esquemas.html` + `fanzine.css` + `esquemas.css` | Verlo con su piel y tocar los presets |
| Imágenes | `img/*.png` | Adjuntarlo en un correo que no admita formato |

Las imágenes salen de la página con `node docs/puesta-en-marcha/capturar.mjs`.

## 1 · El mapa del puesto

El operador delante del navegador. A un lado, lo que se enchufa. Al otro, lo que se arranca.

![Mapa del puesto](img/1-mapa.png)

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
  operador([Operador de UX]) -->|"elige preset y pulsa «Probar»"| nav
  nav["Navegador: la página de comprobación<br>WebAssembly · reconocimiento de voz · guardar"]
  pantalla --> nav
  teclado --> nav
  raton --> nav
  camara --> nav
  micro --> nav
  altavoces --> nav
  subgraph arranca["Se arranca"]
    servir["servir.mjs · localhost:3000 · ya existe"]
    ollama["Ollama: el modelo que hace de 42"]
    gestos["Motor y modelo de gestos · terceros/mediapipe/"]
    red["Red P2P en Docker · p. ej. Oasis, vía O_SDK"]
    sim["Simulador de red P2P · el de Oasis · ya existe"]
    otros["Otros servicios: los que el operador añada"]
  end
  nav -->|"pide el estado de los servicios"| servir
  nav -->|"al encender «Dedos»"| gestos
  servir -->|"pregunta su dirección de salud"| ollama
  servir --> red
  servir --> sim
  servir -.-> otros
```

El navegador puede probar por sí mismo los periféricos y sus propias capacidades. Los servicios no:
los pregunta el servidor local, y por eso con doble clic esa mitad se marca a mano.

El mapa con cada preset elegido (lo que exige, en negro; lo opcional, a trazos; lo demás, apagado):
[solo chat](img/1-mapa-chat.png) · [carácter](img/1-mapa-caracter.png) ·
[audio](img/1-mapa-audio.png) · [modal](img/1-mapa-modal.png) ·
[gestual básico](img/1-mapa-gestual.png) · [gestual completo](img/1-mapa-dedos.png).

## 2 · Qué pide cada preset

Los presets salen de lo que ñ ya sabe hacer, no de un diseño anterior. **Carácter** y **Modal** son
una lectura por confirmar.

![Qué pide cada preset](img/2-presets.png)

| Preset | Qué es | Teclado | Cámara | Micro | Altavoces | servir.mjs | Además |
|---|---|:-:|:-:|:-:|:-:|:-:|---|
| Solo chat | Teclado y 42 de guion | ● | · | · | · | · | Nada. Vale con doble clic |
| Carácter (por confirmar) | 42 con un modelo detrás y su presentación de personaje | ● | · | · | · | ● | Ollama con un modelo bajado |
| Audio | Mandar con la voz y dictar la pregunta | ○ | · | ● | ○ | · | Reconocimiento de voz en el navegador |
| Modal (por confirmar) | El juego incrustado en el marco de una red P2P | ● | · | · | · | · | Una red P2P en Docker (p. ej. Oasis, vía O_SDK), o su simulador |
| Gestual básico | «Agitar» la mano, sin modelo | ○ | ● | · | · | · | Nada. Vale con doble clic |
| Gestual completo | «Dedos»: contar dedos y puño | ○ | ● | · | · | ● | WebAssembly, motor y modelo de gestos |

● lo exige · ○ opcional · la pantalla la piden todos. Los altavoces son opcionales en Audio porque
leer en alto lo que dice 42 todavía no existe en ñ.

## 3 · De dónde saldría la página

El mismo método que el juego: datos y módulos entran en `construir.mjs` y sale un HTML que se abre
solo. El catálogo es la unidad documental; el canvas y los documentos se generan de él.

![De dónde saldría la página](img/3-fabrica.png)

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

## 4 · Qué se puede medir en cada sitio

La misma página se porta distinto según dónde se abra. Lo que no puede medir, lo dice y deja
marcarlo a mano.

![Qué se puede medir en cada sitio](img/4-donde.png)

| Dónde se abre | Periféricos | Capacidades del navegador | Servicios |
|---|---|---|---|
| Doble clic | En vivo | En vivo | A mano |
| Servida por `servir.mjs` | En vivo | En vivo | En vivo: los pregunta el servidor |
| Artefacto de claude.ai | A mano: allí no hay cámara ni micrófono | A mano | A mano |

El artefacto sirve para enseñar el mapa y repasar la lista en una reunión. Para dar por bueno un
puesto hay que abrir la página en el propio puesto.

## 5 · La guía, paso a paso

![La guía, paso a paso](img/5-guia.png)

1. **Elige el preset.** El mapa apaga lo que no hace falta y la lista se queda en lo que pide.
2. **Prueba lo enchufado.** Un botón por periférico. La cámara enseña su imagen; los altavoces dan un
   tono y preguntan si se ha oído.
3. **Prueba lo arrancado.** Cada servicio dice si responde y, si no, con qué orden se arranca.
4. **Lee el veredicto.** «Listo para Audio», o «Falta: micrófono sin permiso», con el remedio al lado.
5. **Copia el informe.** La lista en Markdown, para pegarla donde se lleve el control de los puestos.

El informe del último paso es la evidencia: fecha, preset y resultado de cada punto.

## 6 · El tercer juego y sus conexiones (4 de diciembre de 2026)

> **Pendiente de poner al día:** las figuras 1 a 5 son anteriores al tercer tipo de pack. Este
> apartado está en el Markdown y en la página (`esquemas.html#conexiones`), sin figura propia.

Desde la rebanada de «Licenciando el consenso» hay tres tipos de pack: test (`juego`), recorridos y
deslinde. El tercero deja además un **acta**: un registro al que solo se añade, que se descarga al
cerrar. Lo que pide cada forma de abrirlo:

| Cómo se abre | Qué hace falta arrancar | Qué conecta | Estado |
|---|---|---|---|
| Doble clic en `dist/licencia.html` | Nada | 42 con su guion; el acta vive en la página | Hecho |
| `node servir.mjs --puerto 3011` | `servir.mjs` | Lo mismo, servido | Hecho |
| `OLLAMA_MODEL=qwen3.5:4b node servir.mjs --puerto 3011` | `servir.mjs`, Ollama | 42 con un modelo local en un botón más, con la `presentacion` del pack | Responde por `POST /42`, pero afirma de más o se apoya en el intercambio equivocado; el botón, sin ver con ventana |
| Página del destino de la capa legal (p. ej. TECOUS) | Nada: la cola es simulada | Franja con el documento cargado; su `snapshotId` va al cierre del acta | Simulada; sin probar con el producto real |
| Una red P2P (p. ej. Oasis) | Su simulador, o la red | Subir y bajar el acta | Sin hacer: no hay plugin |

Las conexiones con productos de otros viven en `anfitriones/<suyo>/` y están en `externos.json`.

## Por confirmar antes de construir

- **«Carácter».** Se lee como 42 con un modelo detrás y una presentación de personaje. Si era otra
  cosa (42 leyendo en alto, un avatar), cambian sus requisitos.
- **«Modal».** Se lee como el juego incrustado en el marco de un anfitrión. No como «multimodal» ni
  como «quiosco».
- **Los servicios.** De serie: `servir.mjs`, Ollama, una red P2P (p. ej. Oasis, vía O_SDK) y su
  simulador. Cualquier otro contenedor se añadiría al catálogo con su dirección de salud.

## La piel

`fanzine.css` es una copia sin cambios de la piel fanzine de la familia (la de `pub.escrivivir.co`,
vía el skill `site-web`; aquí llegó desde `m_sdk/assets/fanzine.css`). `esquemas.css` solo maqueta:
no añade colores. El plan entero, con el recap del que salen los presets, está en la bitácora de
[`ESTADO.md`](../../ESTADO.md).
