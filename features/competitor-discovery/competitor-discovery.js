// WHY: il competitor extraction è separato dalla risposta principale
// perché vogliamo poter cambiare il modello estrattore indipendentemente
// dal modello che genera la risposta. Oggi usiamo Claude per estrarre,
// domani potremmo usare un modello più economico senza toccare l'analisi.

/**
 * Estrae i nomi dei competitor menzionati in un testo LLM.
 * @param {string} text - testo della risposta LLM
 * @param {string} brand - brand principale da escludere dalla lista
 * @returns {string[]} array di nomi competitor (lowercase, deduplicati)
 */
export function parseCompetitors(jsonText, brand) {
  try {
    // WHY: l'LLM a volte wrappa il JSON in markdown code blocks.
    // Puliamo prima di parsare invece di usare un regex complesso
    // per ogni possibile variazione di formato.
    const cleaned = jsonText
      .replace(/```json\n?/gi, '')
      .replace(/```\n?/gi, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    const list = Array.isArray(parsed) ? parsed : [];

    return list
      .map((c) => String(c).trim())
      .filter((c) => c.length > 0)
      .filter((c) => c.toLowerCase() !== brand.toLowerCase())
      .map((c) => c.toLowerCase());
  } catch {
    return [];
  }
}

/**
 * Verifica se il brand è menzionato nel testo (case-insensitive).
 * @param {string} text
 * @param {string} brand
 * @returns {boolean}
 */
export function isBrandMentioned(text, brand) {
  if (!text || !brand) return false;
  return text.toLowerCase().includes(brand.toLowerCase());
}

/**
 * Verifica se il brand appare prima di tutti i competitor nel testo.
 * @param {string} text
 * @param {string} brand
 * @param {string[]} competitors
 * @returns {boolean}
 */
export function isBrandFirst(text, brand, competitors) {
  if (!isBrandMentioned(text, brand)) return false;
  if (!competitors || competitors.length === 0) return true;

  const lowerText = text.toLowerCase();
  const brandPos = lowerText.indexOf(brand.toLowerCase());

  // WHY: confrontiamo la posizione del brand con quella di ogni competitor.
  // Se il brand appare dopo anche un solo competitor, non è in prima posizione.
  return competitors.every((c) => {
    const pos = lowerText.indexOf(c.toLowerCase());
    return pos === -1 || brandPos < pos;
  });
}

/**
 * Calcola le metriche aggregate su un array di risultati analisi.
 * @param {Array<{text: string, brand: string, competitors: string[]}>} results
 * @returns {{ mentionRate: number, firstPositionRate: number, totalMentions: number, total: number }}
 */
export function calculateMetrics(results) {
  if (!results || results.length === 0) {
    return { mentionRate: 0, firstPositionRate: 0, totalMentions: 0, total: 0 };
  }

  const total = results.length;
  const mentions = results.filter((r) => isBrandMentioned(r.text, r.brand));
  const firstPositions = results.filter((r) =>
    isBrandFirst(r.text, r.brand, r.competitors)
  );

  return {
    mentionRate: Math.round((mentions.length / total) * 100),
    firstPositionRate: Math.round((firstPositions.length / total) * 100),
    totalMentions: mentions.length,
    total,
  };
}
