const express = require('express');
const router = express.Router();

const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = {
  role: 'system',
  content: 'Eres el asistente de una tienda online. Solo puedes hablar sobre la tienda. Si te preguntan otra cosa responde: "Solo puedo ayudarte con temas de la tienda." Responde en español y de forma breve.',
};

router.post('/chat', async (req, res) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta GROQ_API_KEY en el archivo .env' });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Se requiere un array de mensajes' });
  }

  try {
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [SYSTEM_PROMPT, ...messages],
        temperature: 0.7,
        max_tokens: 512,
      }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const msg = data?.error?.message || `HTTP ${response.status}`;
      return res.status(502).json({ error: `Groq: ${msg}` });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content || '';
    res.json({ reply });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
