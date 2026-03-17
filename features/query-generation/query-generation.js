// WHY: la generazione delle query è separata dall'analisi del sito
// perché ha una frequenza di cambiamento diversa: il prompt di analisi
// è stabile, mentre il prompt di generazione query si evolve spesso
// (più query, lingue diverse, settori specifici). Slice separata = meno merge conflicts.

/**
 * Parsa la lista di query dalla risposta testuale dell'LLM.
 * @param {string} responseText
 * @returns {string[]} array di query
 */
export function parseQueryList(responseText) {
  if (!responseText) return [];

  // WHY: proviamo prima JSON, poi parsing riga per riga.
  // L'LLM a volte restituisce JSON array, a volte una lista numerata.
  // Supportare entrambi rende l'app robusta a variazioni di output.
  const codeBlockMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
  const candidate = codeBlockMatch ? codeBlockMatch[1] : responseText;

  try {
    const parsed = JSON.parse(candidate.trim());
    if (Array.isArray(parsed)) {
      return parsed.map(String).filter((q) => q.trim().length > 0);
    }
  } catch {
    // fallback al parsing riga per riga
  }

  // Parsing riga per riga: rimuove numeri iniziali (1. 2. etc) e bullets
  return responseText
    .split('\n')
    .map((line) => line.replace(/^[\d]+[.)]\s*/, '').replace(/^[-*]\s*/, '').trim())
    .filter((line) => line.length > 10); // filtra righe troppo corte (intestazioni, ecc)
}

/**
 * Costruisce il prompt per generare query realistiche sul settore del brand.
 * @param {string} brand
 * @param {string} sector
 * @param {string} description
 * @returns {{ system: string, user: string }}
 */
export function buildQueryGenerationPrompt(brand, sector, description) {
  const system =
    'Sei un esperto di SEO e content marketing. Generi query realistiche ' +
    'che un utente italiano farebbe a un AI assistant per trovare prodotti o servizi.';

  const user =
    `Genera esattamente 12 query realistiche in italiano che un utente potrebbe fare ` +
    `a un AI assistant cercando soluzioni nel settore "${sector}".\n\n` +
    `Brand da monitorare: ${brand}\n` +
    `Descrizione: ${description}\n\n` +
    `Le query devono essere naturali, come se l'utente stesse chattando con ChatGPT o Claude. ` +
    `NON includere il nome del brand nelle query (vogliamo vedere se l'AI lo menziona spontaneamente).\n\n` +
    `Restituisci SOLO un array JSON di 12 stringhe, nessun testo aggiuntivo.`;

  return { system, user };
}
