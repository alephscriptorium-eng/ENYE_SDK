# Licenciando el consenso · comprobaciones

*Ñ_SDK · juego 3 · qué se mide antes · qué se espera de cada fase · qué queda sin comprobar · 4 dic 2026 · v.000*

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · **Comprobaciones**

> **Esto es un plan: el juego todavía no existe.** Nada de lo que hay aquí está construido ni se ha
> jugado. Y nada de lo jurídico lo ha revisado una jurista: es un juego, no asesoramiento.

Estos tres documentos ordenan un plan de trabajo previo que no está publicado. Cuando aquí se lee «el
plan dice», es ese plan; lo que añade este documento se avisa en cada sitio.

Cómo se sabrá que cada parte del juego 3 funciona. Cada comprobación es un comando y la salida que se
espera de él. Hoy solo hay una medida hecha: el punto de partida. Todo lo demás está sin hacer, y así
se dice.

De qué va el juego se cuenta en [Juego](juego.md). Qué piezas se construyen y en qué orden, en
[Construcción](construccion.md). Aquí no se repite.

Este documento existe en dos formatos, con el mismo contenido: `comprobaciones.md` (este) y
`comprobaciones.html`, con la piel de `../puesta-en-marcha/`.

## 1 · El punto de partida, medido hoy

Antes de tocar nada se mide lo que hay. Esta medida se tomó el 4 de diciembre de 2026 en la rama
`docs/licenciando` de Ñ_SDK, sobre el commit `d678578`, con Node `v24.22.0`. Quien llegue después la
repite: lo escrito aquí es lo que había ese día.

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
| La carpeta del B.O.E. en tablero | `ls -d ~/repos/tablero/b-sdk` | No existe |
| Los números de script que pide el plan en ox, el repo que cuida la máquina | `ls ~/repos/ox/scripts \| grep -E '^(13\|78)-'` | Nada: el 13 y el 78 están libres |
| La skill y el mando en ox | `ls -d ~/repos/ox/.claude/skills/licenciando ~/repos/ox/bin/licencia` | Ninguno existe |
| El clon donde se haría el pack | `git -C ~/repos/tablero/enye_tecous-sdk remote -v` y `ls anfitriones` | Rama `main`. Tiene un remoto llamado `ñ` que apunta a la carpeta local de Ñ_SDK. Todavía usa el nombre antiguo, `anfitriones/tcu`, para la carpeta que aquí es `anfitriones/tecous` |
| Cuánto va el clon por detrás | `git -C ~/repos/tablero/enye_tecous-sdk rev-parse HEAD` y `status --short`; en Ñ_SDK, `git merge-base --is-ancestor 69df4d3 main` y `git rev-list --count 69df4d3..main` | El clon está en `69df4d3`, sin cambios a medias. Ese commit es antepasado de `main`: va 3 commits por detrás y no tiene ninguno propio. La fusión sería un avance rápido |
| La sesión de GitHub | `gh auth status` | Abierta: cuenta `alephscriptorium-eng`, protocolo `https`. El plan decía que no valía |
| Los enlaces de la sala Parlament, la página del Scriptorium que presenta el B.O.E. | `grep -o 'href="https://github.com[^"]*"' ~/repos/aleph/pub/site/parlament/index.html \| sort -u` y, con cada dirección, `curl -s -o /dev/null -w '%{http_code}'` | Siete enlaces a GitHub. Seis dan 404; el de `LICENSE.md` da 200. El plan decía «sus seis enlaces» |
| El modelo local | `systemctl is-active ollama` | `inactive` |
| Quién escucha en los puertos | `ss -ltn \| grep -E ':(3000\|3002\|3010\|11434)\s'` | Nadie: todo está apagado |
| El fichero que elige el modelo de 42 | `ls ~/.config/enye/env` | No existe |
| La tarjeta gráfica | `nvidia-smi --query-gpu=name,memory.total --format=csv,noheader` | NVIDIA GeForce RTX 3060 Laptop GPU, 6144 MiB. El controlador responde |

Todo se miró en solo lectura.

## 2 · La escalera de comprobaciones

Seis fases, de la A a la F. Cada una se cierra con su comprobación antes de subir a la siguiente. Qué
se hace en cada fase está en [Construcción](construccion.md#5--las-fases-de-la-a-a-la-f).

```mermaid
flowchart BT
  hoy["HOY · node probar.mjs<br>88 pruebas bien, 0 mal · medido el 4 dic 2026"]
  a["A · bash scripts/13-tablero-boe.sh, dos veces<br>se espera: la segunda pasada no cambia nada<br>SIN HACER"]
  b["B · /licenciando<br>se espera: abre la partida con el pack y cierra enseñando el B.O.E.<br>SIN HACER"]
  c["C · node construir.mjs · node probar.mjs<br>se espera: las 88 de hoy más las nuevas, 0 mal; menos de 100 KB<br>SIN HACER"]
  d["D · licencia abrir<br>se espera: localhost:3010/licencia.html y su ficha en el catálogo<br>SIN HACER"]
  e["E · ollama ps · enye status<br>se espera: 100 % GPU y «ollama:modelo» detrás de 42<br>SIN HACER"]
  f["F · Registrar: bitácora, casillas y commits<br>el plan no da comando · se espera: todo apuntado y ningún push<br>SIN HACER"]
  hoy --> a --> b --> c --> d --> e --> f
  classDef pendiente stroke-dasharray: 5 4
  class a,b,c,d,e,f pendiente
```

Solo el suelo está medido. Los seis peldaños llevan «sin hacer» porque nada está construido. Un peldaño
se cierra con sus pruebas; después, el siguiente. Cuando una fase se cierre, su casilla pasa a llevar
la fecha, el comando y la salida.

## 3 · La comprobación de cada fase

La misma escalera, con cada comprobación en su fila. Una fase puede tener varias. Las que no se hacen
con un comando, sino mirando, llevan «a ojo».

| Fase | Comando | Resultado esperado | Estado |
|---|---|---|---|
| A · Traer el B.O.E. | `ls ~/repos/tablero/b-sdk` | La carpeta existe, con los ficheros originales, su procedencia, el mapa de las tres formas y su léeme | Sin hacer |
| A | `bash scripts/13-tablero-boe.sh`, dos veces seguidas | La segunda pasada no cambia nada | Sin hacer |
| B · Jugar y la skill | `/licenciando` (a ojo) | Abre la partida con el pack y, al cerrar, enseña el B.O.E. de esa partida | Sin hacer |
| C · El pack, en el clon | `git status` y `git log --oneline -1`, en el clon y después de fusionar | Árbol limpio y `main` de Ñ_SDK fusionada | Sin hacer |
| C | `node probar.mjs` | En verde: las 88 de hoy, más las del tipo de juego nuevo, las del acta y las de subir y bajar. 0 mal | Sin hacer |
| C | `node anfitriones/oasis/probar.mjs` | En verde en cada paso, con las pruebas nuevas de subir y bajar contra el simulador | Sin hacer |
| C | `node construir.mjs` y `wc -c dist/licencia.html` | La página sale y pesa menos de 100 KB (102 400 bytes, como lo mide la prueba) | Sin hacer |
| D · Instalarlo | `licencia abrir` | Se abre `http://localhost:3010/licencia.html` | Sin hacer |
| D | Abrir el catálogo (a ojo) | El juego 3 aparece en el catálogo con su ficha, como tercer pack. El plan dice «el tercero», pero el catálogo ya tiene tres entradas y la tercera es la página #LaLigaGate: el puesto está por decidir | Sin hacer |
| D | Jugar una partida entera en el navegador y descargar la gaceta (a ojo) | Las huellas de la gaceta cuadran al recalcularlas | Sin hacer |
| E · 42 con un modelo local | `ollama ps` y `enye status` | El modelo al 100 % en la GPU, y `ollama:<modelo>` detrás de 42. Detalle en el [apartado 4](#4--42-con-un-modelo-local-en-la-gpu) | Sin hacer |
| F · Registrar (sin comando) | El plan no da comando | Entrada en la bitácora de la máquina, casillas al día y commits en los dos repos. Ningún `push` | Sin hacer |

La fase F no tiene comando en el plan: habrá que escribirlo antes de darla por cerrada. El plan tampoco
dice con qué orden se ve que la segunda pasada de la fase A «no cambia nada», ni con qué herramienta
se recalculan las huellas de la gaceta.

## 4 · 42 con un modelo local en la GPU

42 puede responder con un modelo que corre en la propia máquina (Ollama). El código que lo hace
existe, y sus pruebas pasan con un Ollama de mentira. **Nunca se ha probado con un Ollama de verdad.**
Esta fase lo prueba, y de paso comprueba que el modelo usa la tarjeta gráfica y no el procesador.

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

## Sin comprobar

Lo que el plan afirma o supone y nadie ha medido. Va aquí y no al texto como si fuera cierto.

- **Lo jurídico.** Nada de lo jurídico ha pasado por una jurista: ni las zonas previstas para las
  cartas ni los textos del acuerdo. El juego lo dirá en su portada. Es un juego, no asesoramiento.
- **La ruta de publicación de los guiones originales.** Los tres guiones del B.O.E. bajados de
  GitHub (publicar, recibir y sincronizar) publican en `http://localhost:3000/api/publish` y leen de `/api/status` y `/api/feed`. En esta
  máquina el puerto 3000 es de otro programa y la red P2P (p. ej. Oasis) vive en el 3002. Esa ruta no
  se ha visto en la versión de la red P2P que hay instalada. Por eso la fase C sube y baja solo
  contra el simulador.
- **Si está todo el material.** El listado de ficheros del repo de GitHub puede venir cortado. Quizá
  haya más material del teatro y del B.O.E. que el que se ha bajado.
- **42 con un modelo de verdad.** Nunca probado con un Ollama real. Tampoco se ha medido si el modelo
  cabe en los 6 GB de la tarjeta.
- **La capa legal de verdad.** El puente con la capa legal (p. ej. TECOUS) solo se ha probado contra
  su simulador. El identificador que el acta guardaría de ella saldrá, por tanto, del simulador.
- **Voz y gestos en el juego nuevo.** El plan dice que servirán sin tocar nada, porque el juego usa
  las órdenes que el kit ya entiende. No está probado: en «Fabricando consenso» (el juego 2) tampoco
  lo está.
- **El peso.** No se sabe si la página del juego 3 cabrá en 102 400 bytes. Nace con el mismo tope
  que las demás, y la de «Fabricando consenso» se queda a 478 de él.

## Qué queda fuera

Lo que estas comprobaciones no prueban, aunque todas salgan bien.

Todas las pruebas van contra simuladores: ninguna publica en una red P2P real (p. ej. Oasis) ni usa
una clave real de la capa legal (p. ej. TECOUS). Guardar el `snapshotId` en el cierre se prueba, por
tanto, solo contra el simulador. Tampoco prueban que el juego esté publicado, ni la validez jurídica
del acuerdo: para eso hace falta una jurista. Qué pide permiso expreso y por qué está en
[Construcción](construccion.md#7--qué-pide-permiso-expreso).

---

[← Ñ_SDK](../index.html) · [Juego](juego.md) · [Construcción](construccion.md) · **Comprobaciones**

*Ñ_SDK · plan «Licenciando el consenso» · fuente: `docs/licenciando/` · piel fanzine de la familia*
