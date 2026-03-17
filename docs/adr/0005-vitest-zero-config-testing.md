# ADR-0005 — Vitest come framework di test (zero config)

## Status
Accepted

## Contesto
Il progetto ha logica di parsing critica (JSON da LLM) e calcoli metrici
che devono essere testati automaticamente. Serve un framework di test
compatibile con il runtime Node.js di Vercel e con zero configurazione.

## Decisione
Usiamo Vitest con configurazione zero (nessun `vitest.config.js`).
Vitest rileva automaticamente i file `*.test.js` ed è compatibile con
ES modules nativo. Nessuna configurazione Babel/Jest/ts-jest necessaria.

## Alternative considerate
- **Jest**: il più diffuso, ma richiede configurazione per ES modules
  (`transform`, `moduleNameMapper`) che aggiunge complessità.
- **Node:test (built-in)**: zero dipendenze, ma API più verbose e
  nessun watch mode out-of-the-box.
- **Mocha + Chai**: flessibile, ma richiede più setup e dipendenze separate.

## Conseguenze
- **Più facile**: `npm test` funziona immediatamente senza configurazione;
  stessa syntax di Jest (describe/it/expect) per sviluppatori familiari.
- **Più difficile**: Vitest è più recente di Jest, comunità più piccola
  per troubleshooting di edge case.
- **Debito tecnico**: nessuno — Vitest è mantenuto attivamente da Vite core team.

## Data
2026-03-17
