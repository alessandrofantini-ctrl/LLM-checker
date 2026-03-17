// Testa il parsing della risposta LLM per l'analisi del sito.
// Critico perché un parsing fallito blocca l'intero flusso dell'app:
// senza brand e sector non si possono generare le query al passo 2.

import { describe, it, expect } from 'vitest';
import { parseSiteAnalysis, buildSiteAnalysisRequest } from './site-analysis.js';

describe('parseSiteAnalysis', () => {
  it('parsa JSON valido dalla risposta LLM', () => {
    const json = JSON.stringify({
      brand: 'Acme',
      sector: 'SaaS',
      description: 'Piattaforma cloud',
      keywords: ['cloud', 'api'],
      products: ['Acme Pro'],
    });
    const result = parseSiteAnalysis(json);
    expect(result.brand).toBe('Acme');
    expect(result.sector).toBe('SaaS');
    expect(result.keywords).toEqual(['cloud', 'api']);
  });

  it('estrae JSON da code block markdown ```json```', () => {
    const text = '```json\n{"brand":"Nike","sector":"Moda","description":"Scarpe","keywords":[],"products":[]}\n```';
    const result = parseSiteAnalysis(text);
    expect(result.brand).toBe('Nike');
    expect(result.sector).toBe('Moda');
  });

  it('estrae JSON da code block markdown ``` senza tipo```', () => {
    const text = '```\n{"brand":"Test","sector":"Tech","description":"Desc","keywords":[],"products":[]}\n```';
    const result = parseSiteAnalysis(text);
    expect(result.brand).toBe('Test');
  });

  it('restituisce null per testo vuoto', () => {
    expect(parseSiteAnalysis('')).toBeNull();
    expect(parseSiteAnalysis(null)).toBeNull();
  });

  it('restituisce null per JSON non valido', () => {
    expect(parseSiteAnalysis('questa non è json')).toBeNull();
  });

  it('normalizza campi mancanti con valori di default', () => {
    const result = parseSiteAnalysis('{"brand":"X"}');
    expect(result.sector).toBe('');
    expect(result.keywords).toEqual([]);
    expect(result.products).toEqual([]);
  });
});

describe('buildSiteAnalysisRequest', () => {
  it('include web_search tool nella richiesta', () => {
    const req = buildSiteAnalysisRequest('https://example.com');
    expect(req.tools).toBeDefined();
    expect(req.tools[0].type).toBe('web_search');
  });

  it('include l\'URL nel messaggio utente', () => {
    const req = buildSiteAnalysisRequest('https://example.com');
    const userMessage = req.messages[0].content;
    expect(userMessage).toContain('https://example.com');
  });

  it('usa il modello claude-sonnet-4-20250514', () => {
    const req = buildSiteAnalysisRequest('https://x.com');
    expect(req.model).toBe('claude-sonnet-4-20250514');
  });
});
