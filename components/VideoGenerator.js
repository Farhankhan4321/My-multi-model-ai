import { useState, useRef } from "react";

const DEFAULT_TEMPLATE = `{
  "resolution": "instagram-story",
  "scenes": [
    {
      "elements": [
        {
          "type": "text",
          "text": "Hello from JSON2Video!",
          "start": 0,
          "duration": 4
        }
      ]
    }
  ]
}`;

export default function VideoGenerator() {
  const [open, setOpen] = useState(false);
  const [templateText, setTemplateText] = useState(DEFAULT_TEMPLATE);
  const [status, setStatus] = useState(""); // "", "submitting", "polling", "done", "error"
  const [videoUrl, setVideoUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const pollRef = useRef(null);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const pollStatus = (projectId) => {
    setStatus("polling");
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/json2video-status?project=${encodeURIComponent(projectId)}`);
        const data = await res.json();

        if (data.error) {
          setErrorMsg(data.error);
          setStatus("error");
          stopPolling();
          return;
        }

        if (data.status === "done") {
          setVideoUrl(data.url);
          setStatus("done");
          stopPolling();
        } else if (data.status === "error") {
          setErrorMsg(data.message || "Video render failed");
          setStatus("error");
          stopPolling();
        }
        // otherwise still "pending"/"running" — keep polling
      } catch (err) {
        setErrorMsg("Network error while checking status");
        setStatus("error");
        stopPolling();
      }
    }, 4000);
  };

  const handleGenerate = async () => {
    setErrorMsg("");
    setVideoUrl("");
    let movie;
    try {
      movie = JSON.parse(templateText);
    } catch (e) {
      setErrorMsg("Invalid JSON — please check your template syntax.");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/json2video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movie }),
      });
      const data = await res.json();

      if (data.error) {
        setErrorMsg(data.error);
        setStatus("error");
        return;
      }

      pollStatus(data.project);
    } catch (err) {
      setErrorMsg("Network error while submitting video");
      setStatus("error");
    }
  };

  return (
    <div className="video-gen">
      <button className="video-gen-toggle" onClick={() => setOpen((o) => !o)}>
        🎬 {open ? "Close Video Generator" : "Video Generator (JSON2Video)"}
      </button>

      {open && (
        <div className="video-gen-panel">
          <p className="video-gen-hint">
            Movie JSON template paste karein (scenes, text, images, audio, etc.)
          </p>
          <textarea
            className="video-gen-textarea"
            value={templateText}
            onChange={(e) => setTemplateText(e.target.value)}
            rows={10}
            spellCheck={false}
          />

          <button
            className="video-gen-btn"
            onClick={handleGenerate}
            disabled={status === "submitting" || status === "polling"}
          >
            {status === "submitting" && "Submitting..."}
            {status === "polling" && "Rendering... (checking every 4s)"}
            {(status === "" || status === "done" || status === "error") && "Generate Video"}
          </button>

          {errorMsg && <div className="video-gen-error">⚠️ {errorMsg}</div>}

          {videoUrl && (
            <div className="video-gen-result">
              <video src={videoUrl} controls width="100%" />
              <a href={videoUrl} target="_blank" rel="noreferrer">
                Download / open video
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
