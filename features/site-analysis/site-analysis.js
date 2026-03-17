// WHY: la logica di parsing del sito è separata dalla chiamata API
// così possiamo testare il parsing senza mockare fetch o avere una chiave API.
// Il parsing è la parte più fragile: l'LLM può restituire JSON malformato
// o avvolto in markdown, quindi serve robustezza testabile.

/**
 * Estrae il JSON dell'analisi del sito dalla risposta testuale dell'LLM.
 * @param {string} responseText - testo grezzo restituito dall'LLM
 * @returns {{ brand: string, sector: string, description: string, keywords: string[], products: string[] } | null}
 */
export function parseSiteAnalysis(responseText) {
  if (!responseText) return null;

  // WHY: l'LLM tende a wrappare il JSON in ```json ... ``` o ``` ... ```.
  // Estraiamo prima il blocco code se presente, altrimenti proviamo
  // a parsare il testo direttamente. Questo ordine copre il 99% dei casi.
  const codeBlockMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
  const jsonText = codeBlockMatch ? codeBlockMatch[1] : responseText;

  try {
    const parsed = JSON.parse(jsonText.trim());
    return {
      brand: String(parsed.brand || '').trim(),
      sector: String(parsed.sector || '').trim(),
      description: String(parsed.description || '').trim(),
      keywords: Array.isArray(parsed.keywords)
        ? parsed.keywords.map(String)
        : [],
      products: Array.isArray(parsed.products)
        ? parsed.products.map(String)
        : [],
    };
  } catch {
    return null;
  }
}

/**
 * Costruisce il body della richiesta per l'analisi sito via web_search.
 * @param {string} url
 * @returns {object} body per /api/anthropic
 */
export function buildSiteAnalysisRequest(url) {
  return {
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    tools: [{ type: 'web_search', name: 'web_search' }],
    messages: [
      {
        role: 'user',
        content: `Visita questo URL e analizza il sito: ${url}

Restituisci SOLO un oggetto JSON valido con questa struttura:
{
  "brand": "nome del brand",
  "sector": "settore di mercato (es: e-commerce, SaaS, moda, fintech)",
  "description": "descrizione breve del brand in 1-2 frasi",
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "products": ["prodotto1", "prodotto2", "prodotto3"]
}

Nessun testo aggiuntivo, solo il JSON.`,
      },
    ],
  };
}
