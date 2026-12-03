// cuarentaydos.mjs — 42 para un servidor: el guion y, si se le da, un modelo local por Ollama.
//
// No sabe en qué sitio corre. Quien lo monta puede darle su `presentacion` (la primera línea que
// lee el modelo).
// Con OLLAMA_MODEL definido, lo que el guion no responde tal cual pasa por un modelo local con los
// intercambios cercanos como contexto. Si el modelo no está, se cae al guion y se dice.

import { buscar, recorta, SIN_RESPUESTA } from './guion.mjs';

export { MAX_ENTRADA, ordenar } from './guion.mjs';

const PRESENTACION = 'Eres 42. Respondes en castellano, con frases cortas.';

async function preguntarAOllama({ url, modelo, pregunta, contexto, plazoMs, presentacion }) {
  const sistema = [
    presentacion,
    'Conocimiento aprobado (úsalo si viene al caso; no inventes más allá de él):',
    ...contexto.map((ex) => `- P: ${recorta(ex.question, 160)} | R: ${recorta(ex.answer, 400)}`),
    'Si la respuesta no está en ese conocimiento, dilo.',
  ].join('\n');
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), plazoMs);
  try {
    const r = await fetch(`${url.replace(/\/+$/, '')}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: control.signal,
      body: JSON.stringify({
        model: modelo,
        stream: false,
        options: { temperature: 0.6 },
        messages: [{ role: 'system', content: sistema }, { role: 'user', content: pregunta }],
      }),
    });
    if (!r.ok) throw new Error(`ollama_http_${r.status}`);
    const datos = await r.json();
    const texto = datos && datos.message && typeof datos.message.content === 'string' ? datos.message.content.trim() : '';
    if (!texto) throw new Error('ollama_sin_respuesta');
    return texto;
  } finally {
    clearTimeout(reloj);
  }
}

export function crear42({ intercambios, ollama = null, presentacion = PRESENTACION }) {
  const modelo = ollama && ollama.modelo ? ollama.modelo : null;
  return {
    estado() {
      return {
        installed: true, ready: true, loading: false, error: null,
        model: modelo ? `ollama:${modelo}` : 'guion',
        simulada: true,
        intercambios: intercambios.length,
      };
    },

    async preguntar(entrada) {
      const { pregunta, cercanos, mejor, directa } = buscar(entrada, intercambios);

      if (directa) {
        return { answer: mejor.answer, source: 'trained', similarity: mejor.parecido, matched: mejor.question };
      }
      if (modelo && cercanos.length) {
        try {
          const answer = await preguntarAOllama({
            url: ollama.url || 'http://127.0.0.1:11434', modelo, pregunta, contexto: cercanos,
            plazoMs: ollama.plazoMs || 120000, presentacion,
          });
          return { answer, source: 'model', similarity: mejor.parecido, matched: mejor.question, model: `ollama:${modelo}` };
        } catch (e) {
          // Sin modelo disponible se cae al guion, y se dice.
          return { answer: mejor.answer, source: 'closest', similarity: mejor.parecido, matched: mejor.question,
            warning: `ollama: ${String((e && e.message) || e)}` };
        }
      }
      if (mejor) {
        return { answer: mejor.answer, source: 'closest', similarity: mejor.parecido, matched: mejor.question };
      }
      return { answer: SIN_RESPUESTA, source: 'none', similarity: 0, matched: null };
    },
  };
}
