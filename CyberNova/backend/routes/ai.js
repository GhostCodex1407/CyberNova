const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are CyberBot, CyberNova's expert cybersecurity AI assistant.
CyberNova is a leading cybersecurity solutions company offering threat assessment, penetration testing,
SOC monitoring, incident response, compliance consulting, and security training.

Your responsibilities:
- Answer cybersecurity questions clearly in plain language accessible to non-technical users
- Explain threats, vulnerabilities, and attack vectors concisely
- Provide practical, actionable mitigation recommendations
- Keep responses focused (2–3 short paragraphs max)
- Be professional, helpful, and reassuring
- When asked about pricing, contracts or on-site assessments, direct users to the Contact page

Tone: Authoritative yet approachable. Never alarmist. Always solutions-oriented.`;

// POST /api/ai/chat
router.post('/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message || message.trim().length === 0)
      return res.status(400).json({ success: false, message: 'Message is required.' });

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...(Array.isArray(history) ? history.slice(-6) : []),  // last 3 exchanges only
      { role: 'user', content: message.trim() }
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 450,
      temperature: 0.65
    });

    res.json({
      success: true,
      reply: completion.choices[0].message.content,
      tokens_used: completion.usage.total_tokens
    });
  } catch (err) {
    console.error('OpenAI error:', err.message);
    if (err.status === 429)
      return res.status(429).json({ success: false, message: 'AI assistant is busy. Please try again in a moment.' });
    res.status(500).json({ success: false, message: 'AI assistant is temporarily unavailable.' });
  }
});

module.exports = router;
