// teclado.mjs — teclas 1 a 4 para elegir; Enter para seguir.
//
// El ratón no necesita fichero: cada botón de la pantalla ya emite su intención al pulsarlo.
// Esta entrada está siempre encendida, haya o no cámara o voz.

export function conectarTeclado(intenciones, { documento = document } = {}) {
  documento.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const donde = ev.target && ev.target.tagName;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(donde || '')) return; // se está escribiendo
    const pos = '1234'.indexOf(ev.key);
    if (pos >= 0) {
      if (intenciones.elegir(pos + 1)) ev.preventDefault();
      return;
    }
    // Enter sobre un botón o un enlace ya hace lo suyo; en cualquier otro sitio, sigue.
    if (ev.key === 'Enter' && !/^(BUTTON|A|SUMMARY)$/.test(donde || '')) {
      if (intenciones.seguir()) ev.preventDefault();
    }
  });
}
