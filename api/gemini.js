// WHY: Gemini usa un formato completamente diverso (contents/parts vs messages)
// e può restituire finishReason: SAFETY al posto di un errore HTTP.
// Normalizziamo qui invece di gestire questi casi nel frontend,
// dove diventerebbe logica duplicata per ogni componente che chiama Gemini.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  const { system, user } = req.body;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: system }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: user }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 1500,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    // WHY: Gemini può bloccare una risposta per safety filters restituendo
    // finishReason: SAFETY senza testo. Trattiamo questo come risposta vuota
    // (non come errore) perché è una limitazione del modello, non un bug del
    // nostro codice. Il frontend vedrà "Non menzionato" invece di un crash.
    const candidate = data.candidates?.[0];
    if (!candidate || candidate.finishReason === 'SAFETY') {
      return res.status(200).json({
        content: [{ type: 'text', text: '' }],
      });
    }

    const text = candidate.content?.parts?.[0]?.text || '';
    return res.status(200).json({
      content: [{ type: 'text', text }],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
