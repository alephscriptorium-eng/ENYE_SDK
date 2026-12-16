---
id: TASK-1.3
title: Instantánea del backlog en markdown, filtrada por etiqueta
status: Por hacer
assignee: []
created_date: '2026-12-16T00:56:46Z'
updated_date: '2026-12-16T00:56:51Z'
labels:
  - backlog
  - aspecto
dependencies: []
parent_task_id: TASK-1
ordinal: 4
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
«enye-backlog instantanea»: una tabla markdown por backlog (título, estado, etiqueta, alias), sin descripciones, escrita desde «backlog task list --json» porque «board export» no filtra. Fuera las tareas con etiquetas de una lista (fichero de configuración) y los backlogs de repos privados (por la visibilidad de su remoto). Un LEEME dice qué entró y cuántas filas se filtraron. Quien la publique, por ejemplo en la hoja de ruta de una web, la toma de ahí.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Una tabla por backlog público, sin descripciones
- [ ] #2 Ninguna fila con una etiqueta filtrada; ningún repo privado
<!-- AC:END -->
