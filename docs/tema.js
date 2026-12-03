// tema.js — el selector de claro y oscuro del portal. Lo único con guion en estas páginas.
// Sin él, manda el sistema. Con él, el botón alterna y la elección se recuerda en este navegador.
(function () {
  'use strict';
  var CLAVE = 'enye:tema';
  var raiz = document.documentElement;
  var guardado = null;
  try { guardado = localStorage.getItem(CLAVE); } catch (_) { /* sin almacén: se usa el del sistema */ }
  var delSistema = function () { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'; };
  var actual = guardado === 'claro' || guardado === 'oscuro' ? guardado : delSistema();
  var pon = function (tema) {
    actual = tema; raiz.setAttribute('data-tema', tema);
    var b = document.getElementById('tema');
    if (b) { b.textContent = tema === 'oscuro' ? '◐ claro' : '◑ oscuro'; b.setAttribute('aria-pressed', String(tema === 'oscuro')); }
  };
  pon(actual);
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('tema');
    if (!b) return;
    b.hidden = false; pon(actual);
    b.addEventListener('click', function () {
      pon(actual === 'oscuro' ? 'claro' : 'oscuro');
      try { localStorage.setItem(CLAVE, actual); } catch (_) { /* no se recuerda, pero funciona */ }
    });
  });
})();
