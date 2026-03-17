# Tasks

## In corso
_(nessuno)_

## Completati

- [x] TASK-001 — Setup proxy serverless Vercel per Anthropic, OpenAI, Gemini
  Contesto: necessario per proteggere le chiavi API dal browser.
  Decisione: tre file separati in `/api/`, uno per provider. → vedi ADR-0001

- [x] TASK-002 — Normalizzazione formato risposta LLM
  Contesto: Anthropic, OpenAI e Gemini restituiscono formati JSON diversi.
  Decisione: i proxy OpenAI e Gemini normalizzano nel formato Anthropic. → vedi ADR-0002

- [x] TASK-003 — Frontend single HTML file a 4 step
  Contesto: zero build step richiesto per deploy immediato su Vercel. → vedi ADR-0003

- [x] TASK-004 — Vertical slice architecture con test Vitest
  Contesto: logica di parsing e calcolo KPI testabile indipendentemente dal frontend.
  Decisione: `features/` organizzate per dominio, non per tipo. → vedi ADR-0004, ADR-0005

- [x] TASK-005 — Export PDF con jsPDF
  Contesto: report scaricabile con metriche, grafico competitor e tabella risposte.
  Decisione: jsPDF da CDN, caricato lazy al click del bottone.

- [x] TASK-006 — Competitor discovery e calcolo KPI
  Contesto: ogni risposta LLM viene analizzata per estrarre competitor e
  determinare se il brand è menzionato/in prima posizione.
  Decisione: chiamata separata a /api/anthropic per estrazione competitor,
  così il modello estrattore è indipendente dal modello analizzatore.

## Backlog

- [ ] TASK-007 — Aggiungere rate limiting ai proxy serverless
  Contesto: senza rate limiting, le chiavi API possono essere abusate.
  Decisione: da valutare Vercel's rate limiting middleware prima del lancio pubblico.

- [ ] TASK-008 — Cache risposte LLM con Vercel KV
  Contesto: query identiche su brand diversi potrebbero riciclare risposte cached.
  Decisione: da implementare quando i volumi saranno noti.
