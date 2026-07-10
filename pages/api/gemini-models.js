// Fetches available Gemini models from Google (needs the API key, unlike OpenRouter's public endpoint)

export default async function handler(req, res) {
  if (!process.env.GOOGLE_API_KEY) {
    return res.status(500).json({ error: "GOOGLE_API_KEY not set in environment variables" });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_API_KEY}`
    );
    const data = await response.json();

    const models = (data.models || [])
      .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
      .map((m) => ({
        id: m.name.replace("models/", ""),
        name: m.displayName || m.name,
      }));

    res.status(200).json({ models });
  } catch (error) {
    res.status(500).json({ error: "Could not fetch model list from Gemini" });
  }
}
