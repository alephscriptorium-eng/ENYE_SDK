---
id: TASK-1.1
title: Tablero de backlog en la terminal, con la plantilla de los paneles
status: Hecho
assignee: []
created_date: '2026-12-16T00:56:46Z'
updated_date: '2026-12-16T00:58:18Z'
labels:
  - backlog
  - aspecto
dependencies: []
parent_task_id: TASK-1
ordinal: 2
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Una entrada en el panel de la casa que enseña cada backlog (los mismos que encuentra enye-backlog) y sus tareas por estado, con la plantilla de los paneles (ox-tui.sh). Lee con «backlog task list --plain»; no enciende ningún servidor.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Desde el panel se ve cada backlog con sus tareas por estado
- [x] #2 No enciende ningún visor web ni abre puertos
- [x] #3 Sin backlog instalado, lo dice y no falla
<!-- AC:END -->
