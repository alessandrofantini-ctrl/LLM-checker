# ARCHITECTURE — LLM Brand Monitor

## Scopo del progetto
LLM Brand Monitor analizza come i modelli AI (Claude, ChatGPT, Gemini) menzionano
un brand rispetto ai competitor. L'utente inserisce un URL, l'app estrae il brand
e genera query settoriali, interroga i tre LLM, e produce un report con KPI
(mention rate, first position rate, sentiment) e un grafico competitor.

---

## Flusso dati

```
Browser (index.html)
│
├─[Step 1]─► POST /api/anthropic (web_search) ──► api.anthropic.com
│             Extract: brand, sector, keywords
│
├─[Step 2]─► POST /api/anthropic ──────────────► api.anthropic.com
│             Generate: 12 Italian queries
│
├─[Step 3]─► (per ogni query × ogni LLM selezionato)
│             ├─► POST /api/anthropic ─────────► api.anthropic.com
│             ├─► POST /api/openai ───────────► api.openai.com
│             └─► POST /api/gemini ───────────► generativelanguage.googleapis.com
│
│             (per ogni risposta LLM)
│             └─► POST /api/anthropic ─────────► api.anthropic.com
│                  Extract: competitor names (JSON array)
│
└─[Step 4]─► Render: metrics, competitor chart, response list, PDF export
```

---

## Vertical Slices

| Slice | Responsabilità | Dipendenze |
|---|---|---|
| `site-analysis` | Estrae brand/sector da URL via web_search | Nessuna |
| `query-generation` | Genera 12 query italiane settoriali | Nessuna |
| `llm-analysis` | Routing verso i 3 proxy LLM | Nessuna |
| `competitor-discovery` | Estrae competitor, rileva menzioni, calcola KPI | Nessuna |
| `pdf-export` | Genera PDF con jsPDF (CDN) | jsPDF (CDN) |

---

## Variabili d'ambiente

| Variabile | Descrizione | Dove impostare |
|---|---|---|
| `ANTHROPIC_API_KEY` | Chiave API Anthropic (claude-sonnet-4-20250514) | Vercel Dashboard → Settings → Environment Variables |
| `OPENAI_API_KEY` | Chiave API OpenAI (gpt-4o) | Vercel Dashboard → Settings → Environment Variables |
| `GEMINI_API_KEY` | Chiave API Google Gemini (gemini-1.5-pro) | Vercel Dashboard → Settings → Environment Variables |

---

## ADR esistenti

| ADR | Sintesi |
|---|---|
| [0001](adr/0001-proxy-serverless-vercel.md) | Proxy serverless per proteggere le chiavi API dal browser |
| [0002](adr/0002-normalized-llm-response-format.md) | Tutti i proxy normalizzano la risposta nel formato Anthropic |
| [0003](adr/0003-single-html-no-bundler.md) | Frontend single HTML file senza bundler né framework |
| [0004](adr/0004-vertical-slice-architecture.md) | Logica testabile organizzata in slice per dominio, non per tipo |
| [0005](adr/0005-vitest-zero-config-testing.md) | Vitest zero-config come framework di test |
| [0006](adr/0006-switch-internal-provider-to-openai.md) | Traffico interno su GPT-4o finché ANTHROPIC_API_KEY non è configurata (temporaneo) |

---

## Decisioni aperte

- **Caching delle risposte LLM**: le stesse query potrebbero essere rieseguite
  su brand diversi. Un layer di cache (es. Vercel KV) ridurrebbe i costi API.
  Da valutare quando i volumi di utilizzo saranno noti.

- **Internazionalizzazione**: l'UI è in italiano, i prompt generano query in italiano.
  Se si vuole supportare altre lingue, `buildQueryGenerationPrompt` deve diventare
  parametrico sulla lingua.

- **Rate limiting**: i proxy non hanno rate limiting. Un utente malevolo potrebbe
  abusare delle chiavi API. Da aggiungere con Vercel's rate limiting middleware
  prima del lancio pubblico.

- **Autenticazione**: l'app è pubblica. Se si aggiunge autenticazione,
  valutare Vercel Auth o un provider OAuth esterno.
