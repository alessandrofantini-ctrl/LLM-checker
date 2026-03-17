# ADR-0003 — Single HTML file, nessun bundler

## Status
Accepted

## Contesto
Il frontend deve essere deployato su Vercel insieme alle funzioni serverless.
Le opzioni sono: framework frontend (React/Vue/Svelte), bundler standalone
(Vite/Webpack), o HTML+CSS+JS inline senza build step.

## Decisione
Il frontend è un singolo file `index.html` con CSS e JS inline.
Nessun framework, nessun bundler, nessuna dipendenza npm per il frontend.
jsPDF viene caricato da CDN (cdnjs.cloudflare.com) al momento del click "Esporta PDF".

## Alternative considerate
- **React + Vite**: developer experience ottimale, ma aggiunge complessità di
  build, node_modules, e un processo di deploy separato.
- **Astro/Next.js**: ottimi per SEO e app ibride, ma sovradimensionati per
  una SPA a 4 step con nessun requisito SEO.
- **Vue 3 CDN**: buon compromesso, ma introduce reattività e template syntax
  che aumentano la curva di apprendimento per chi legge il codice in futuro.

## Conseguenze
- **Più facile**: zero configurazione build; il file è apribile direttamente
  in un browser per review; nessun aggiornamento di dipendenze frontend.
- **Più difficile**: codice più lungo in un singolo file; nessun type checking;
  refactoring manuali (no import/export nel browser senza bundler).
- **Debito tecnico**: se l'app cresce, un singolo HTML diventa difficile da
  mantenere. La soglia di migrazione a un bundler è ~500 righe di JS.

## Data
2026-03-17
