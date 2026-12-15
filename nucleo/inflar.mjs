// nucleo/inflar.mjs — Descomprime los datos de un pack que viajan comprimidos dentro de la página.
//
// Por qué: la página suelta es un solo fichero y tiene que pesar menos de 100 KB. Un pack grande («Licenciando el
// consenso») ya no cabía; sus datos (contenido.json e intercambios.json) van en DEFLATE crudo y en base64, y aquí se
// descomprimen al arrancar, de forma síncrona, para que «arrancar» siga dejando el juego listo en el acto.
// Solo va en las páginas de los packs que construir.mjs comprime (COMPRIMIDOS); las demás no lo llevan.
//
// Es un inflate mínimo (RFC 1951): bloques guardados, con códigos fijos y con códigos dinámicos. Lee de bit en bit,
// sin tablas rápidas: los datos de un pack son pocos KB y se descomprimen una vez.

// Los datos de la página, en claro o comprimidos: {"z":"<base64 de DEFLATE crudo>"} se descomprime; lo demás, tal cual.
export function inflarDatos(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(inflar(bytes)));
}

export function inflar(src) {
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const ORDEN = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  let pos = 0; let bit = 0;
  const out = [];
  const bits = (n) => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      if (pos >= src.length) throw new Error('inflar: los datos se acaban antes de tiempo');
      v |= ((src[pos] >> bit) & 1) << i;
      if (++bit === 8) { bit = 0; pos++; }
    }
    return v;
  };
  // Un código canónico: cuántos hay de cada longitud y los símbolos en orden.
  const arbol = (lens) => {
    const cuenta = new Array(16).fill(0);
    lens.forEach((l) => { cuenta[l]++; });
    cuenta[0] = 0;
    const desde = [0, 0];
    for (let l = 1; l < 15; l++) desde[l + 1] = desde[l] + cuenta[l];
    const sim = [];
    lens.forEach((l, s) => { if (l) sim[desde[l]++] = s; });
    return { cuenta, sim };
  };
  const leer = (t) => {
    let codigo = 0; let primero = 0; let indice = 0;
    for (let l = 1; l < 16; l++) {
      codigo |= bits(1);
      const c = t.cuenta[l];
      if (codigo - c < primero) return t.sim[indice + codigo - primero];
      indice += c; primero = (primero + c) << 1; codigo <<= 1;
    }
    throw new Error('inflar: un código que no existe');
  };
  let fijoL = null; let fijoD = null;
  let final = 0;
  while (!final) {
    final = bits(1);
    const tipo = bits(2);
    if (tipo === 0) {
      if (bit) { bit = 0; pos++; }
      const n = src[pos] | (src[pos + 1] << 8);
      pos += 4;
      for (let i = 0; i < n; i++) out.push(src[pos++]);
      continue;
    }
    let tl; let td;
    if (tipo === 1) {
      if (!fijoL) {
        const l = [];
        for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
        fijoL = arbol(l); fijoD = arbol(new Array(30).fill(5));
      }
      tl = fijoL; td = fijoD;
    } else if (tipo === 2) {
      const hl = bits(5) + 257; const hd = bits(5) + 1; const hc = bits(4) + 4;
      const cl = new Array(19).fill(0);
      for (let i = 0; i < hc; i++) cl[ORDEN[i]] = bits(3);
      const tc = arbol(cl);
      const lens = [];
      while (lens.length < hl + hd) {
        const s = leer(tc);
        if (s < 16) lens.push(s);
        else if (s === 16) { const p = lens[lens.length - 1]; for (let r = 3 + bits(2); r > 0; r--) lens.push(p); }
        else if (s === 17) { for (let r = 3 + bits(3); r > 0; r--) lens.push(0); }
        else { for (let r = 11 + bits(7); r > 0; r--) lens.push(0); }
      }
      tl = arbol(lens.slice(0, hl)); td = arbol(lens.slice(hl));
    } else throw new Error('inflar: un bloque de tipo desconocido');
    for (;;) {
      const s = leer(tl);
      if (s < 256) out.push(s);
      else if (s === 256) break;
      else {
        const k = s - 257; const n = LB[k] + bits(LE[k]);
        const d = leer(td); const dist = DB[d] + bits(DE[d]);
        for (let i = 0; i < n; i++) out.push(out[out.length - dist]);
      }
    }
  }
  return new Uint8Array(out);
}
