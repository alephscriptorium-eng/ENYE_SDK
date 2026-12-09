# Optimizando el pensamiento · vuelta 3, en la consola

*Ñ_SDK · juego 5 · la partida sigue con una herramienta de verdad · 9 dic 2026*

[← Ñ_SDK](../index.html) · [Jugar](../jugar/pensamiento.html) · [Catálogo](../catalogo.html#pensamiento) · [Sesión](sesion.html) · **Vuelta 3**

> **Escrita el 9 de diciembre de 2026, en la 0.6.0, en la rama local `juego/pensamiento` de Ñ_SDK, sin publicar.**
> Hasta que se publique, el clon de GitHub no trae este juego ni el exportador. Nadie ha jugado todavía la
> vuelta 3 con el traje puesto: el exportador está probado con pruebas automáticas; no se ha instalado el
> paquete desde el registro ni se le ha pedido ningún gesto.

Este documento existe en dos formatos, con el mismo contenido: `vuelta-3.md` (este) y `vuelta-3.html`, con la piel de `../puesta-en-marcha/`.

## Qué es

En la visita del juego ves por dentro, sin tocarlo, el programa que Evgeny Morozov se hizo para escribir su ensayo. Es una visita guionizada, contada con sus capturas y sus hilos.

traje-sdk ha publicado una skill que hace cosas parecidas en una consola: el traje **asistente-ensayistico**, que un agente de consola (p. ej. Claude Code) sigue sobre una carpeta de textos, «el mundo». Ficha a un autor, busca dónde cambió de postura, cruza a dos, coteja una cita y, antes de que escribas algo, busca en los textos lo que te contradice.

La vuelta 3 es eso: tu acta y las citas del juego, convertidas en un mundo, y el traje encima.

## Los pasos

1. **Juega** la partida entera, en [la página](../jugar/pensamiento.html).
2. **Descarga el acta** al final: «Descargar el acta» deja `acta-pensamiento.json`.
3. **Clona Ñ_SDK** (sin dependencias: basta Node 18 o posterior). Hasta que se publique la 0.6.0, este juego y el exportador están solo en la rama local `juego/pensamiento`.
4. **Exporta** el mundo, con tu acta. Sin `--acta` sale igual, con `hipotesis.md` en blanco para escribir tus posiciones a mano.
5. **Ponte el traje**, en la carpeta del mundo. El paquete está en el registro de la forja de alephscriptorium.
6. **Pide**, en una sesión de Claude Code abierta en esa carpeta, en el orden de la tabla. `VUELTA-3.md`, dentro del mundo, lo repite.

Paso 3:

```bash
git clone https://github.com/alephscriptorium-eng/ENYE_SDK.git
cd ENYE_SDK
```

Paso 4:

```bash
node anfitriones/vestidor/exportar-mundo.mjs pensamiento --acta ~/Descargas/acta-pensamiento.json --salida ../mundo-pensamiento
```

Paso 5:

```bash
cd ../mundo-pensamiento
echo "@aleph:registry=https://git.alephscriptorium.eu/api/packages/aleph/npm/" > .npmrc
npm install @aleph/traje-sdk
npx traje-sdk ponerse asistente-ensayistico --runtime claude
```

Paso 6:

| N | Petición | Gesto | Qué contesta |
|---|---|---|---|
| 1 | «fondo de Elizabeth Duval» | fondo | Qué hay de ella en la carpeta y qué falta |
| 2 | «ficha de Elizabeth Duval» | ficha | Qué define, a quién critica, sobre quién construye, a quién contesta |
| 3 | «giros de Elizabeth Duval» | giros | Dónde cambió de postura; con piezas de pocos días, dice en cuántos textos se apoya |
| 4 | «fondo de Evgeny Morozov», «ficha de…» y el «universo» de los dos | fondo, ficha, universo | A quién cita cada cual, cuánto y con qué peso |
| 5 | «cruce Elizabeth Duval × Evgeny Morozov» | cruce | Qué citan los dos y en qué difiere el uso |
| 6 | «coteja esta cita», con una posición y la pieza de la que el juego dice que sale | cotejo | Si lo que el juego le atribuye aguanta contra el texto |
| 7 | «tumba: <tu posición>», una por una, desde `hipotesis.md` | tumbar | Lo que en el fondo la contradice: cae, tocada o en pie con lo leído |

Los nombres de la tabla no están escritos a mano en el exportador: salen de las piezas del pack (la autora con más piezas va primero).

## Qué hay en el mundo

| Fichero | Qué lleva |
|---|---|
| `CALIBRACION.md` | Qué es este mundo: el corpus de un debate, 19 tuits y respuestas en español e inglés, que se citan por autor, fecha y enlace. Pequeño a propósito |
| `fondo/<autor>/` | Las citas del juego, literales, una carpeta por autor: Evgeny Morozov, Elizabeth Duval, E.A. Glez. y Clara de Limón |
| `hipotesis.md` | Tu posición de la vuelta 2 en cada nudo, con la cita de la que sale; dónde te moviste, tu camino por la visita, tu «¿vale la pena?» y tu «¿para qué?», cada una con su «tumba: …» |
| `VUELTA-3.md` | Cómo ponerse el traje, las siete peticiones y los límites |

Las posiciones entre las que eliges las escribió Claude para el juego: son guion, y no entran en `fondo/`. En `hipotesis.md` sí están, porque haber elegido una es tu posición. Lo que se pone a prueba es tuyo, no de ningún autor.

## Límites

- **El traje es una skill**: instrucciones y plantillas. No tiene interfaz ni base de datos.
- **No se ha usado todavía con textos de verdad.** En traje-sdk solo están probados su contador de nombres y el ciclo de ponérselo y quitárselo.
- **No es el programa de la visita.** Sale de lo que Morozov contó en público. No usa código suyo, no tiene relación con él ni su aval.
- **El fondo es pequeño a propósito**: 19 piezas de un debate de pocos días. Lo que concluya el traje vale para ellas, no para la obra de nadie.
- **Nada viaja por red** salvo la instalación del paquete: el acta y el mundo se quedan en tu equipo.

## De dónde sale cada cosa

- El traje: [traje-sdk, `asistente-ensayistico`](https://git.alephscriptorium.eu/aleph/traje-sdk/src/branch/main/armarios/escribir-e-investigar/asistente-ensayistico).
- El exportador: `anfitriones/vestidor/` de Ñ_SDK, con su `LEEME.md`.
- Las citas: el pack `packs/pensamiento/`. Corte: 9 de diciembre de 2026.
