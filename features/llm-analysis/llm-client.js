// WHY: centralizziamo tutta la logica di routing verso i provider LLM
// in un unico helper. Questo evita che ogni parte del frontend debba
// sapere come costruire il body per ogni provider differente.
// Aggiungere un nuovo LLM significa solo aggiungere un caso qui.

/**
 * Chiama il proxy LLM appropriato e restituisce il testo della risposta.
 * @param {'claude'|'chatgpt'|'gemini'} llm
 * @param {string} system - system prompt
 * @param {string} user - user message
 * @returns {Promise<string>}
 */
export async function callLLM(llm, system, user) {
  const endpoint =
    llm === 'claude'
      ? '/api/anthropic'
      : llm === 'chatgpt'
      ? '/api/openai'
      : '/api/gemini';

  // WHY: Claude richiede il formato nativo Anthropic (model + messages array)
  // mentre OpenAI e Gemini accettano { system, user } semplificato
  // perché i loro proxy fanno la traduzione. Non possiamo mandare lo stesso
  // body a tutti i proxy perché Anthropic ignorerebbe system/user flat.
  const body =
    llm === 'claude'
      ? {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          system,
          messages: [{ role: 'user', content: user }],
        }
      : { system, user };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status} from ${endpoint}`);
  }

  const data = await res.json();
  return data.content?.[0]?.text || '';
}
