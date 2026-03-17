# ADR-0002 — Formato di risposta LLM normalizzato

## Status
Accepted

## Contesto
I tre provider LLM usano formati di risposta completamente diversi:
- **Anthropic**: `{ content: [{ type: "text", text: "..." }] }`
- **OpenAI**: `{ choices: [{ message: { content: "..." } }] }`
- **Gemini**: `{ candidates: [{ content: { parts: [{ text: "..." }] } }] }`

Il frontend deve processare le risposte di tutti e tre i provider.
Gestire tre formati diversi nel frontend porta a codice duplicato e fragile.

## Decisione
I proxy OpenAI e Gemini normalizzano la risposta nel formato Anthropic
`{ content: [{ type: "text", text: "..." }] }` prima di restituirla al frontend.
Il frontend usa sempre `data.content?.[0]?.text` indipendentemente dal provider.
Il proxy Anthropic restituisce la risposta as-is perché è già nel formato target.

## Alternative considerate
- **Normalizzazione nel frontend**: ogni chiamata LLM nel frontend gestisce il
  proprio formato. Più flessibile per output complessi (tool use, streaming),
  ma duplica la logica di parsing in ogni punto che chiama un LLM.
- **Schema intermedio custom**: definire un formato neutro (non Anthropic).
  Più "corretto" architetturalmente, ma richiede una conversione in più
  per Anthropic (il provider più usato nell'app).

## Conseguenze
- **Più facile**: aggiungere un nuovo provider significa solo aggiungere un proxy
  che normalizza — il frontend non cambia.
- **Più difficile**: risposte con struttura complessa (tool use, immagini) di
  OpenAI/Gemini richiedono mapping più elaborato nel proxy.
- **Debito tecnico**: il formato Anthropic è il "lingua franca" — se Anthropic
  cambia il suo formato, tutti i proxy devono aggiornarsi.

## Data
2026-03-17
