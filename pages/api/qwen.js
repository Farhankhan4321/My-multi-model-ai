// Qwen (Alibaba) API route — uses DashScope's OpenAI-compatible endpoint
// Docs: https://www.alibabacloud.com/help/en/model-studio/developer-reference/compatibility-of-openai-with-dashscope

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body;

  if (!process.env.QWEN_API_KEY) {
    return res.status(500).json({ error: "QWEN_API_KEY not set in environment variables" });
  }

  try {
    const response = await fetch(
      "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.QWEN_API_KEY}`,
        },
        body: JSON.stringify({
          model: "qwen-plus", // options: qwen-plus, qwen-turbo, qwen-max
          messages: [{ role: "user", content: message }],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Qwen API error" });
    }

    res.status(200).json({ reply: data.choices?.[0]?.message?.content || "No response" });
  } catch (error) {
    res.status(500).json({ error: "Something went wrong contacting Qwen" });
  }
}
