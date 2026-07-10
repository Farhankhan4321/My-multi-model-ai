import { useState, useEffect, useRef } from "react";

// Searchable dropdown that dynamically loads ALL OpenRouter models
// (100+), so nothing is hardcoded. User types to filter, clicks to select.
export default function ModelPicker({ value, onChange, fetchUrl = "/api/openrouter-models" }) {
  const [models, setModels] = useState([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [loadingModels, setLoadingModels] = useState(true);
  const wrapperRef = useRef(null);

  useEffect(() => {
    setLoadingModels(true);
    fetch(fetchUrl)
      .then((res) => res.json())
      .then((data) => {
        setModels(data.models || []);
        setLoadingModels(false);
      })
      .catch(() => setLoadingModels(false));
  }, [fetchUrl]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = models.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.id.toLowerCase().includes(search.toLowerCase())
  );

  const selectedModel = models.find((m) => m.id === value);

  const handleSelect = (id) => {
    onChange(id);
    setOpen(false);
    setSearch("");
  };

  const handleCustomSubmit = () => {
    if (search.trim()) {
      onChange(search.trim());
      setOpen(false);
      setSearch("");
    }
  };

  return (
    <div className="model-picker" ref={wrapperRef}>
      <button className="model-picker-trigger" onClick={() => setOpen((o) => !o)}>
        {selectedModel ? selectedModel.name : value || "Select model..."} ▾
      </button>

      {open && (
        <div className="model-picker-dropdown">
          <input
            type="text"
            className="model-picker-search"
            placeholder="Search models or paste a model ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && filtered.length === 0) handleCustomSubmit();
            }}
            autoFocus
          />

          <div className="model-picker-list">
            {loadingModels && <div className="model-picker-empty">Loading models...</div>}

            {!loadingModels && filtered.length === 0 && (
              <div className="model-picker-empty">
                No match. Press Enter to use "<b>{search}</b>" as a custom model ID.
              </div>
            )}

            {filtered.slice(0, 200).map((m) => (
              <div
                key={m.id}
                className={`model-picker-item ${m.id === value ? "selected" : ""}`}
                onClick={() => handleSelect(m.id)}
              >
                <div className="model-picker-item-name">{m.name}</div>
                <div className="model-picker-item-id">{m.id}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
