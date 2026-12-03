# Los ejemplos de Lean, sin compilar

`Nivel1.lean` reúne los cuatro ejemplos de Lean que usa el nivel 1 del juego.

**No se han compilado.** En el entorno donde se escribió el juego se descargó Lean 4.36.0
(la versión oficial de `leanprover/lean4`), pero no se permitió ejecutarlo. Los ejemplos son
Lean básico y lo que el juego afirma de ellos es comportamiento conocido, pero un juego que
se llama «¿Compila?» no debería salir sin esta comprobación.

## Cómo comprobarlos

Con [elan](https://github.com/leanprover/elan) instalado:

```sh
lean Nivel1.lean
```

## Qué debería salir

| Ronda | Qué afirma el juego | Qué mirar en la salida |
| --- | --- | --- |
| 1 | `a` se acepta; `b` se rechaza | Un solo error, en la línea de `b` |
| 2 | `sorry` deja compilar con aviso | `declaration uses 'sorry'` |
| 2 | `#print axioms` delata el hueco | `sorryAx` en la lista de `Ronda2.grande` |
| 3 | Un axioma propio no da aviso | Ningún aviso en `Ronda3.grande` |
| 3 | `#print axioms` lo enseña | `Ronda3.atajo` en la lista |
| 4 | El enunciado vacío compila limpio | `does not depend on any axioms` |

`lean` termina con código de error por la línea de `b`: es lo esperado.

El texto exacto del error de la ronda 1 cambia entre versiones de Lean. Por eso el juego
lo describe y no lo cita.

Si algo no coincide, manda Lean: se corrige `packs/compila/contenido.json` y se ejecuta
`node construir.mjs`.
