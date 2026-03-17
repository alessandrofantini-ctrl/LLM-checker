// WHY: questo proxy serverless mantiene la chiave API lato server,
// impedendo l'esposizione nel browser. Tutte le chiamate Anthropic
// passano da qui, rendendo la rotazione delle chiavi trasparente al frontend.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    // WHY: passiamo la risposta Anthropic as-is perché è già nel formato
    // normalizzato { content: [{ type: "text", text: "..." }] } che
    // gli altri proxy imitano. Il frontend non distingue tra provider.
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
