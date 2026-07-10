// OpenRouter API route — ek hi key se GPT, Claude, Llama, Mistral, Gemini,
// DeepSeek, aur bohat saare aur models access ho sakte hain.
// Docs: https://openrouter.ai/docs

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, openRouterModel } = req.body;

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({ error: "OPENROUTER_API_KEY not set in environment variables" });
  }

  // Default model agar frontend se kuch na bheja jaye
  const model = openRouterModel || "openai/gpt-4o-mini";

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        // OpenRouter ke leaderboard/analytics ke liye optional headers:
        "HTTP-Referer": process.env.SITE_URL || "https://your-app.vercel.app",
        "X-Title": "My AI Chat",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: message }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "OpenRouter API error" });
    }

    res.status(200).json({ reply: data.choices?.[0]?.message?.content || "No response" });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong contacting OpenRouter" });
  }
}
