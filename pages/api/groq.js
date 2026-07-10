// Groq API route — super fast inference for Llama, Mixtral, Gemma, etc.
// Docs: https://console.groq.com/docs/api-reference

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, groqModel } = req.body;

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY not set in environment variables" });
  }

  const model = groqModel || "llama-3.3-70b-versatile";

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: message }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Groq API error" });
    }

    res.status(200).json({ reply: data.choices?.[0]?.message?.content || "No response" });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong contacting Groq" });
  }
}
