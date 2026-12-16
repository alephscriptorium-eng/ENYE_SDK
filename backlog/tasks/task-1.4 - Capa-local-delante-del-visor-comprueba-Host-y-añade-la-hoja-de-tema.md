---
id: TASK-1.4
title: 'Capa local delante del visor: comprueba Host y añade la hoja de tema'
status: En curso
assignee: []
created_date: '2026-12-16T00:56:46Z'
updated_date: '2026-12-16T01:16:15Z'
labels:
  - backlog
  - aspecto
  - seguridad
dependencies:
  - TASK-1.2
parent_task_id: TASK-1
priority: high
ordinal: 5
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Una capa genérica en 127.0.0.1 delante del puerto del visor: rechaza las peticiones cuyo Host no sea el suyo (reenlace de DNS), deja pasar lo demás (websocket incluido), añade la hoja de tema que se elija y, con el visor apagado, dice que está apagado y cómo encenderlo. Genérica: la ofrece el lanzador (lanzador-sdk) para cualquier visor, con la plantilla de la casa o la de cada uno; enye-backlog la usa. Con ella sobran el vigía y el tope de enye-backlog.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Una petición con otro Host recibe 403 y no llega al visor
- [ ] #2 El visor funciona igual detrás de la capa, websocket incluido
- [ ] #3 Con el visor apagado, la página lo dice
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
La capa es de lanzador-sdk (src/visor.ts). enye-backlog ya la pone delante: visor en un puerto interno (+100), capa en el público con el tema (casa por defecto; ENYE_BACKLOG_TEMA). Probado: <link> del tema, Host ajeno 403, websocket 101 y Origin ajeno 403. Falta el modo estricto (el visor encerrado, sin puerto alcanzable), en lanzador-sdk; hasta entonces siguen el vigía y el tope.
<!-- SECTION:NOTES:END -->
