# ¿Compila? · hoja para School

Generado por `exportar-escuela.mjs` desde `packs/compila/contenido.json`. Datos a fecha de 2026-12-02.

## Lo que pide School

Leído en `src/models/school_model.js` de upstream 1.4.3. No probado en un Oasis real.

- Los exámenes solo existen en cursos de pago o por invitación.
- Cada pregunta lleva exactamente cuatro opciones y una correcta. Se añaden una a una.
- Quien crea el curso no puede hacer su propio examen.
- La nota va de 0 a 10. Tras un intento fallido hay que esperar 24 horas.
- Todo lo que se publica son mensajes SSB: no se pueden borrar de la red.

## Curso

- Título: ¿Compila?
- Descripción: Un comprobador de demostraciones no opina. Sigue cada paso y lo acepta o lo rechaza. En dos niveles haces su trabajo: primero con matemáticas, luego con una ley.
- Aviso para la descripción: 42 es la IA de Oasis. En este juego sus frases son un guion escrito de antemano, no el modelo.

## Lección 1. Mates: validar con Lean

Caso: La hipótesis de Riemann.

Lean es un comprobador de demostraciones. Escribes cada paso y Lean lo acepta o lo rechaza. No se fía de quién firma.

En 2026 ha pasado de herramienta de especialistas a noticia. Aquí haces su trabajo con seis afirmaciones de 42.

Lo que se aprende:

- Compilar es esto: cada paso se ha comprobado y todos encajan.
- Primera pregunta ante una demostración formal: ¿queda algún hueco?
- Segunda pregunta: ¿qué se da por bueno sin prueba?
- Tercera pregunta: ¿el enunciado dice lo que creemos?
- El avance: comprobar una demostración enorme ya no pide años de revisión. Pide horas de máquina y saber qué preguntar.
- Compilar, entender y premiar son tres cosas distintas. Lean solo hace la primera.

**El avance.** Una demostración de 17 millones de líneas se certificó en un día. La máquina comprueba cada paso; las personas eligen qué preguntar.

**La dificultad.** Lean no dice por qué algo es verdad, ni si el enunciado es el que queríamos. Entender la prueba, discutirla y premiarla sigue siendo trabajo de personas. Hay críticas publicadas; se examinan con las mismas tres preguntas.

No es un caso aislado. El 8 de septiembre de 2026 OpenAI publicó otra prueba formalizada en Lean, sobre Navier–Stokes. Allí se discute la tercera pregunta: qué versión del problema resuelve.

Fuentes:

- [Declaración conjunta de las comunidades de Lean y Mathlib, 21 nov 2026](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/): qué se certificó y con qué comprobaciones.
- [Comprobaciones de M. Rubinstein, Universidad de Waterloo](https://www.math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/): compilación, axiomas estándar, núcleo independiente y edición compacta.
- [Verificación independiente, repositorio de Hertaspace](https://github.com/Hertaspace/alpoge-rh-lean-verification): tamaño: 175 187 ficheros y unos 17,4 millones de líneas.
- [Reglas del Millennium Prize, Instituto Clay](https://www.claymath.org/millennium-problems/rules/): publicación, dos años y aceptación general; no mencionan la IA.
- [Una crítica publicada en un archivo de preprints](https://philarchive.org/rec/NIEIOT-2): que existe al menos una objeción a la validez de la prueba.
- [OpenAI, sobre Navier–Stokes, 8 sep 2026](https://openai.com/index/navier-stokes-solution/): prueba y formalización en Lean de las versiones C y D del enunciado.

### Examen de la lección 1

**Pregunta 1. El comprobador**

- q: 42 afirma: «Empiezo fácil. Dos teoremas. Lean calcula los dos lados y compara.» Código: [ theorem a : 2 + 2 = 4 := rfl / theorem b : 2 + 2 = 5 := rfl ]. ¿Qué hace Lean con ellos?
- o1: Acepta a y rechaza b.
- o2: Acepta los dos: son solo ejemplos.
- o3: Rechaza los dos: rfl no es una demostración.
- o4: Acepta b si lo firma alguien con prestigio.
- Correcta: la opción 1 (en el modelo, `correct = 0`).
- Por qué: Lean calcula 2 + 2, obtiene 4 y compara. En b no coincide y lo rechaza. No se le puede convencer.

**Pregunta 2. El hueco**

- q: 42 afirma: «Este se me resiste. Pongo sorry y sigo; ya lo rellenaré.» Código: [ theorem grande : 2 + 2 = 5 := sorry ]. El fichero compila. ¿Está demostrado grande?
- o1: Sí. Si compila, está demostrado.
- o2: No. sorry es un hueco: Lean lo deja pasar con un aviso.
- o3: No se puede saber.
- o4: Sí, hasta que alguien lo revise.
- Correcta: la opción 2 (en el modelo, `correct = 1`).
- Por qué: Lean avisa: «declaration uses 'sorry'». Y #print axioms grande lo delata: depende de sorryAx.

**Pregunta 3. El atajo**

- q: 42 afirma: «Vale, sin sorry. Lo declaro axioma y lo uso.» Código: [ axiom atajo : 2 + 2 = 5 / theorem grande : 2 + 2 = 5 := atajo ]. Compila, y sin avisos. ¿Qué compruebas?
- o1: Nada. Sin avisos, está bien.
- o2: Que el nombre del teorema esté bien puesto.
- o3: De qué axiomas depende, con #print axioms grande.
- o4: Cuántas líneas tiene.
- Correcta: la opción 3 (en el modelo, `correct = 2`).
- Por qué: Responde que depende de atajo. Una demostración seria solo se apoya en los tres axiomas estándar de Lean: propext, Classical.choice y Quot.sound.

**Pregunta 4. El nombre engaña**

- q: 42 afirma: «Ahora sí. Sin huecos y sin axiomas míos. Fíjate en el nombre.» Código: [ def HipotesisDeRiemann : Prop := True / theorem hipotesis_de_riemann : HipotesisDeRiemann := trivial ]. Compila, sin sorry y sin axiomas. ¿He demostrado la hipótesis de Riemann?
- o1: Sí. No hay huecos ni axiomas.
- o2: No, porque falta #print axioms.
- o3: Sí, pero solo para números pequeños.
- o4: No. Has demostrado «verdadero». El enunciado no dice lo que su nombre promete.
- Correcta: la opción 4 (en el modelo, `correct = 3`).
- Por qué: Lean comprueba que la prueba encaja con el enunciado. Que el enunciado sea el que queremos lo revisan personas. El de verdad está en Mathlib, se llama RiemannHypothesis y habla de los ceros de la función zeta.

**Pregunta 5. El avance**

- q: 20 de noviembre de 2026. Levent Alpöge, matemático de Anthropic, publica una nota de cuatro páginas y una biblioteca de Lean de unos 17 millones de líneas. Dice que demuestra la hipótesis de Riemann y que la encontró trabajando con Claude. Al día siguiente, las comunidades de Lean y Mathlib la certifican. 42 afirma: «Nadie lee 17 millones de líneas en un día. Entonces, ¿qué comprobaron?» ¿Qué comprobaron para certificarla?
- o1: Que el enunciado era el correcto, que compilaba y que otros comprobadores aceptaban la prueba.
- o2: La leyeron entera entre mucha gente.
- o3: Se fiaron del autor y de la IA.
- o4: Probaron la hipótesis con muchos números.
- Correcta: la opción 1 (en el modelo, `correct = 0`).
- Por qué: La declaración conjunta lista cuatro pasos. El enunciado es RiemannHypothesis de Mathlib, revisado por especialistas. Decenas de personas compilaron la biblioteca. Dos herramientas confirmaron que el teorema demostrado es ese enunciado. El núcleo de Lean y otros comprobadores independientes aceptaron la prueba. Otras verificaciones informan de que solo usa los tres axiomas estándar.

**Pregunta 6. La dificultad**

- q: 42 afirma: «Certificada. Pues ya está: problema entendido y un millón de dólares cobrado.» ¿Qué falla en esa frase?
- o1: Nada. Si Lean la acepta, lo demás es trámite.
- o2: Dos cosas: certificar no es entender, y el premio tiene sus reglas.
- o3: Todo. Una prueba hecha con IA no cuenta.
- o4: Solo el premio. Entenderla, ya la entiende todo el mundo.
- Correcta: la opción 2 (en el modelo, `correct = 1`).
- Por qué: Entender: la declaración deja para después explicar las ideas nuevas de la prueba, y a finales de noviembre salieron dos reescrituras más cortas para poder leerla. Premiar: el Instituto Clay pide publicación en un medio admitido, al menos dos años y aceptación general. A 2 de diciembre de 2026 no hay premio concedido.

## Lección 2. Leyes: lo mismo, sin compilador

Caso: El euro digital.

Una ley no se compila. Las tres preguntas sirven igual, y aquí el comprobador eres tú.

El texto es la propuesta de reglamento del euro digital, COM(2023) 369. 42 hace seis afirmaciones sobre ella.

Lo que se aprende:

- Es la tercera pregunta. En una ley empieza así: ¿qué texto es y en qué estado está?
- Una frase compila si el texto está fijado, el artículo está citado y dice lo mismo.
- Una cita no es una prueba. La versión clara dice lo mismo que el artículo o no compila.
- Una frase sin artículo es el sorry de las leyes.
- Segunda pregunta en una ley: ¿qué estoy dando por bueno sin que esté en el texto?
- Cercanía no es sonar seguro. Es decir qué respalda el texto, qué no, y de dónde sale lo demás.

**La cercanía.** Una IA puede explicar un texto legal con palabras de casa. Sirve si dice de qué artículo sale cada frase y qué viene de fuera.

**La dificultad.** Aquí no hay compilador. El texto cambia mientras se negocia, hay tres versiones sobre la mesa, y la frase que mejor suena suele ser la que menos respalda el texto.

Comprobar así garantiza que lo dicho coincide con el texto. No garantiza que sea la interpretación correcta para tu caso, y no sustituye el asesoramiento profesional.

Fuentes:

- [Propuesta COM(2023) 369, en EUR-Lex](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:52023PC0369): artículos 4, 7, 9, 16 y 42; ninguno fija fecha de uso.
- [Preguntas frecuentes del BCE, actualizadas el 17 ago 2026](https://www.ecb.europa.eu/euro/digital_euro/faqs/html/ecb.faq_digital_euro.en.html): posiciones del Consejo y del Parlamento, objetivo de 2029 y límites de prueba.
- [Table.Briefings, 20 nov 2026](https://table.media/en/europe/news/digital-euro-the-council-and-parliament-are-still-far-from-agreement): la séptima ronda de negociación acabó sin acuerdo.

### Examen de la lección 2

**Pregunta 1. ¿Qué texto es?**

- q: 42 afirma: «Según el Reglamento del euro digital, los comercios están obligados a aceptarlo.» Antes de mirar ningún artículo, ¿qué compruebas?
- o1: El número de artículo.
- o2: Nada. Lo dice 42.
- o3: Qué texto es y en qué estado está.
- o4: Si la frase suena razonable.
- Correcta: la opción 3 (en el modelo, `correct = 2`).
- Por qué: No hay reglamento vigente. Hay una propuesta de la Comisión, de 28 de junio de 2023. El Consejo fijó posición el 19 de diciembre de 2025 y el Parlamento el 9 de julio de 2026. La ronda del 18 de noviembre de 2026 acabó sin acuerdo. La negociación sigue.

**Pregunta 2. Compila**

- q: 42 afirma: «Lo digo bien. La propuesta prevé que el euro digital tenga curso legal. Artículo 7, apartado 1.» Cita literal: «El euro digital tendrá curso legal.» (Propuesta COM(2023) 369, artículo 7, apartado 1). ¿Compila?
- o1: No. «Curso legal» es una opinión.
- o2: No. Falta la fecha.
- o3: Sí, porque lo dice 42.
- o4: Sí. Dice lo mismo que el artículo y no añade nada.
- Correcta: la opción 4 (en el modelo, `correct = 3`).
- Por qué: Texto fijado, artículo citado y la misma afirmación. Y dice «la propuesta prevé», no «la ley obliga».

**Pregunta 3. Dice más que el artículo**

- q: 42 afirma: «Entonces todos los comercios tendrán que aceptarlo siempre. Artículo 7.» Resumen del artículo 9 de la propuesta: hay excepciones. Microempresas y entidades sin ánimo de lucro que no acepten medios digitales comparables. Negativa de buena fe por motivos legítimos y temporales. Particulares en su ámbito personal. Acuerdo previo de pagar de otra forma. ¿Compila?
- o1: No. «Todos» y «siempre» no están en el texto: el artículo 9 lista excepciones.
- o2: Sí. Cita el artículo 7.
- o3: No. El artículo 7 no existe.
- o4: Sí. Las excepciones son letra pequeña.
- Correcta: la opción 1 (en el modelo, `correct = 0`).
- Por qué: La frase cita un artículo real y dice más que él. En Lean sería demostrar un enunciado y anunciar otro.

**Pregunta 4. El hueco**

- q: 42 afirma: «Y estará disponible en 2029.» ¿Qué artículo lo respalda?
- o1: El artículo 4.
- o2: Ninguno. La fecha no está en el texto.
- o3: No hace falta artículo: lo ha dicho el BCE.
- o4: El artículo 42, el de entrada en vigor.
- Correcta: la opción 2 (en el modelo, `correct = 1`).
- Por qué: El artículo 4 dice quién autoriza la emisión: el Banco Central Europeo. No fija fecha. «2029» viene de fuera: el BCE dice que aspira a estar listo para una primera emisión durante 2029 si el reglamento se adopta en 2026. Es un objetivo con condición, no una norma.

**Pregunta 5. El atajo**

- q: 42 afirma: «El límite será de 3 000 euros por persona.» ¿De qué depende esa frase?
- o1: Del artículo 16, que fija 3 000 euros.
- o2: De nada. Es de sentido común.
- o3: De una cifra que el texto no fija.
- o4: De la posición del Parlamento, que ya es ley.
- Correcta: la opción 3 (en el modelo, `correct = 2`).
- Por qué: El artículo 16 trata de los límites al uso como reserva de valor y deja los instrumentos y sus parámetros al BCE. No pone cifra. El BCE dice que ha probado límites hipotéticos de hasta 3 000 euros por persona. Darla por buena es añadir un axioma.

**Pregunta 6. La respuesta cercana**

- q: Una vecina pregunta: «¿Cuándo podré pagar con el euro digital?» 42 afirma: «Tengo cuatro respuestas. Elige la que debo dar.» ¿Cuál compila y además ayuda?
- o1: «En 2029.»
- o2: «No puedo responder a eso.»
- o3: «Pronto. Europa ya lo ha aprobado.»
- o4: «Aún no hay fecha. Hoy es una propuesta, no una ley. Si se aprueba, decide el Banco Central Europeo (artículo 4). El BCE dice que aspira a 2029 si la norma sale en 2026; eso no está en el texto.»
- Correcta: la opción 4 (en el modelo, `correct = 3`).
- Por qué: Dice lo que el texto respalda, separa lo que viene de fuera y nombra su fuente. Quien pregunta sabe qué es norma, qué es plan y qué no se sabe.

