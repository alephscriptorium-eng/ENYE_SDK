---
id: TASK-4
title: 'Salir de la semilla: el lanzador comprueba las apps con revisarApp del común y avisa antes de rechazar'
status: En curso
assignee: []
created_date: '2026-12-18T03:15:00Z'
updated_date: '2026-12-18T04:15:00Z'
labels:
  - lanzador
  - comun
dependencies: []
priority: high
ordinal: 3005
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
«Salir de la semilla»: lo que entra en «Ñ · juegos» se comprueba con las piezas del común (`@aleph/scriptorium-shared-sdk`), no con una copia. Hoy `app_leer` (lanzador/enye-juegos) aplica a mano, en Python, las reglas de `revisarApp` (`./app`), y ya divergen: el lanzador no mira la forma de «desinstalar» y «restaurar» (si no vale, la calla) ni «red» ni el tipo de «lema»; el común no mira el disco (scripts del package.json, ficheros de la carpeta, variables de «carpeta»), que es cosa de quien tiene la carpeta.

Alcance por clase:
- **App** (`app.json`, scriptorium-app/1): la forma la decide `revisarApp`; el disco lo sigue mirando el lanzador.
- **Juego** (pack con `contenido.json`): el común no tiene hoy forma de pack. Su semilla es la de este repo, `revisar()` de `nucleo/contenido.mjs`; llevarla al común es otra tarea.
- **Entrega .enye** (`paquete.json` con huellas): tampoco tiene forma en el común; el lanzador comprueba huellas y firma con su código. Igual: otra tarea.

Rechazar, en dos tiempos, sin romper lo instalado:
1. **Aviso** (desde que se haga): al instalar y en el panel, «aviso: la ficha no pasa la revisión del común: <fallo>. Hoy se instala; a partir de <versión> no». Queda en el registro como suceso.
2. **Rechazo** (en la versión anunciada): `instalar` no apunta una app cuya ficha no pase, con «no se instala: la ficha no pasa la revisión del común (<fallo>)». Lo ya apuntado no se quita: se marca y se ofrece «Quitar».
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Una prueba de probar.mjs pasa los mismos casos (buenos y rotos, incluidos «desinstalar», «restaurar», «red» y «lema») por app_leer y por revisarApp de una versión fijada del común, y falla si uno acepta lo que el otro rechaza en la forma
- [x] #2 El lanzador usa revisarApp de esa versión fijada, dentro del repo y sin bajar nada al ejecutar; el disco lo sigue mirando él
- [ ] #3 Una ficha que no pasa se instala con el aviso de arriba y deja un suceso; tras la versión anunciada, no se instala y lo dice
- [x] #4 Las apps apuntadas hoy (instrumentum, sala) pasan; si alguna no, se avisa a su dueño antes del rechazo
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Medido el 18-12-2026 con revisarApp de scriptorium-shared-sdk 0.1.0-beta.5 (dist local) y app_leer: instrumentum (repo y copia instalada) y sala pasan los dos sin fallos. El juego pensamiento no tiene app.json: le toca la revisión de packs, no esta. Hoy el repo no depende del común (ninguna referencia en package.json).

18-12-2026, construido (sin el rechazo, aplazado): el común fijado en 0.1.0-beta.5 (package.json y package-lock.json; se pone con npm ci; la copia no se sube porque el común sale sin licencia). lanzador/ficha-comun.mjs revisa con revisarApp; app_leer ya no se rompe con «lema», «abre» o «salud» que no son texto. Aviso al instalar y en el panel, y en el registro (datos.aviso del suceso «instalar»). La prueba de probar.mjs pasa 19 casos por los dos lados. #3, a medias: el aviso está; el rechazo, no.
<!-- SECTION:NOTES:END -->
