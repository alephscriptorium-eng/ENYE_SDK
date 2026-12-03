// dom.mjs — cuatro utilidades para pintar. Nunca innerHTML con texto del contenido.

export function el(tag, attrs, ...hijos) {
  const n = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach((k) => { if (k === 'class') n.className = attrs[k]; else n.setAttribute(k, attrs[k]); });
  hijos.forEach((h) => { if (h != null) n.append(h); });
  return n;
}

// Convierte `codigo` en <code>.
export function rico(texto) {
  const f = document.createDocumentFragment();
  String(texto).split('`').forEach((trozo, i) => {
    if (!trozo) return;
    f.append(i % 2 ? el('code', null, trozo) : document.createTextNode(trozo));
  });
  return f;
}

export function parrafo(texto, clase) { return el('p', clase ? { class: clase } : null, rico(texto)); }

export function boton(texto, clase, alPulsar) {
  const b = el('button', { type: 'button', class: clase }, texto);
  b.addEventListener('click', alPulsar);
  return b;
}
