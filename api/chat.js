// Serverless proxy so the demo's DEFAULT "Gemini (bawaan proyek)" mode works
// for every visitor without shipping the project's API key into a static
// page — a client-side key in index.html would be readable via plain
// view-source by anyone who opens the demo, which is exactly the mistake
// this project's own README documents once already (api_gemini.txt leaked
// in plaintext, had to be rotated). GEMINI_API_KEY lives ONLY as a Vercel
// environment variable, read here on the server; it is never sent to the
// browser in any response.
//
// KNOWN TRADE-OFF, not a bug: unlike "API key saya sendiri" mode, this
// endpoint is reachable by anyone who finds the demo URL, and every call
// spends the PROJECT's own Gemini quota/billing. There is no per-visitor
// rate limiting here — a plain serverless function has no persistent
// storage to count requests against. If this demo gets real traffic, set a
// billing cap / usage alert on the Google Cloud project the key belongs to
// (see https://aistudio.google.com or Google Cloud Console) — that is the
// actual safeguard, not something addable in this file alone.
const GEMINI_MODEL = "gemini-flash-lite-latest"; // same default as backend/app/core/config.py
const MAX_HISTORY_TURNS = 12;
const MAX_TEXT_LENGTH = 4000;

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: "GEMINI_API_KEY belum diset di Environment Variables project Vercel ini.",
    });
    return;
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    res.status(400).json({ error: "Body request bukan JSON valid." });
    return;
  }

  const systemPrompt = typeof body?.systemPrompt === "string" ? body.systemPrompt.slice(0, MAX_TEXT_LENGTH) : "";
  const userText = typeof body?.userText === "string" ? body.userText.trim().slice(0, MAX_TEXT_LENGTH) : "";
  const history = Array.isArray(body?.history) ? body.history.slice(-MAX_HISTORY_TURNS) : [];

  if (!userText) {
    res.status(400).json({ error: "userText kosong." });
    return;
  }

  const contents = [
    ...history
      .filter((h) => h && (h.role === "user" || h.role === "model") && typeof h.text === "string")
      .map((h) => ({ role: h.role, parts: [{ text: h.text.slice(0, MAX_TEXT_LENGTH) }] })),
    { role: "user", parts: [{ text: userText }] },
  ];

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt }] }, contents }),
      }
    );
    const data = await upstream.json();
    if (!upstream.ok) {
      res.status(upstream.status).json({ error: data?.error?.message || "Gemini API error" });
      return;
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
    if (!text) {
      res.status(502).json({ error: "Gemini mengembalikan balasan kosong (mungkin diblokir safety filter)." });
      return;
    }
    res.status(200).json({ text });
  } catch (err) {
    res.status(502).json({ error: "Gagal menghubungi Gemini: " + (err?.message || "unknown error") });
  }
};
