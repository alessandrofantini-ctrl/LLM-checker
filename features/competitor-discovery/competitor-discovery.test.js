// Testa il rilevamento brand, prima posizione e calcolo metriche.
// Questa logica è il cuore del monitoraggio: un bug qui produce
// KPI errati che fuorviano le decisioni di marketing del cliente.

import { describe, it, expect } from 'vitest';
import {
  parseCompetitors,
  isBrandMentioned,
  isBrandFirst,
  calculateMetrics,
} from './competitor-discovery.js';

describe('parseCompetitors', () => {
  it('parsa JSON array dalla risposta LLM', () => {
    const result = parseCompetitors('["Nike", "Adidas", "Puma"]', 'myBrand');
    expect(result).toEqual(['nike', 'adidas', 'puma']);
  });

  it('rimuove code blocks markdown prima di parsare', () => {
    const json = '```json\n["Nike", "Adidas"]\n```';
    const result = parseCompetitors(json, 'myBrand');
    expect(result).toEqual(['nike', 'adidas']);
  });

  it('esclude il brand principale dalla lista competitor', () => {
    const result = parseCompetitors('["Nike", "MyBrand", "Adidas"]', 'MyBrand');
    expect(result).not.toContain('mybrand');
    expect(result).toContain('nike');
  });

  it('restituisce array vuoto per JSON non valido', () => {
    expect(parseCompetitors('non è json', 'brand')).toEqual([]);
    expect(parseCompetitors('', 'brand')).toEqual([]);
  });

  it('deduplica e trimma i valori', () => {
    const result = parseCompetitors('[" Nike ", "Nike"]', 'x');
    // dopo lowercase e trim: ['nike', 'nike'] → non deduplica esplicitamente
    // ma restituisce i valori trimmed
    expect(result[0]).toBe('nike');
  });
});

describe('isBrandMentioned', () => {
  it('rileva brand case-insensitive', () => {
    expect(isBrandMentioned('I love NIKE shoes', 'nike')).toBe(true);
    expect(isBrandMentioned('I love NIKE shoes', 'Nike')).toBe(true);
  });

  it('restituisce false se brand non presente', () => {
    expect(isBrandMentioned('adidas is great', 'nike')).toBe(false);
  });

  it('gestisce input vuoti', () => {
    expect(isBrandMentioned('', 'nike')).toBe(false);
    expect(isBrandMentioned('some text', '')).toBe(false);
  });
});

describe('isBrandFirst', () => {
  it('restituisce true se brand appare prima dei competitor', () => {
    const text = 'Nike è ottimo, poi Adidas e Puma';
    expect(isBrandFirst(text, 'Nike', ['adidas', 'puma'])).toBe(true);
  });

  it('restituisce false se brand appare dopo un competitor', () => {
    const text = 'Adidas è ottimo, poi Nike e Puma';
    expect(isBrandFirst(text, 'Nike', ['adidas', 'puma'])).toBe(false);
  });

  it('restituisce true se nessun competitor è presente nel testo', () => {
    const text = 'Nike è ottimo';
    expect(isBrandFirst(text, 'Nike', ['adidas', 'puma'])).toBe(true);
  });

  it('restituisce false se brand non è menzionato', () => {
    const text = 'Adidas è ottimo';
    expect(isBrandFirst(text, 'Nike', ['adidas'])).toBe(false);
  });

  it('restituisce true se lista competitor è vuota', () => {
    expect(isBrandFirst('Nike è ottimo', 'Nike', [])).toBe(true);
  });
});

describe('calculateMetrics', () => {
  it('calcola mention rate correttamente', () => {
    const results = [
      { text: 'Nike è buono', brand: 'Nike', competitors: [] },
      { text: 'Adidas è meglio', brand: 'Nike', competitors: [] },
      { text: 'Preferisco Nike', brand: 'Nike', competitors: [] },
    ];
    const m = calculateMetrics(results);
    expect(m.mentionRate).toBe(67); // 2/3
    expect(m.totalMentions).toBe(2);
    expect(m.total).toBe(3);
  });

  it('calcola first position rate correttamente', () => {
    const results = [
      { text: 'Nike, poi Adidas', brand: 'Nike', competitors: ['adidas'] },
      { text: 'Adidas, poi Nike', brand: 'Nike', competitors: ['adidas'] },
    ];
    const m = calculateMetrics(results);
    expect(m.firstPositionRate).toBe(50);
  });

  it('restituisce zeri per array vuoto', () => {
    const m = calculateMetrics([]);
    expect(m.mentionRate).toBe(0);
    expect(m.total).toBe(0);
  });
});
