# ¿Es lo que dice ser? · borrador de guion

Borrador para que lo lea aleph antes de construir nada. Esquema y una escena de muestra. Los textos finales los
escriben Scrinium y Editorial.

## Dónde vive y dónde se enlaza

Propuesta, por confirmar entre Ñ-SDK, Scrinium y Editorial: el juego **vive en la web de los juegos de ñ**, como un
juego más (se juega en su página, junto a la descarga firmada que enseña a comprobar), y la **portada de
alephscriptorium.eu lo enlaza**, cerca de «Embárcate» y de Contacto, donde están las claves.

## Qué es

Un tutorial que se juega: comprobar lo que bajas como un hábito de salud. Con el material real de la casa, y todo
comprobable desde fuera, sin cuenta.

## Forma

Un pack de tipo «tramos» de Ñ, como «¿Compila? #LaLigaGate»: primero un test y después un recorrido.

1. **Tramo 1 · ¿Compila?** Cinco rondas. 42 afirma algo sobre una descarga y tú eliges la respuesta que se sostiene.
2. **Tramo 2 · Compruébalo tú.** Un recorrido de cuatro pasos con órdenes de verdad sobre el paquete publicado de
   «¿Optimizar el pensamiento?» en la forja. Tiene un desvío: cambiar un byte y ver qué pasa.
3. **Final · El hábito.** Tres gestos: la suma, la clave traída de fuera y la firma. Y cómo los hace «Ñ · juegos» por ti.

## Tramo 1 · las cinco rondas

| | 42 afirma | La que se sostiene |
|---|---|---|
| 1 | «Lo bajé de la web de la casa: ya es de la casa.» | La web dice de dónde viene. Quién lo hizo lo dice la firma. |
| 2 | «La suma coincide: lo firmó servicios@.» | La suma dice que no ha cambiado. Quién lo hizo lo dice la firma. |
| 3 | «La clave pública viene dentro del paquete: compruebo con ella.» | La clave se trae de otro sitio: WKD o la página de contacto. |
| 4 | «Ha cambiado un byte: no pasa nada.» | Cambia la suma y la firma no cuadra. «Ñ · juegos» lo instala como ajeno: solo la página. |
| 5 | «Firma buena: ya no hace falta mirar qué ejecuta.» | La firma dice quién. El instalador enseña todas las órdenes y pide un sí. |

## Tramo 2 · Compruébalo tú

1. **Baja los tres ficheros**: `pensamiento-0.6.1.enye`, `SHA256SUMS` y `SHA256SUMS.asc`, de la forja.
2. **La suma.** `sha256sum -c SHA256SUMS` → «OK».
3. **La clave, de fuera.** `gpg --auto-key-locate clear,nodefault,wkd --locate-keys servicios@alephscriptorium.eu` →
   huella `F1EB C8DE B95D 3C2C 1739 31C1 AA6F D6AE D4E2 8274`.
4. **La firma.** `gpg --verify SHA256SUMS.asc SHA256SUMS` → «Good signature».

Desvío: `printf x >> pensamiento-0.6.1.enye` y otra vez el paso 2 → «FAILED». Con ese fichero, «Ñ · juegos» diría
«✗ sin firma de la casa: entra como ajeno».

## Final · El hábito

- La suma: que no ha cambiado.
- La clave, traída de fuera: de quién es la firma.
- La firma: que lo hizo quien dice.
- En la casa, los paquetes nuevos los firma una subclave de servicios@ solo para paquetes (`59911F702643509B`, caduca en
  diciembre de 2027), y «Ñ · juegos» hace los tres gestos al instalar.

## Escena de muestra · ronda 2

**42:** La suma coincide. Lo firmó servicios@.

**Pregunta:** ¿Qué te dice que la suma coincida?

1. Que lo hizo servicios@. *Porque:* la suma la puede calcular cualquiera que tenga el fichero.
2. **Que el fichero no ha cambiado desde que se calculó la suma.** *Porque:* sha256 cambia entero con un solo byte.
3. Que no tiene virus. *Porque:* la suma no mira lo que hace el fichero.
4. Que viene de la forja. *Porque:* el sitio de descarga no queda en la suma.

**Réplica de 42 al acertar:** Para saber quién lo hizo, falta la firma: el `.asc` de al lado.

## Datos que tienen que estar ciertos antes de construir

- La clave que sirve WKD aún no trae la subclave de firma de paquetes (comprobado hoy). Hay que publicarla.
- El paquete de la forja que se usa es el de «¿Optimizar el pensamiento?» 0.6.1, firmado con la clave principal.
