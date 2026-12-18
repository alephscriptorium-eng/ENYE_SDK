# lanzador · «Ñ · juegos» en tu equipo

Las órdenes con las que se juega a ñ desde el escritorio, sin servidor ni cuenta:

| Orden | Qué hace |
|---|---|
| `enye-juegos` | La biblioteca: lista los juegos publicados y los que tienes instalados, y abre cada uno por donde se pueda (web, local, consola). `enye-juegos panel` es el menú que abre el icono. Instala paquetes `.enye` comprobando su firma y sus huellas, y abre, para, desinstala y restaura las apps que traen ficha (`app.json`). |
| `enye` | El servidor local de los juegos (`:3010`), que sirve `dist/` de este repo. |
| `enye-instalar-ventana` | Lo que abre el doble clic en un `.enye`: su instalador, en una ventana. |

## Instalar

```
bash lanzador/instalar.sh
```

Enlaza las tres órdenes en `~/.local/bin`, crea la unidad `enye.service` (no la arranca), pone el icono «Ñ · juegos» en
el menú y en el escritorio, y registra el tipo `.enye`. Se puede repetir. `bash lanzador/instalar.sh deshacer` lo quita
todo; los juegos instalados y la biblioteca se quedan.

## Lo que viene de fuera

- **La plantilla de los paneles**, `ox-tui.sh`, sale de lanzador-sdk (`packs/scriptorium/tui/ox-tui.sh`). Se busca en
  `OX_TUI` o en el PATH. Sin ella, `enye-juegos` pinta un panel plano (`tui-plana.sh`) y funciona igual.
- **terminator**, para las ventanas del icono y del instalador.
- **La clave pública de la casa** no viene de fuera: es `docs/servicios-alephscriptorium.asc`, de este repo. Con ella se
  comprueba la firma de un `.enye`; nunca con una clave que traiga el paquete.
- Algunas opciones del panel llaman a otras órdenes por el PATH (`ox`, `ox-enye`, `ox-licenciando`,
  `licenciando-ollama`). Si no están, el panel dice de dónde salen y sigue.

## La ficha de una app, revisada con el común

La forma de `app.json` la decide `revisarApp` de `@aleph/scriptorium-shared-sdk`, en la versión fijada en `package.json`
y `package-lock.json`. Se pone una vez, con `npm ci` en este repo; al ejecutar no se baja nada (`ficha-comun.mjs`). El
lanzador mira además el disco: los scripts de `package.json`, los ficheros de la carpeta y las variables de «carpeta».
Una ficha que no pasa la revisión del común se instala igual, con un aviso al instalar y en su panel, y el aviso queda en
el registro. Sin la copia fijada, el aviso dice que la ficha no se ha revisado.

## Variables

`ENYE_REPO` (este repo), `ENYE_BIBLIOTECA`, `ENYE_JUEGOS` (`~/juegos-enye`), `ENYE_ENTREGAS` (`~/repos/entregas`),
`ENYE_ESTADO`, `ENYE_RESPALDO`, `ENYE_CLAVE_CASA` (un llavero en binario, en lugar del de `docs/`), `ENYE_NAVEGADOR`,
`ENYE_PUERTO`, `ENYE_COMUN` (otra copia del común, para las pruebas) y `OX_TUI`.
