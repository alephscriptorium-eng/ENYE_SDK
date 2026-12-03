// simulador.mjs — una cola `window.Tecous` de mentira, para probar el puente sin clave ni widget.
//
// Hace lo que la documentación pública dice que hace la cola, y nada más: acepta comandos antes y
// después de «cargar», re-emite `ready` a quien se suscribe tarde, y registra una aceptación por cada
// `reportAcceptance`. No imita la interfaz visual ni habla con ningún servidor. Los identificadores
// son inventados. No es el widget: lo que aquí pase no dice nada de cómo se porta el de verdad.

export function crearColaSimulada({ documento = 'snap-1', plan = 'pro' } = {}) {
  const oyentes = {};
  const pendientes = [];
  let cargado = false; let iniciado = false; let actual = documento; let n = 0;
  const emite = (evento, datos) => (oyentes[evento] || []).forEach((f) => f(datos));
  const listo = () => ({ snapshotId: actual, plan });

  function procesa([orden, a, b]) {
    if (orden === 'init') { iniciado = Boolean(a && /^pk_/.test(a.apiKey || '')); if (iniciado) emite('ready', listo()); else emite('error', { retryable: false }); }
    else if (orden === 'on') { (oyentes[a] ||= []).push(b); if (a === 'ready' && iniciado) b(listo()); }
    else if (orden === 'reportAcceptance') { if (iniciado) emite('acceptance', { auditLogId: `audit-${++n}` }); else emite('error', { retryable: false }); }
  }
  return {
    // La cola: antes de cargar guarda; después procesa al momento.
    push(comando) { if (cargado) procesa(comando); else pendientes.push(comando); },
    getState: () => ({ initialized: iniciado }),
    // Lo que en la realidad hace el script al llegar: vaciar lo acumulado.
    cargar() { cargado = true; pendientes.splice(0).forEach(procesa); },
    // Para las pruebas: lo que haría una persona o el titular desde su panel.
    abrirPanel(panel, trigger = 'user') { emite('panel_opened', { panel, trigger }); },
    publicar(nuevo) { actual = nuevo; emite('document_changed', {}); emite('ready', listo()); },
  };
}
