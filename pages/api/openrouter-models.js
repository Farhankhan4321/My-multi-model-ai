// Fetches the full list of available models from OpenRouter (no key needed
// for this endpoint — it's public). Frontend calls this once to populate
// the model dropdown dynamically, so we never have to hardcode a list.

export default async function handler(req, res) {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/models");
    const data = await response.json();

    // Return a slim list: id + display name + pricing (helps user pick free/cheap ones)
    const models = (data.data || [])
      .map((m) => ({
        id: m.id,
        name: m.name || m.id,
        promptPrice: m.pricing?.prompt || "0",
        completionPrice: m.pricing?.completion || "0",
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    res.status(200).json({ models });
  } catch (error) {
    res.status(500).json({ error: "Could not fetch model list from OpenRouter" });
  }
}
