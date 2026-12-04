# sueltos/ · juegos que todavía no son un pack

Páginas autónomas hechas fuera del kit (p. ej. como artefacto de Claude) con su estética y sus reglas,
guardadas tal cual para no perderlas. `construir.mjs` las copia a `dist/` y a `docs/jugar/` junto a
las de los packs, con su miniatura (`<id>.svg`), y el catálogo del portal las enseña.

No pasan por `nucleo/`: no tienen entradas (gestos, voz), ni voces de 42, ni anfitrión. Convertir una en
pack es trabajo aparte.

**Hoy no queda ninguno.** La carpeta se queda con este fichero: si llega otra página así, se deja aquí
con su `<id>.svg` y entra sola en `dist/` y en el portal.

| Fichero | Qué fue | Dónde está ahora |
|---|---|---|
| `laligagate.html` | «¿Compila? #LaLigaGate»: seis rondas sobre la inadmisión del amparo de RootedCON y un «elige tu aventura» con pronóstico. Corte: 3 dic 2026. Artefacto de Claude, copiado sin cambios el 2026-12-03 (sha256 `bcbb09a0…`) | Desde el 2026-12-04 es el pack `packs/laligagate/`, de tipo «tramos»; su miniatura es `packs/laligagate/thumbnail.svg`. El original sigue en el historial de git: `git show 0d72200:sueltos/laligagate.html` |
