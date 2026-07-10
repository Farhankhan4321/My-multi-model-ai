import { useState, useRef } from "react";
import AdBanner from "../components/AdBanner";
import ModelPicker from "../components/ModelPicker";
import VideoGenerator from "../components/VideoGenerator";
import TextToSpeechButton from "../components/TextToSpeechButton";

// Adsterra popunder — opens once per browser session on first user interaction
const POPUNDER_URL =
  "https://www.effectivecpmnetwork.com/bapwsqhc3n?key=c3ecfe1fff27b4bc5474b6cff0f22e9f";

function triggerPopunderOnce() {
  if (typeof window === "undefined") return;
  if (sessionStorage.getItem("popunder_shown")) return;
  sessionStorage.setItem("popunder_shown", "true");
  window.open(POPUNDER_URL, "_blank");
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [model, setModel] = useState("openai"); // "openai" | "qwen" | "openrouter" | "gemini" | "claude" | "groq"
  const [openRouterModel, setOpenRouterModel] = useState("openai/gpt-4o-mini");
  const [geminiModel, setGeminiModel] = useState("gemini-1.5-flash");
  const [claudeModel, setClaudeModel] = useState("claude-sonnet-5");
  const [groqModel, setGroqModel] = useState("llama-3.3-70b-versatile");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    triggerPopunderOnce();
    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`/api/${model}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, openRouterModel, geminiModel, claudeModel, groqModel }),
      });
      const data = await res.json();

      if (data.error) {
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${data.error}` }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", content: "⚠️ Network error" }]);
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  const handleFileClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      alert(`File selected: ${file.name}\n(Add your upload logic here)`);
    }
  };

  const handleMicClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Try Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.start();
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
      setListening(false);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
  };

  return (
    <div className="chat-container">
      <div className="header">
        <span className="title">My AI Chat</span>
        <div className="model-selectors">
          <select
            className="model-select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            <option value="openai">ChatGPT (OpenAI)</option>
            <option value="qwen">Qwen (Alibaba)</option>
            <option value="openrouter">OpenRouter</option>
            <option value="gemini">Gemini (Google)</option>
            <option value="claude">Claude (Anthropic)</option>
            <option value="groq">Groq (fast)</option>
          </select>

          {model === "openrouter" && (
            <ModelPicker value={openRouterModel} onChange={setOpenRouterModel} />
          )}

          {model === "gemini" && (
            <ModelPicker
              value={geminiModel}
              onChange={setGeminiModel}
              fetchUrl="/api/gemini-models"
            />
          )}

          {model === "claude" && (
            <select
              className="model-select"
              value={claudeModel}
              onChange={(e) => setClaudeModel(e.target.value)}
            >
              <option value="claude-opus-4-8">Claude Opus 4.8</option>
              <option value="claude-sonnet-5">Claude Sonnet 5</option>
              <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5</option>
            </select>
          )}

          {model === "groq" && (
            <ModelPicker
              value={groqModel}
              onChange={setGroqModel}
              fetchUrl="/api/groq-models"
            />
          )}
        </div>
      </div>

      <div className="ad-slot">
        <AdBanner />
      </div>

      <VideoGenerator />

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state">Start a conversation below 👇</div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`message-row ${msg.role}`}>
            <div className={`message ${msg.role}`}>{msg.content}</div>
            {msg.role === "assistant" && <TextToSpeechButton text={msg.content} />}
          </div>
        ))}
        {loading && <div className="message assistant typing">Typing...</div>}
      </div>

      <div className="input-bar">
        <button className="icon-btn" onClick={handleFileClick} title="Attach file">
          +
        </button>
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleFileChange}
        />

        <input
          type="text"
          className="chat-input"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
        />

        <button
          className={`icon-btn ${listening ? "listening" : ""}`}
          onClick={handleMicClick}
          title="Voice input"
        >
          🎤
        </button>

        <button className="send-btn" onClick={sendMessage} title="Send">
          ➤
        </button>
      </div>
    </div>
  );
}
