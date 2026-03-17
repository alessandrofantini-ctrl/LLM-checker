// Testa il routing verso i proxy LLM e la normalizzazione della risposta.
// Questa logica è critica perché un errore di routing manda le chiamate
// al provider sbagliato, producendo risultati silenziosamente errati.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { callLLM } from './llm-client.js';

const mockFetch = vi.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

function makeResponse(text) {
  return {
    ok: true,
    json: async () => ({ content: [{ type: 'text', text }] }),
  };
}

describe('callLLM routing', () => {
  it('chiama /api/anthropic per claude con formato nativo', async () => {
    mockFetch.mockResolvedValue(makeResponse('risposta claude'));
    const result = await callLLM('claude', 'system', 'user');

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/anthropic',
      expect.objectContaining({ method: 'POST' })
    );

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.model).toBe('claude-sonnet-4-20250514');
    expect(body.messages).toBeDefined();
    expect(result).toBe('risposta claude');
  });

  it('chiama /api/openai per chatgpt con formato semplificato', async () => {
    mockFetch.mockResolvedValue(makeResponse('risposta openai'));
    const result = await callLLM('chatgpt', 'sys', 'usr');

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/openai',
      expect.objectContaining({ method: 'POST' })
    );

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.system).toBe('sys');
    expect(body.user).toBe('usr');
    expect(body.model).toBeUndefined();
    expect(result).toBe('risposta openai');
  });

  it('chiama /api/gemini per gemini con formato semplificato', async () => {
    mockFetch.mockResolvedValue(makeResponse('risposta gemini'));
    const result = await callLLM('gemini', 'sys', 'usr');

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/gemini',
      expect.objectContaining({ method: 'POST' })
    );
    expect(result).toBe('risposta gemini');
  });

  it('restituisce stringa vuota se content è assente', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    const result = await callLLM('claude', 's', 'u');
    expect(result).toBe('');
  });

  it('lancia errore se la risposta non è ok', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'server error' }),
    });
    await expect(callLLM('claude', 's', 'u')).rejects.toThrow('server error');
  });
});
