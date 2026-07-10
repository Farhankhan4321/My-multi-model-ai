// Fetches available Groq models dynamically

export default async function handler(req, res) {
  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY not set in environment variables" });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { "Authorization": `Bearer ${process.env.GROQ_API_KEY}` },
    });
    const data = await response.json();

    const models = (data.data || []).map((m) => ({
      id: m.id,
      name: m.id,
    }));

    res.status(200).json({ models });
  } catch (error) {
    res.status(500).json({ error: "Could not fetch model list from Groq" });
  }
}
