// dom-de-mentira.mjs — lo justo de un navegador para abrir una página construida sin navegador.
//
// Las pantallas solo pintan con nucleo/dom.mjs (createElement, append, atributos y clases) y solo oyen
// «click», «submit» y «keydown». Con eso basta para abrir el HTML de dist/ tal como sale, pulsar sus
// botones y sus teclas, y leer lo que queda en pantalla. No es un navegador: no hay estilos, ni
// maquetación, ni cámara, ni micrófono (las entradas que los piden no se ofrecen, como en un equipo
// que no los tiene). Lo que solo se ve con un navegador de verdad está en pruebas/navegador.py.

import vm from 'node:vm';

class Nodo {
  constructor(documento, tag, texto = '') {
    this.ownerDocument = documento; this.tagName = tag ? tag.toUpperCase() : null; this.hijos = []; this.parentNode = null;
    this.atributos = {}; this.oyentes = {}; this.style = {}; this.valor = texto; this.value = ''; this.disabled = false; this.scrollTop = 0;
    const clases = () => (this.atributos.class || '').split(/\s+/).filter(Boolean);
    const pon = (lista) => { this.atributos.class = lista.join(' '); };
    this.classList = {
      contains: (c) => clases().includes(c),
      add: (...cs) => pon([...new Set([...clases(), ...cs])]),
      remove: (...cs) => pon(clases().filter((c) => !cs.includes(c))),
      toggle: (c, si = !clases().includes(c)) => { if (si) this.classList.add(c); else this.classList.remove(c); return si; },
    };
  }

  get className() { return this.atributos.class || ''; }
  set className(v) { this.atributos.class = v; }
  get id() { return this.atributos.id || ''; }
  set id(v) { this.atributos.id = v; }
  get children() { return this.hijos.filter((h) => h.tagName && h.tagName !== '#FRAGMENTO'); }
  get firstChild() { return this.hijos[0] || null; }
  setAttribute(k, v) { this.atributos[k] = String(v); }
  getAttribute(k) { return k in this.atributos ? this.atributos[k] : null; }
  hasAttribute(k) { return k in this.atributos; }
  removeAttribute(k) { delete this.atributos[k]; }

  get textContent() { return this.tagName ? this.hijos.map((h) => h.textContent).join('') : this.valor; }
  set textContent(v) { this.hijos.forEach((h) => { h.parentNode = null; }); this.hijos = []; if (v) this.append(String(v)); }

  // Un fragmento se vacía en su destino, como en un navegador.
  suelta(cosas) {
    return cosas.flatMap((c) => (c instanceof Nodo ? (c.tagName === '#FRAGMENTO' ? c.hijos.splice(0) : [c]) : [new Nodo(this.ownerDocument, null, String(c))]));
  }
  adopta(nodos, en) {
    nodos.forEach((n) => { if (n.parentNode) n.remove(); n.parentNode = this; });
    this.hijos.splice(en, 0, ...nodos);
  }
  append(...cosas) { this.adopta(this.suelta(cosas), this.hijos.length); }
  appendChild(n) { this.append(n); return n; }
  prepend(...cosas) { this.adopta(this.suelta(cosas), 0); }
  insertBefore(n, antes) { const nuevos = this.suelta([n]); this.adopta(nuevos, antes ? this.hijos.indexOf(antes) : this.hijos.length); return n; }
  remove() { if (this.parentNode) { this.parentNode.hijos = this.parentNode.hijos.filter((h) => h !== this); this.parentNode = null; } }
  after(...cosas) { const p = this.parentNode; p.adopta(p.suelta(cosas), p.hijos.indexOf(this) + 1); }
  replaceWith(...cosas) { const p = this.parentNode; const en = p.hijos.indexOf(this); this.remove(); p.adopta(p.suelta(cosas), en); }
  contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }

  addEventListener(tipo, f) { (this.oyentes[tipo] = this.oyentes[tipo] || []).push(f); }
  removeEventListener(tipo, f) { this.oyentes[tipo] = (this.oyentes[tipo] || []).filter((x) => x !== f); }
  // El suceso sube por los padres hasta el documento, como en un navegador.
  dispatchEvent(ev) {
    ev.target = ev.target || this;
    for (let n = this; n; n = n.parentNode) (n.oyentes[ev.type] || []).forEach((f) => f(ev));
    return !ev.defaultPrevented;
  }
  click() {
    if (this.disabled) return;
    const ev = suceso('click'); this.dispatchEvent(ev);
    // Pulsar el botón de enviar de un formulario lo envía.
    const form = this.getAttribute('type') === 'submit' && this.closest('form');
    if (form && !ev.defaultPrevented) form.dispatchEvent(suceso('submit'));
  }
  closest(sel) { for (let n = this; n; n = n.parentNode) if (n.tagName && casa(n, sel)) return n; return null; }
  focus() { this.ownerDocument.activeElement = this; }
  blur() {}
  scrollIntoView() {}
  getContext() { return null; }

  todos() { return this.hijos.flatMap((h) => (h.tagName ? [h, ...h.todos()] : [])); }
  querySelectorAll(sel) { return this.todos().filter((n) => casa(n, sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }

  // Lo pintado, como marcado: para comparar dos pantallas letra a letra.
  get outerHTML() {
    if (!this.tagName) return this.valor.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const dentro = this.hijos.map((h) => h.outerHTML).join('');
    if (this.tagName === '#FRAGMENTO') return dentro;
    const t = this.tagName.toLowerCase();
    const at = Object.keys(this.atributos).filter((k) => this.atributos[k] !== '' || k !== 'class').map((k) => ` ${k}="${this.atributos[k]}"`).join('');
    const estilo = Object.keys(this.style).map((k) => `${k}:${this.style[k]}`).join(';');
    return `<${t}${at}${estilo ? ` style="${estilo}"` : ''}${this.disabled ? ' disabled' : ''}>${dentro}</${t}>`;
  }
}
// Los enlaces de descarga apuntan a algún sitio y se pulsan.
['href', 'download', 'title', 'type', 'name', 'width', 'height'].forEach((k) => Object.defineProperty(Nodo.prototype, k, {
  get() { return this.getAttribute(k) || ''; }, set(v) { this.setAttribute(k, v); },
}));

const suceso = (type, mas = {}) => ({ type, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...mas });

// Selectores: una lista con comas de «etiqueta», «.clase», «#id» o «etiqueta.clase», con :not(.clase).
function casa(n, selector) {
  return selector.split(',').some((uno) => {
    const m = uno.trim().match(/^([a-z0-9]*)((?:[.#][\w-]+)*)((?::not\(\.[\w-]+\))*)$/i);
    if (!m) throw new Error(`dom de mentira: no sé leer el selector «${uno}»`);
    if (m[1] && n.tagName !== m[1].toUpperCase()) return false;
    for (const x of m[2].match(/[.#][\w-]+/g) || []) if (x[0] === '.' ? !n.classList.contains(x.slice(1)) : n.id !== x.slice(1)) return false;
    for (const x of m[3].match(/\.[\w-]+/g) || []) if (n.classList.contains(x.slice(1))) return false;
    return true;
  });
}

export function crearDocumento() {
  const documento = new Nodo(null, '#documento');
  documento.ownerDocument = documento;
  documento.createElement = (tag) => new Nodo(documento, tag);
  documento.createTextNode = (t) => new Nodo(documento, null, String(t));
  documento.createDocumentFragment = () => new Nodo(documento, '#FRAGMENTO');
  documento.getElementById = (id) => documento.todos().find((n) => n.id === id) || null;
  documento.body = documento.createElement('body');
  documento.append(documento.body);
  documento.activeElement = documento.body;
  return documento;
}

// Abre una página construida: saca de su HTML los datos y el guion, monta el esqueleto de la
// plantilla (barra, marcador y pantalla) y ejecuta el guion en un mundo aparte.
//   { ventana, documento, pantalla, marcador, tecla(k), pulsa(selector | nodo), descargas }
// «ids» son nodos vacíos que se añaden al cuerpo antes de arrancar: lo que un anfitrión espera
// encontrar en su marcado (su barra y su pie), que aquí no se lee del HTML.
export function abrirPagina(html, { direccion = 'file:///juego.html', azar = null, ids = [] } = {}) {
  const documento = crearDocumento();
  const pon = (tag, id, padre = documento.body) => { const n = documento.createElement(tag); n.id = id; padre.append(n); return n; };
  const barra = pon('div', 'topbar'); const marcador = pon('span', 'marcador', barra); const pantalla = pon('main', 'pantalla');
  for (const id of ids) pon('div', id);
  for (const m of html.matchAll(/<script type="application\/json" id="(\w+)">([\s\S]*?)<\/script>/g)) pon('script', m[1]).textContent = m[2];
  const guion = html.match(/<script>\n([\s\S]*)\n<\/script>\s*<\/body>/);
  if (!guion) throw new Error('dom de mentira: la página no trae su guion');

  const almacen = new Map();
  const descargas = []; // lo que la página ha dado a guardar: { nombre, texto }
  const bultos = new Map();
  const url = new URL(direccion);
  const ventana = {
    document: documento, console, URL: Object.assign(function (...a) { return new URL(...a); }, {
      createObjectURL: (b) => { const u = `blob:${bultos.size + 1}`; bultos.set(u, b); return u; }, revokeObjectURL: () => {},
    }),
    URLSearchParams, Blob, TextEncoder, TextDecoder, atob, crypto: globalThis.crypto, setTimeout, clearTimeout,
    location: { href: url.href, search: url.search, protocol: url.protocol, hostname: url.hostname, pathname: url.pathname },
    navigator: {},
    localStorage: { getItem: (k) => (almacen.has(k) ? almacen.get(k) : null), setItem: (k, v) => { almacen.set(k, String(v)); } },
    fetch: () => Promise.reject(new Error('dom de mentira: la página ha pedido algo a la red')),
  };
  ventana.window = ventana;
  // Pulsar un enlace con «download» es guardar lo que lleva dentro.
  const pulsaDeSerie = Nodo.prototype.click;
  documento.createElement = (tag) => {
    const n = new Nodo(documento, tag);
    if (tag === 'a') n.click = function () { pulsaDeSerie.call(this); if (this.hasAttribute('download') && bultos.has(this.href)) descargas.push({ nombre: this.download, texto: bultos.get(this.href).text() }); };
    return n;
  };
  // «azar» hace de Math.random dentro de la página: con uno fijo, dos páginas juegan la misma partida.
  const mundo = vm.createContext(ventana);
  if (azar) { ventana.azarDePrueba = azar; vm.runInContext('Math.random = azarDePrueba;', mundo); }
  vm.runInContext(guion[1], mundo);
  return {
    ventana, documento, pantalla, marcador, descargas,
    tecla(key) { const ev = suceso('keydown', { key, target: documento.body }); documento.dispatchEvent(ev); return ev.defaultPrevented; },
    pulsa(que) { const n = typeof que === 'string' ? pantalla.querySelector(que) : que; if (!n) throw new Error(`dom de mentira: no hay «${que}» en pantalla`); n.click(); return n; },
  };
}
