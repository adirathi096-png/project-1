import http from 'node:http';

const PORT = Number(process.env.AI_PROXY_PORT || 8787);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

const SYSTEM_INSTRUCTION = `You are DukaanOS AI, a concise, accurate business assistant for an Indian kirana & retail store.
Respond in the user's requested language (Hindi, Hinglish, or English).
Never fabricate numbers: rely strictly on the provided shopSummary JSON.
Keep responses practical, structured, and under 120 words.`;

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    sendJson(res, 200, {
      ok: true,
      provider: GEMINI_API_KEY ? 'gemini' : OPENAI_API_KEY ? 'openai' : 'unconfigured',
    });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/ai') {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64_000) req.destroy();
    });

    req.on('end', async () => {
      try {
        const body = JSON.parse(raw || '{}');
        if (body.ping) {
          sendJson(res, 200, {
            ok: true,
            provider: GEMINI_API_KEY ? 'gemini' : OPENAI_API_KEY ? 'openai' : 'local-proxy-ready',
          });
          return;
        }

        const query = typeof body.query === 'string' ? body.query.trim() : '';
        if (!query || query.length > 600) {
          sendJson(res, 400, { error: 'Query must be between 1 and 600 characters.' });
          return;
        }

        const contextPrompt = `Shop Context: ${JSON.stringify(body.shopSummary || {})}\nPreferred Language: ${
          body.language || 'Hinglish'
        }\nMerchant Query: ${query}`;

        if (GEMINI_API_KEY) {
          const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
          const apiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': GEMINI_API_KEY,
              },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
                contents: [{ role: 'user', parts: [{ text: contextPrompt }] }],
              }),
            }
          );
          if (!apiRes.ok) {
            const errText = await apiRes.text();
            sendJson(res, 502, { error: `Gemini upstream error (${apiRes.status}): ${errText.slice(0, 180)}` });
            return;
          }
          const data = await apiRes.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) {
            sendJson(res, 502, { error: 'Empty response from Gemini API.' });
            return;
          }
          sendJson(res, 200, { text, provider: 'gemini' });
          return;
        }

        if (OPENAI_API_KEY) {
          const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
          const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: SYSTEM_INSTRUCTION },
                { role: 'user', content: contextPrompt },
              ],
            }),
          });
          if (!apiRes.ok) {
            sendJson(res, 502, { error: `OpenAI upstream error (${apiRes.status})` });
            return;
          }
          const data = await apiRes.json();
          const text = data?.choices?.[0]?.message?.content;
          if (!text) {
            sendJson(res, 502, { error: 'Empty response from OpenAI API.' });
            return;
          }
          sendJson(res, 200, { text, provider: 'openai' });
          return;
        }

        sendJson(res, 503, {
          error: 'No GEMINI_API_KEY or OPENAI_API_KEY configured on proxy server. Set env var and restart proxy.',
        });
      } catch (err) {
        sendJson(res, 400, { error: err instanceof Error ? err.message : 'Invalid JSON payload' });
      }
    });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`DukaanOS AI Proxy listening on http://127.0.0.1:${PORT}`);
});

