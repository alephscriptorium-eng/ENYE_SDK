# Capa legal · p. ej. TECOUS (su widget TCU), vista desde ñ

Para ñ, el tipo es **capa legal**: un producto que pone sobre un texto legal una capa de iconos, un
resumen en lenguaje claro y el original, y registra la aceptación. **TECOUS** es la capa legal que hay
hoy, el ejemplo; el kit y los packs no la nombran. Todo lo que es solo suyo vive en esta carpeta, que
se puede borrar sin romper nada más. Otra capa legal entraría igual: su carpeta en `anfitriones/`.

A qué se tiene que atener un recorrido de ñ para convivir con el producto de TECOUS. Todo sale de su
**documentación pública**, <https://tecous.es/developers>, leída el 3 de diciembre de 2026. No se ha
mirado el código del widget: sus términos (`/terms`, v2.0.0) prohíben copiar, descompilar e ingeniería
inversa, y aquí no hace falta.

## La interfaz que publican

**Instalación.** Un snippet antes de `</body>`. El widget se monta solo, como botón flotante abajo a la
derecha. También existe como elemento: `<tecous-widget api-key="pk_...">`.

```html
<script async src="https://cdn.tecous.es/tcu/widget/v1/tecous-widget.js"></script>
<script>
  window.Tecous = window.Tecous || [];
  window.Tecous.push(['init', { apiKey: 'pk_live_TU_CLAVE' }]);
</script>
```

Hay dos formas de cargarlo: versión fijada con `integrity` (recomendada por ellos) o el canal `v1`,
que se actualiza solo y no admite `integrity`.

**Claves.** `pk_` es pública y viaja en el HTML; solo vale en los dominios autorizados en su Client
Hub. `sk_` es de servidor, no va nunca al navegador y es de los planes Ultra y Enterprise.

**Cola de comandos** (`window.Tecous`, patrón de analítica: se puede empujar antes de que cargue):

| Comando | Para qué |
|---|---|
| `['init', { apiKey }]` | Arranca el canal con la `pk_` |
| `['on', evento, fn]` | Suscribirse a un evento |
| `['reportAcceptance']` | La web avisa de que su usuario ha aceptado; el widget lo registra |
| `window.Tecous.getState()` | Para verificar: `initialized: true` |

**Eventos.**

| Evento | Qué trae | Qué significa |
|---|---|---|
| `ready` | `snapshotId`, plan | Documento cargado. Se re-emite a quien se suscribe tarde |
| `acceptance` | `auditLogId` | Aceptación registrada |
| `error` | `retryable` | Fallo al registrar. Reintentar solo si `retryable` es `true` |
| `document_changed` | | El documento cambió con la página abierta; el widget recarga solo |
| `panel_opened` | `panel` (`terms`, `feedback`, `tutorial`, `accessibility`), `trigger` (`user`, `api`) | Se abre o cambia un panel |

**Servidor a servidor** (Ultra y Enterprise), con cabecera `x-api-key: sk_...`:
`GET https://api-tcu.tecous.es/api/v1/tcu/snapshots/active` da el documento vigente y
`POST …/api/v1/tcu/audits` con `{ snapshotId, deviceId, action: "ACCEPT" }` registra la aceptación.

**Respuestas del canal:** 401 clave, 403 dominio no autorizado, 404 sin documento en vigor, 409 documento
cambiado o testigo caducado (60 min), 429 límite, 503 temporal y reintentable.

**Principio que repiten:** «El mecanismo de consentimiento es siempre del titular de la web; TECOUS
registra.»

## Cómo se acopla ñ

| Lo suyo | Lo nuestro | Dónde |
|---|---|---|
| Tres capas: icono, resumen, original | `capas` en un paso de un recorrido | cualquier pack de recorridos (p. ej. `packs/consenso/`) |
| `ready` → `snapshotId` | El guion queda atado a una versión del documento | `puente.mjs` |
| `document_changed` | Avisar de que el guion puede estar viejo | `puente.mjs` |
| `panel_opened: terms` / `tutorial` | Ofrecer el recorrido con el elenco | `sugerenciaPara` |
| `panel_opened: accessibility` | Ofrecer las entradas de ñ (voz, gestos) | `sugerenciaPara` |
| `reportAcceptance` | Solo con un gesto expreso de la persona; un recorrido no acepta nada | `puente.aceptar()` |
| Cola de comandos | El puente solo empuja `on` y, si se lo piden, `reportAcceptance` | `puente.mjs` |

Sin widget en la página el puente no hace nada: el recorrido sigue funcionando suelto.

## Qué hay en esta carpeta

- `puente.mjs`: el adaptador sobre la cola documentada.
- `simulador.mjs`: una cola de mentira que se porta como dice la documentación. No es el widget.
- `probar.mjs`: las pruebas del puente contra el simulador.
- `destino.mjs` y `anfitrion.mjs`: un destino más de `construir.mjs`, `dist/tecous/<pack>.html`. Es la
  página suelta (sin la entrada «manos», por el tope de 100 KB) con la cola **simulada** arrancada al
  cargar y el puente escuchándola: una franja dice «Capa legal (simulada): documento <snapshotId>» y,
  en los packs de tipo «deslinde», el asiento de cierre del acta lleva `capaLegal: <snapshotId>`.
  Sale una página por pack, del tipo que sea. Sin widget real, sin clave y sin red.

## Sin comprobar

- **Nada se ha probado contra el widget real**: hace falta una `pk_` y un dominio autorizado, que da
  TECOUS al contratar. Lo que la documentación no dice (la forma exacta de los datos de cada evento,
  si hay un comando para abrir un panel desde fuera) no se ha supuesto.
- **El puente solo está montado contra la cola simulada** (`dist/tecous/`), no junto al widget. Falta decidir dónde vive el recorrido:
  dentro de un panel suyo, junto a su botón, o como página aparte enlazada. Eso es cosa de hablarlo
  con ellos.
- **La franja no se ha visto en un navegador**, ni se ha jugado una partida entera en `dist/tecous/`:
  la prueba monta la página y comprueba el cierre con un motor de mentira, sin DOM.
- La página suelta de ñ no carga nada de fuera. Una página con su snippet sí, y sería un destino aparte.
