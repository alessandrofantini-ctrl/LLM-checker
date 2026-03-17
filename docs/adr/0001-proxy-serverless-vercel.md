# ADR-0001 — Proxy serverless Vercel per le API LLM

## Status
Accepted

## Contesto
L'app deve chiamare tre provider LLM (Anthropic, OpenAI, Gemini) dal browser.
Chiamare le API direttamente dal frontend esporrebbe le chiavi API nel sorgente
JavaScript, visibili a chiunque apra i DevTools del browser.

## Decisione
Ogni provider ha un file in `/api/` che funge da proxy serverless Vercel.
Il browser chiama `/api/anthropic`, `/api/openai`, `/api/gemini` — mai i provider
direttamente. Le chiavi API sono lette da `process.env.*` nelle funzioni serverless
e mai incluse nel bundle frontend.

## Alternative considerate
- **Chiamate dirette dal browser**: più semplice, ma chiavi API esposte. Inaccettabile.
- **Backend Express dedicato**: più controllo, ma richiede un server persistente e
  infrastruttura aggiuntiva. Con Vercel serverless otteniamo la stessa sicurezza
  senza gestire server.
- **BFF (Backend for Frontend) unificato**: un solo endpoint che smista le chiamate.
  Più complesso da debuggare, e non offre vantaggi reali rispetto ai proxy separati.

## Conseguenze
- **Più facile**: rotazione delle chiavi API senza toccare il frontend; logging
  centralizzato per provider; rate limiting implementabile per-proxy.
- **Più difficile**: local dev richiede `vercel dev` (non un semplice `open index.html`).
- **Debito tecnico**: nessuno significativo — è il pattern standard per app JAMstack.

## Data
2026-03-17
