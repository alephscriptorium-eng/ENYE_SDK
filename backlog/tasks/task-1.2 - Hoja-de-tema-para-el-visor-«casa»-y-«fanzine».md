---
id: TASK-1.2
title: 'Hoja de tema para el visor: «casa» y «fanzine»'
status: En curso
assignee: []
created_date: '2026-12-16T00:56:46Z'
updated_date: '2026-12-16T01:09:45Z'
labels:
  - backlog
  - aspecto
dependencies: []
parent_task_id: TASK-1
ordinal: 3
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Una hoja que redefine las variables de Tailwind 4 del visor (fuentes, grises, azul, rojo, ámbar, verde, radios) con el aspecto de la casa (tinta sobre papel, Courier del sistema, pósit) y otra con el fanzine (recortes, cinta, sin color). Sin fuentes embebidas. La usan la instantánea y la capa.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Dos hojas, casa y fanzine, sin fuentes de terceros dentro
- [x] #2 Probadas sobre la versión fijada del visor
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Hechas lanzador/temas/casa.css y fanzine.css. Probadas en Firefox sin ventana sobre el visor 1.57.4, con un inyector de prueba (capturas en la carpeta de la casa). Falta: probarlas detrás de la capa de lanzador-sdk (TASK-1.4) y el modo oscuro.
<!-- SECTION:NOTES:END -->
