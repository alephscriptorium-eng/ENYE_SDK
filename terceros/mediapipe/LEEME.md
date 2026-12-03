# terceros/mediapipe · el motor de la entrada de manos

Código de terceros, fijado y dentro del repo. La página lo pide de aquí al encender «Dedos»; nunca de un CDN.

| Fichero | Qué es | Bytes | sha256 |
|---|---|---|---|
| `vision_bundle.mjs` | La biblioteca | 155 990 | `fb0c02c296f44ce0cc324ba16bd646d8773eb4a7847db4019cc4d0430db7a9b5` |
| `wasm/vision_wasm_internal.js` | El cargador del motor | 336 624 | `2aa5fd3fdd3d8208cd7587df0bb19fb6925c4ea16a76dd025aedc1f64d6a6309` |
| `wasm/vision_wasm_internal.wasm` | El motor | 14 665 716 | `225bc06c0f51a9cf31fea0e9e0b0243e9e01fb5ef332cc1a7fa6656dbdfdaabf` |

- **De dónde.** Paquete npm `@mediapipe/tasks-vision`, versión **1.2.3** (publicada el 11 nov 2026),
  bajado el 3 dic 2026 con `npm pack @mediapipe/tasks-vision@1.2.3`. Son tres de sus doce ficheros,
  sin tocar. Los otros (variante para módulos, mapas, tipos, CommonJS) no hacen falta.
- **Licencia.** Apache-2.0, según su `package.json`. El paquete no trae fichero de licencia.
- **Para subir de versión.** Otro `npm pack`, copiar los mismos tres ficheros, poner aquí sus sumas
  y pasar la guía de `pruebas/MANUAL.md`. `pruebas/listo.mjs` compara las sumas.

## El modelo

`gesture_recognizer.task` no viene en el paquete ni en este repo todavía. Se trae una vez con:

```
node terceros/traer-modelo.mjs
```

Deja el fichero aquí y apunta en `MODELO.txt` de dónde vino, cuánto pesa y su suma. Su tamaño y su
licencia están sin mirar: el almacén de modelos de Google no se alcanza desde donde se preparó esto.
