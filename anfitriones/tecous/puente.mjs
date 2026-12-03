// puente.mjs — lo que une un recorrido de ñ con una capa legal: aquí, el widget TCU de TECOUS, por su
// interfaz pública. Para ñ el tipo es «capa legal» (iconos, resumen y texto original sobre un texto
// legal, con registro de aceptación); TECOUS es la que hay hoy, el ejemplo. El kit no sabe cuál es.
//
// Todo lo que hay aquí sale de la documentación pública de TECOUS (https://tecous.es/developers,
// leída el 2026-12-03) y de nada más: no se ha mirado el código del widget. Está resumida en LEEME.md.
// Lo documentado es una cola de comandos, `window.Tecous`, con tres comandos:
//
//   ['init', { apiKey: 'pk_…' }]        lo pone el snippet de instalación, no nosotros
//   ['on', evento, fn]                  ready · acceptance · error · document_changed · panel_opened
//   ['reportAcceptance']                la web dice que su usuario ha aceptado; el widget lo registra
//
// El puente solo escucha, salvo `aceptar()`, que nunca se llama solo: el consentimiento es del titular
// de la web y lo da una persona con su propio botón. Un recorrido no es una aceptación.
//
// Sin widget en la página (no hay cola), el puente no hace nada y el recorrido sigue igual.

export const EVENTOS_TCU = ['ready', 'acceptance', 'error', 'document_changed', 'panel_opened'];
export const PANELES_TCU = ['terms', 'feedback', 'tutorial', 'accessibility'];

export function crearPuente({ cola, alCambiar = () => {} } = {}) {
  // Lo que sabemos del widget en cada momento. `documento` es el snapshotId del texto vigente:
  // un guion se escribe contra una versión, y si cambia hay que decirlo.
  const estado = { hay: Boolean(cola), listo: false, documento: null, plan: null, cambiado: false, panel: null, aceptaciones: [], error: null };
  const avisa = (suceso) => { alCambiar(suceso, estado); return suceso; };
  if (!cola) return { estado, aceptar: () => false };

  const oye = (evento, fn) => cola.push(['on', evento, fn]);
  oye('ready', (d = {}) => {
    estado.cambiado = estado.listo && estado.documento !== null && d.snapshotId !== estado.documento;
    estado.listo = true; estado.documento = d.snapshotId ?? null; estado.plan = d.plan ?? null;
    avisa({ tipo: 'listo', documento: estado.documento });
  });
  oye('document_changed', () => { estado.cambiado = true; avisa({ tipo: 'documento-cambiado' }); });
  oye('panel_opened', (d = {}) => {
    estado.panel = PANELES_TCU.includes(d.panel) ? d.panel : null;
    avisa({ tipo: 'panel', panel: estado.panel, porPersona: d.trigger === 'user' });
  });
  oye('acceptance', (d = {}) => { estado.aceptaciones.push(d.auditLogId ?? null); avisa({ tipo: 'aceptada', registro: d.auditLogId ?? null }); });
  oye('error', (e = {}) => { estado.error = { reintentable: e.retryable === true }; avisa({ tipo: 'error', reintentable: e.retryable === true }); });

  return {
    estado,
    // Solo desde un gesto expreso de la persona en la web del titular. Aquí no lo llama nadie.
    aceptar() { cola.push(['reportAcceptance']); return true; },
  };
}

// Qué recorrido ofrecer cuando alguien abre un panel del widget: el texto legal lleva al elenco,
// y el panel de accesibilidad, a las entradas de ñ (voz, gestos), que ya están en la barra.
export function sugerenciaPara(panel) {
  return ({ terms: 'recorrido', tutorial: 'recorrido', accessibility: 'entradas', feedback: null })[panel] ?? null;
}
