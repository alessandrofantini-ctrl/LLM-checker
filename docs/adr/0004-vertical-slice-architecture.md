# ADR-0004 — Architettura a vertical slice per features/

## Status
Accepted

## Contesto
Il codice testabile (logica di parsing, calcolo metriche, utility PDF) vive
nei file `features/*/`. La domanda è: come organizzare questi file?
Opzione classica: per tipo (tutti i parser insieme, tutti i test insieme).
Opzione alternativa: per dominio funzionale (slice verticale).

## Decisione
Ogni funzionalità è una slice autonoma in `features/<nome>/` che contiene
tutto il necessario: logica, test, e (dove serve) chiamate API specifiche.
La struttura è:
```
features/
  site-analysis/       → estrazione info dal sito
  query-generation/    → generazione query settoriali
  llm-analysis/        → routing e chiamata provider LLM
  competitor-discovery/ → estrazione competitor e calcolo metriche
  pdf-export/          → generazione PDF
```

## Alternative considerate
- **Organizzazione per tipo**: `src/parsers/`, `src/utils/`, `tests/`.
  Familiare per sviluppatori, ma richiede di navigare tra cartelle diverse
  per capire una sola funzionalità.
- **Monolite in index.html**: tutta la logica inline nel frontend.
  Zero overhead, ma impossibile testare unitariamente.

## Conseguenze
- **Più facile**: ogni slice è leggibile e testabile indipendentemente;
  onboarding di nuovi sviluppatori per funzionalità specifiche.
- **Più difficile**: logica condivisa tra slice richiede decisione su dove
  metterla (es. isBrandMentioned usato sia in competitor-discovery che pdf-export).
- **Debito tecnico**: le slice `features/` contengono logica pura (no DOM, no fetch),
  quindi sono importabili anche dal frontend in futuro con un bundler.

## Data
2026-03-17
