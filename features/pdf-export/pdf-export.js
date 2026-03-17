// WHY: il PDF export è una slice completamente separata perché dipende
// da jsPDF (libreria esterna) e ha una logica di rendering complessa.
// Isolandola, possiamo aggiornare jsPDF o cambiare libreria senza
// toccare nessun'altra parte dell'app. È anche la slice più facile da
// disabilitare su piattaforme che non supportano canvas/PDF.

/**
 * Genera il nome del file PDF.
 * @param {string} brand
 * @returns {string}
 */
export function buildPdfFilename(brand) {
  const date = new Date().toISOString().split('T')[0];
  const safeBrand = brand.replace(/[^a-zA-Z0-9]/g, '_');
  return `LLM_Brand_Monitor_${safeBrand}_${date}.pdf`;
}

/**
 * Tronca un testo a maxChars caratteri aggiungendo "..." se necessario.
 * @param {string} text
 * @param {number} maxChars
 * @returns {string}
 */
export function truncateText(text, maxChars) {
  if (!text) return '';
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars - 3) + '...';
}

/**
 * Determina il colore del badge di stato per il PDF.
 * @param {'mentioned'|'first'|'not_mentioned'} status
 * @returns {{ r: number, g: number, b: number }}
 */
export function getStatusColor(status) {
  switch (status) {
    case 'first':
      return { r: 29, g: 158, b: 117 };    // verde #1D9E75
    case 'mentioned':
      return { r: 127, g: 119, b: 221 };   // viola #7F77DD
    case 'not_mentioned':
    default:
      return { r: 216, g: 90, b: 48 };     // corallo #D85A30
  }
}

/**
 * Determina lo status di menzione brand in un risultato.
 * @param {string} text - risposta LLM
 * @param {string} brand
 * @param {string[]} competitors
 * @returns {'first'|'mentioned'|'not_mentioned'}
 */
export function getMentionStatus(text, brand, competitors) {
  if (!text || !brand) return 'not_mentioned';
  const lower = text.toLowerCase();
  const brandLower = brand.toLowerCase();

  if (!lower.includes(brandLower)) return 'not_mentioned';

  const brandPos = lower.indexOf(brandLower);
  const isFirst = !competitors || competitors.every((c) => {
    const pos = lower.indexOf(c.toLowerCase());
    return pos === -1 || brandPos < pos;
  });

  return isFirst ? 'first' : 'mentioned';
}
