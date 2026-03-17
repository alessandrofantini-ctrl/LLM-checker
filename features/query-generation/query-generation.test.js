// Testa il parsing della lista query e la costruzione del prompt.
// Critico perché query malformate o mancanti portano l'utente a step 2
// con una lista vuota, bloccando l'analisi senza messaggi di errore chiari.

import { describe, it, expect } from 'vitest';
import { parseQueryList, buildQueryGenerationPrompt } from './query-generation.js';

describe('parseQueryList', () => {
  it('parsa array JSON dalla risposta LLM', () => {
    const text = '["Qual è il miglior CRM?", "Come gestire i clienti?", "Software vendite consigli"]';
    const result = parseQueryList(text);
    expect(result).toHaveLength(3);
    expect(result[0]).toBe('Qual è il miglior CRM?');
  });

  it('parsa JSON da code block markdown', () => {
    const text = '```json\n["query uno", "query due"]\n```';
    const result = parseQueryList(text);
    expect(result).toEqual(['query uno', 'query due']);
  });

  it('parsa lista numerata come fallback', () => {
    const text = '1. Come scegliere un software CRM\n2. Migliori strumenti per le vendite\n3. Come automatizzare il marketing';
    const result = parseQueryList(text);
    expect(result.length).toBeGreaterThanOrEqual(3);
    expect(result[0]).toBe('Come scegliere un software CRM');
  });

  it('parsa lista con bullets come fallback', () => {
    const text = '- Come scegliere un CRM\n- Migliori tool marketing\n- Automazione vendite';
    const result = parseQueryList(text);
    expect(result.length).toBeGreaterThanOrEqual(3);
  });

  it('filtra righe troppo corte (intestazioni ecc)', () => {
    const text = '1. Come scegliere il miglior software CRM per piccole imprese\n\nQuery:\n- ok';
    const result = parseQueryList(text);
    // "Query:" e "- ok" sono troppo corte (< 10 chars), vengono filtrate
    expect(result.every((q) => q.length >= 10)).toBe(true);
  });

  it('restituisce array vuoto per input vuoto', () => {
    expect(parseQueryList('')).toEqual([]);
    expect(parseQueryList(null)).toEqual([]);
  });
});

describe('buildQueryGenerationPrompt', () => {
  it('include brand, sector e description nel prompt', () => {
    const { system, user } = buildQueryGenerationPrompt('Acme', 'SaaS', 'Piattaforma cloud');
    expect(user).toContain('Acme');
    expect(user).toContain('SaaS');
    expect(user).toContain('Piattaforma cloud');
  });

  it('specifica 12 query nel prompt', () => {
    const { user } = buildQueryGenerationPrompt('X', 'Y', 'Z');
    expect(user).toContain('12');
  });

  it('specifica che le query devono essere in italiano', () => {
    const { user } = buildQueryGenerationPrompt('X', 'Y', 'Z');
    expect(user.toLowerCase()).toContain('italian');
  });

  it('restituisce sia system che user prompt', () => {
    const result = buildQueryGenerationPrompt('A', 'B', 'C');
    expect(result.system).toBeTruthy();
    expect(result.user).toBeTruthy();
  });
});
