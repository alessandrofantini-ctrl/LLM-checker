// WHY: normalizziamo la risposta OpenAI nel formato Anthropic
// { content: [{ type: "text", text: "..." }] } così il frontend
// usa un solo schema indipendentemente dal provider chiamato.
// Se in futuro cambiamo modello (es. gpt-4-turbo), basta modificare qui.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'OPENAI_API_KEY not configured' });
  }

  const { system, user } = req.body;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        max_tokens: 1500,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    // WHY: estraiamo il testo e lo rewrappiamo nel formato Anthropic
    // per garantire che il frontend riceva sempre la stessa struttura.
    const text = data.choices?.[0]?.message?.content || '';
    return res.status(200).json({
      content: [{ type: 'text', text }],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
