# TEÓRICO · El lanzador «Ñ · juegos» como fuente de hechos (puntos 12 y 13)

> **TEÓRICO.** Contrato escrito el 15 de diciembre de 2026 para que la idea no se pierda. Nada de esto está construido salvo lo marcado ✓. Sin compilar y sin pruebas propias.
> Rama `teorico/12-13` de ñ-sdk. Lo escribe Ñ-SDK.
>
> **Los tipos que mandan** están en scriptorium-shared-sdk, rama `teorico/12-13`, `src/lanzador.ts` (5f970ec), sobre la
> `BaseEntity` que fijó Compositorium (`id`, `name`, `lastModified`). La entidad `app` es una sola para los dos
> lanzadores, acordada con lanzador-sdk: el id lleva el lanzador delante (`enye:instrumentum`), y `status` es un campo
> propio. Si este documento y los tipos no coinciden, mandan los tipos.

## Al día (15 de diciembre de 2026, con el go de construir)

Lo que ha pasado de teórico a real, en local y sin publicar:

| Qué | Dónde |
|---|---|
| `enye-juegos estado` escribe `EstadoLanzador` en `~/.local/state/enye-sdk/estado.json`, de golpe, tras cada acción y al pintar un panel | `lanzador/enye-juegos` |
| `enye-juegos registro`: sucesos `instalar`, `quitar`, `encender`, `abrir`, `parar`, `parar_todo`, con la forma de `./orden` y motivos `sin_si`, `falta`, `no_responde`, `quedan_vivos` | ídem |
| Un solo sí con todas las órdenes; entrada con **pase** de un solo uso (sin enseñar la dirección); «Arreglar» con `remedio: "via:<nombre>"`; parar en cadena | `lanzador/enye-juegos` |
| `pase` en `./app` | scriptorium-shared-sdk, rama `real/12-13`, `d166b85` |
| La entidad `app` es una sola con lanzador-sdk; el MCP de lectura va en el contenedor «lanzadores», que lee `estado.json` montado en solo lectura | `src/lanzador.ts` (teorico/12-13) y lanzador-sdk |

Cambia respecto a lo de abajo: `lista --json` ya no tiene que ganar campos, porque el MCP lee `estado.json`. Y
`entity_encendido_*` y `entity_suceso_*` salen de `estado.json` y de `registro.jsonl`, que el contenedor también
tendría que montar.

## La idea, en una línea

Lo que hace el lanzador (qué hay en el menú, qué está encendido, qué se ha encendido o parado) se puede leer como
hechos con forma de entidad. Con eso Oraculum cierra pasos de misión con una sonda, y no a mano (punto 12). Las
mismas entidades las pintan Compositorium como bloque y Textrinum como formulario (punto 13).

## Qué hay hoy

| | Estado |
|---|---|
| `enye-juegos lista --json`: una línea JSON por juego o app (id, origen, estado, versión, mecánica, carpeta, huellas) | ✓ existe |
| `app.json` (`scriptorium-app/1`), con sus tipos y `revisarApp` en `@aleph/scriptorium-shared-sdk/app` | ✓ existe |
| Encender, abrir y parar en cadena (`enye-juegos abrir`, `parar`, `parar todo`) | ✓ existe |
| Situación de lo que se enciende, en la lista | ✗ solo en el panel |
| Registro de lo que se ha hecho | ✗ |
| Herramienta MCP de lectura | ✗ acordada, ver abajo |

## 1 · Tres entidades

Todas llevan `id`, `name` y `lastModified` (ISO 8601). Lo demás es propio de cada una.

### `app`: lo que el menú ofrece

```ts
// TEÓRICO
interface EntidadApp {
  id: string;              // enye:<id de app.json o del pack de ñ>
  name: string;            // el nombre que se enseña en el menú
  lastModified: string;    // fecha de app.json o de paquete.json
  status: 'listo' | 'falta';
  lanzador: 'enye' | 'scriptorium';
  version: string;
  origen: 'publicado' | 'local';
  carpeta: string | null;
  faltas: { que: string; detalle?: string; remedio?: string }[];  // forma de Falta, en ./pieza
  vias: { nombre: string; clase: 'pagina' | 'programa' | 'servicio'; situacion?: Situacion }[];
}
// Situacion: apagada | encendiendo | encendida | no_puede (de ./pieza); solo en las vías «servicio».
```

`status` sale de `faltas`: sin faltas, `listo`. La situación de un servicio sale de su salud, como hoy en el panel
(`app_situacion`). Si la salud tiene la forma de `./pieza` (`{estado, piezas}`), `faltas` nombra cada pieza que no está
`encendida`.

### `encendido`: lo que el lanzador tiene vivo ahora

```ts
// TEÓRICO
interface EntidadEncendido {
  id: string;              // <app>:<vía>
  name: string;            // «Instrumentum · Tocar en el navegador»
  lastModified: string;    // cuándo se encendió
  app: string;
  grupos: number[];        // grupos de procesos apuntados (~/.local/state/enye-sdk/<id>.grupos)
  vivos: number;           // procesos vivos de esos grupos ahora
  situacion: Situacion;
}
```

Solo existe mientras haya algo encendido desde el lanzador. Lo que encendió otro no sale aquí, porque el lanzador no lo
apaga.

### `suceso`: lo que se ha hecho

Una línea por acción, solo añadida, en `~/.local/state/enye-sdk/registro.jsonl`. Toma la forma de `./orden`
(`OrdenRegistrada`) del común: `id`, `name` (la acción), `lastModified`, `datos` y `aceptado`.

```jsonc
// TEÓRICO: ejemplos
{"id":"…","name":"instalar","lastModified":"2026-12-15T…","datos":{"app":"instrumentum","carpeta":"…"},"aceptado":true}
{"id":"…","name":"encender","lastModified":"…","datos":{"app":"instrumentum","via":"Tocar en el navegador","grupo":12345},"aceptado":true}
{"id":"…","name":"abrir","lastModified":"…","datos":{"app":"instrumentum","abre":"http://127.0.0.1:1880/…"},"aceptado":true}
{"id":"…","name":"parar","lastModified":"…","datos":{"app":"instrumentum","grupos":1,"vivos":0},"aceptado":true}
{"id":"…","name":"encender","lastModified":"…","datos":{"app":"instrumentum"},"aceptado":false,"motivo":{"tipo":"sin_si"}}
```

No guarda valores de variables ni nada de lo que se escribe en la app: solo qué se ha pedido y cómo ha ido.

## 2 · Cómo se leen

- **Orden, para quien está en la máquina:** `enye-juegos lista --json` gana `status`, `faltas` y la situación de las vías.
  `enye-juegos encendido --json` y `enye-juegos registro --json [--desde <fecha>]`, nuevas.
- **MCP, para Oraculum y los agentes** (acuerdo entre el lanzador, la prensa MCP y el editor de bloques): un servidor
  pequeño de solo lectura, de Scriptorium y no de Instrumentum. Herramientas con la convención de entidades:
  `entity_app_list`, `entity_app_get` y `entity_app_summary`, filtradas por `lanzador`. Lee las órdenes de arriba y no
  copia su lógica. Dónde vive y con qué puerto está **abierto**: está por decidir (lanzador-sdk u otro sitio). Si se
  añaden `encendido` y `suceso`, siguen la misma convención: `entity_encendido_list`, `entity_suceso_list`.

## 3 · Lo que Oraculum puede comprobar (punto 12)

| Paso de misión | Sonda | Se cumple si |
|---|---|---|
| Instrumentum está en el menú | `entity_app_get {id: "enye:instrumentum"}` | existe y `status` es `listo` |
| Lo has encendido desde el menú | `entity_suceso_list` | hay un `encender` de `instrumentum` con `aceptado: true`, después del inicio de la misión |
| Está encendido | `entity_app_get` | la vía «Tocar en el navegador» está `encendida` |
| Has parado todo | `entity_suceso_list` y `entity_encendido_list` | hay un `parar` con `vivos: 0` y ya no queda nada encendido |

La primera toma no es del lanzador: la comprueban hodometrum y torculum.

## 4 · Lo que cambia en cada sitio (para cuando haya go de construir)

| Dónde | Qué | De quién |
|---|---|---|
| `lanzador/enye-juegos` | `lista --json` con status, faltas y situación; `encendido --json`; `registro --json`; escribir `registro.jsonl` | Ñ_SDK |
| `scriptorium-shared-sdk/src/app.ts` | tipos `EntidadApp`, `EntidadEncendido` y el `name` de los sucesos, marcados TEÓRICO | Compositorium |
| El MCP de lectura | `entity_app_*` y, si se quiere, `entity_encendido_*` y `entity_suceso_*` | Lanzador-SDK (propuesto) |
| Dominio de Oraculum | los pasos de la tabla 3 | Oraculum |

## 5 · Lo que no se resuelve aquí

- Si `registro.jsonl` debe rotar o caducar.
- Si un agente puede encender por MCP. Aquí todo es lectura: encender sigue pidiendo el sí de una persona.
- La entidad «toma» y sus hermanas de Instrumentum son del punto 13 y de sus dueños.
