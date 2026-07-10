// Google Gemini API route
// Docs: https://ai.google.dev/gemini-api/docs

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, geminiModel } = req.body;

  if (!process.env.GOOGLE_API_KEY) {
    return res.status(500).json({ error: "GOOGLE_API_KEY not set in environment variables" });
  }

  const model = geminiModel || "gemini-1.5-flash";

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GOOGLE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Gemini API error" });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "No response";

    res.status(200).json({ reply });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong contacting Gemini" });
  }
}
