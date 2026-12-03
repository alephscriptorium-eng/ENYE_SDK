-- Nivel1.lean — los ejemplos de Lean del juego «¿Compila?», tal como salen en pantalla.
--
-- Lean 4, sin Mathlib. Cada ronda va en su espacio de nombres para que los nombres
-- coincidan con los del juego.
--
-- NO SE HA COMPILADO EN LA ENTREGA (ver LEEME.md). Lo que el juego afirma de cada
-- ejemplo está anotado al lado. Para comprobarlo:
--
--     lean Nivel1.lean
--
-- Si tu Lean dice otra cosa, manda Lean: corrige el juego.

namespace Ronda1
theorem a : 2 + 2 = 4 := rfl
-- El juego afirma: Lean acepta `a`.

theorem b : 2 + 2 = 5 := rfl
-- El juego afirma: Lean rechaza `b` con un error (los dos lados no coinciden).
end Ronda1

namespace Ronda2
theorem grande : 2 + 2 = 5 := sorry
-- El juego afirma: el fichero sigue compilando, con el aviso «declaration uses 'sorry'».

#print axioms grande
-- El juego afirma: la lista incluye `sorryAx`.
end Ronda2

namespace Ronda3
axiom atajo : 2 + 2 = 5
theorem grande : 2 + 2 = 5 := atajo
-- El juego afirma: compila y sin avisos.

#print axioms grande
-- El juego afirma: depende de `atajo` (Lean lo escribe con su espacio de nombres, `Ronda3.atajo`).
end Ronda3

namespace Ronda4
def HipotesisDeRiemann : Prop := True
theorem hipotesis_de_riemann : HipotesisDeRiemann := trivial
-- El juego afirma: compila, sin `sorry`.

#print axioms hipotesis_de_riemann
-- El juego afirma: no depende de ningún axioma.
end Ronda4
