---
id: TASK-2
title: 'Paneles: refrescar con «r», no con «~», en el pie de la plantilla'
status: Por hacer
assignee: []
created_date: '2026-12-16T01:03:06Z'
updated_date: '2026-12-16T01:22:00Z'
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
- [ ] #1 El pie de todos los paneles dice «r refrescar»
- [ ] #2 «r» y «~» refrescan
- [ ] #3 Ninguna tecla del pie pide AltGr
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Medido el 16-12: la plantilla lee la línea entera; «r» sin Intro no hace nada. Propuesta a lanzador-sdk: con terminal, leer una tecla (r, ~, +, x, q y ? al momento; un dígito o «!» abren la línea ya escrita y editable, con Intro); sin terminal, el modo de línea de siempre. Unas 15 líneas y probar los cinco paneles. Una hora.
<!-- SECTION:NOTES:END -->
