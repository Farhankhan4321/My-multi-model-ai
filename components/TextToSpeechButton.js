import { useState } from "react";

export default function TextToSpeechButton({ text }) {
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);

  const handleSpeak = async () => {
    if (audioUrl) {
      new Audio(audioUrl).play();
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/elevenlabs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Text-to-speech failed");
        setLoading(false);
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      new Audio(url).play();
    } catch (err) {
      alert("Network error during text-to-speech");
    }
    setLoading(false);
  };

  return (
    <button className="tts-btn" onClick={handleSpeak} title="Read aloud" disabled={loading}>
      {loading ? "⏳" : "🔊"}
    </button>
  );
}
