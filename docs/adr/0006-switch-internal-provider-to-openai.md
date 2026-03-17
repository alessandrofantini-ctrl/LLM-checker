# ADR-0006 — Switch provider interno da Anthropic a OpenAI (temporaneo)

## Status
Accepted

## Contesto
Nella fase attuale di setup su Vercel, solo `OPENAI_API_KEY` è configurata.
`ANTHROPIC_API_KEY` e `GEMINI_API_KEY` non sono ancora presenti nelle variabili
d'ambiente. Tutte le chiamate interne dell'app (analisi sito, generazione query,
estrazione competitor) usavano `/api/anthropic`, causando errori 500 a runtime.

## Decisione
Tutto il traffico interno (operazioni di "infrastruttura" dell'app) passa da
`/api/openai` con GPT-4o:
- **Analisi sito**: `callLLM('chatgpt', ...)` invece di fetch diretta a `/api/anthropic`
  con tool `web_search`. GPT-4o usa la propria conoscenza per inferire brand e settore.
- **Generazione query**: `callLLM('chatgpt', ...)` invece di `callLLM('claude', ...)`
- **Estrazione competitor**: `callLLM('chatgpt', ...)` invece di `callLLM('claude', ...)`

I toggle Claude e Gemini nello step 2 vengono mostrati come "coming soon" e non
sono cliccabili, per evitare errori 500 e comunicare chiaramente lo stato all'utente.

## Alternative considerate
- **Disabilitare l'app finché tutte le key non sono configurate**: zero rischio di
  errori parziali, ma blocca completamente il testing. Scartato.
- **Fallback silenzioso**: tentare ogni provider e saltare quelli senza key.
  Più fragile: errori silenti difficili da debuggare. Scartato.
- **Mostrare errore esplicito se la key manca**: più onesto, ma l'UX è peggiore
  rispetto a disabilitare i toggle prima che l'utente provi a cliccarli.

## Conseguenze
- **Più facile**: l'app funziona con una sola API key; testing end-to-end immediato.
- **Più difficile**: analisi sito senza `web_search` reale — GPT-4o usa training data,
  non visita l'URL live. Per siti sconosciuti i campi potrebbero essere vuoti.
- **Debito tecnico**: questa è una decisione temporanea. Quando le key vengono
  aggiunte (vedi TASK-010, TASK-011), i toggle vanno riabilitati e le chiamate
  interne possono tornare a usare Claude (con web_search per l'analisi sito).

## Data
2026-03-17
