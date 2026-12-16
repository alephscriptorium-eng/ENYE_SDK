---
id: TASK-2
title: 'Paneles: refrescar con «r», no con «~», en el pie de la plantilla'
status: Hecho
assignee: []
created_date: '2026-12-16T01:03:06Z'
updated_date: '2026-12-16T01:27:55Z'
labels:
  - paneles
  - teclado
dependencies: []
priority: high
ordinal: 1005
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
En un teclado español «~» pide AltGr y otra pulsación. La plantilla de los paneles (ox-tui.sh, de lanzador-sdk: packs/scriptorium/tui/ox-tui.sh; se instala en el PATH) ya acepta «r» para refrescar (case '~'|r), pero el pie y la cabecera solo enseñan «~ refrescar». El cambio: que el pie diga «r refrescar» y la cabecera de teclas también; «~» sigue valiendo. Las demás teclas del pie, medidas en teclado español: «+» va sin modificador; «?» y «!» van con Mayúsculas, sin AltGr; «x», sin modificador. Solo «~» tiene el problema. Cambia en todos los paneles a la vez. El cambio es en lanzador-sdk (su plantilla); tui-plana.sh de ñ no tiene refrescar (repinta en cada vuelta).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 El pie de todos los paneles dice «r refrescar»
- [x] #2 «r» y «~» refrescan
- [x] #3 Ninguna tecla del pie pide AltGr
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Hecho en la plantilla de lanzador-sdk (c9a92df): con terminal, r, ~, +, x, q y ? sin Intro; el pie dice «r refrescar». Comprobado en el panel de la casa: «r» repinta y «x» sale sin Intro; las pruebas por tubería, igual.
<!-- SECTION:NOTES:END -->
