// Testa le utility del PDF export: nome file, troncamento, colori badge.
// Critico perché un nome file malformato causa errori di download su alcuni
// browser, e colori badge errati rendono il report illeggibile al cliente.

import { describe, it, expect } from 'vitest';
import {
  buildPdfFilename,
  truncateText,
  getStatusColor,
  getMentionStatus,
} from './pdf-export.js';

describe('buildPdfFilename', () => {
  it('genera nome file con data e brand', () => {
    const filename = buildPdfFilename('Nike');
    expect(filename).toMatch(/^LLM_Brand_Monitor_Nike_\d{4}-\d{2}-\d{2}\.pdf$/);
  });

  it('sostituisce caratteri speciali con underscore nella parte del brand', () => {
    const filename = buildPdfFilename('Coca-Cola & Co.');
    // Estraiamo solo la parte del brand (tra il terzo e quarto underscore)
    const brandPart = filename.replace('LLM_Brand_Monitor_', '').replace(/_\d{4}-\d{2}-\d{2}\.pdf$/, '');
    expect(brandPart).not.toContain(' ');
    expect(brandPart).not.toContain('&');
    expect(filename).toMatch(/^LLM_Brand_Monitor_/);
  });
});

describe('truncateText', () => {
  it('non tronca testo corto', () => {
    expect(truncateText('ciao', 100)).toBe('ciao');
  });

  it('tronca e aggiunge ellipsis', () => {
    const result = truncateText('abcdefghij', 7);
    expect(result).toBe('abcd...');
    expect(result).toHaveLength(7);
  });

  it('gestisce stringa vuota e null', () => {
    expect(truncateText('', 10)).toBe('');
    expect(truncateText(null, 10)).toBe('');
  });
});

describe('getStatusColor', () => {
  it('restituisce verde per first', () => {
    const color = getStatusColor('first');
    expect(color.r).toBe(29);
    expect(color.g).toBe(158);
  });

  it('restituisce viola per mentioned', () => {
    const color = getStatusColor('mentioned');
    expect(color.r).toBe(127);
  });

  it('restituisce corallo per not_mentioned', () => {
    const color = getStatusColor('not_mentioned');
    expect(color.r).toBe(216);
  });

  it('restituisce corallo per status sconosciuto', () => {
    const color = getStatusColor('unknown');
    expect(color.r).toBe(216);
  });
});

describe('getMentionStatus', () => {
  it('restituisce first se brand appare prima dei competitor', () => {
    const status = getMentionStatus('Nike è ottimo poi Adidas', 'Nike', ['adidas']);
    expect(status).toBe('first');
  });

  it('restituisce mentioned se brand è presente ma non primo', () => {
    const status = getMentionStatus('Adidas è ottimo poi Nike', 'Nike', ['adidas']);
    expect(status).toBe('mentioned');
  });

  it('restituisce not_mentioned se brand assente', () => {
    const status = getMentionStatus('Adidas è ottimo', 'Nike', ['adidas']);
    expect(status).toBe('not_mentioned');
  });

  it('gestisce testo e brand vuoti', () => {
    expect(getMentionStatus('', 'Nike', [])).toBe('not_mentioned');
    expect(getMentionStatus('testo', '', [])).toBe('not_mentioned');
  });
});
