import { useState, useEffect, useRef } from "react";
import "./App.css";

const WEDDING_DATA = {
  bride: "Joumana",
  groom: "Safwen",
  date: "July 11, 2026",
  location: "Gafsa, Tunisia",
  countdown: new Date("2026-07-11T00:00:00"),
};

const INITIAL_MEMORIES = [
  {
    id: 1,
    title: "The Proposal",
    date: "2025-01-15",
    description:
      "The magical moment Safwen got down on one knee under the Gafsa stars. A night neither of us will ever forget.",
    emoji: "💍",
    category: "milestone",
  },
  {
    id: 2,
    title: "First Dance Practice",
    date: "2025-03-20",
    description:
      "Stepping on each other's feet and laughing through our very first waltz rehearsal together.",
    emoji: "💃",
    category: "fun",
  },
  {
    id: 3,
    title: "Venue Visit – Gafsa",
    date: "2025-05-10",
    description:
      "Walking through the venue hand-in-hand and imagining our special day in every corner.",
    emoji: "🏛️",
    category: "planning",
  },
];

const CATEGORIES = ["all", "milestone", "fun", "planning", "family", "love", "travel"];
const CATEGORY_COLORS = {
  milestone: "#c9a96e",
  fun: "#e8a0b4",
  planning: "#a0b4e8",
  family: "#a0e8b4",
  love: "#e8a0a0",
  travel: "#b4a0e8",
};

function useCountdown(target) {
  const [timeLeft, setTimeLeft] = useState({});
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return timeLeft;
}

// ── Petal animation component ──────────────────────────────────────────────
function Petals() {
  const petals = Array.from({ length: 18 }, (_, i) => i);
  return (
    <div className="petals-container" aria-hidden="true">
      {petals.map((i) => (
        <div
          key={i}
          className="petal"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 12}s`,
            animationDuration: `${8 + Math.random() * 8}s`,
            fontSize: `${12 + Math.random() * 14}px`,
            opacity: 0.6 + Math.random() * 0.4,
          }}
        >
          {["🌸", "🌹", "✿", "❀", "🌺"][Math.floor(Math.random() * 5)]}
        </div>
      ))}
    </div>
  );
}

// ── Hero Section ───────────────────────────────────────────────────────────
function Hero({ countdown }) {
  return (
    <section className="hero">
      <Petals />
      <div className="hero-inner">
        <p className="hero-pre">the wedding of</p>
        <h1 className="hero-names">
          <span className="name-bride">{WEDDING_DATA.bride}</span>
          <span className="hero-ampersand">&amp;</span>
          <span className="name-groom">{WEDDING_DATA.groom}</span>
        </h1>
        <div className="hero-details">
          <span>📅 {WEDDING_DATA.date}</span>
          <span className="dot">·</span>
          <span>📍 {WEDDING_DATA.location}</span>
        </div>

        <div className="countdown-grid">
          {Object.entries(countdown).map(([unit, val]) => (
            <div className="countdown-cell" key={unit}>
              <span className="countdown-num">{String(val).padStart(2, "0")}</span>
              <span className="countdown-label">{unit}</span>
            </div>
          ))}
        </div>
        <p className="countdown-caption">until forever begins ✨</p>
      </div>
    </section>
  );
}

// ── Photo Gallery ──────────────────────────────────────────────────────────
function PhotoGallery({ photos, onAdd, onDelete }) {
  const fileRef = useRef();
  const [lightbox, setLightbox] = useState(null);

  const handleFile = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) =>
        onAdd({ id: Date.now() + Math.random(), src: ev.target.result, caption: file.name });
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  return (
    <section className="section" id="gallery">
      <h2 className="section-title">Our Gallery</h2>
      <p className="section-sub">A collection of moments worth keeping forever</p>

      <div className="gallery-grid">
        {photos.map((p) => (
          <div key={p.id} className="gallery-card" onClick={() => setLightbox(p)}>
            <img src={p.src} alt={p.caption} />
            <div className="gallery-overlay">
              <span>{p.caption}</span>
              <button
                className="btn-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(p.id);
                }}
              >
                ✕
              </button>
            </div>
          </div>
        ))}

        <div className="gallery-add" onClick={() => fileRef.current.click()}>
          <span className="add-icon">+</span>
          <span>Add Photos</span>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleFile} />
        </div>
      </div>

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.src} alt={lightbox.caption} />
            <p>{lightbox.caption}</p>
            <button onClick={() => setLightbox(null)}>Close ✕</button>
          </div>
        </div>
      )}
    </section>
  );
}

// ── Memory Form ────────────────────────────────────────────────────────────
function MemoryForm({ onSave, initial, onCancel }) {
  const [form, setForm] = useState(
    initial || { title: "", date: "", description: "", emoji: "💕", category: "love" }
  );
  const emojis = ["💕", "💍", "🌹", "💃", "🥂", "✈️", "🏡", "🎂", "🌟", "😂", "🤝", "🎶"];

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="memory-form">
      <div className="form-row">
        <div className="form-group">
          <label>Title</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Memory title…" />
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Tell the story…"
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Category</label>
          <select value={form.category} onChange={(e) => set("category", e.target.value)}>
            {CATEGORIES.filter((c) => c !== "all").map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Emoji</label>
          <div className="emoji-picker">
            {emojis.map((em) => (
              <span
                key={em}
                className={`emoji-opt ${form.emoji === em ? "active" : ""}`}
                onClick={() => set("emoji", em)}
              >
                {em}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="form-actions">
        {onCancel && (
          <button className="btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button
          className="btn-primary"
          onClick={() => {
            if (!form.title.trim()) return;
            onSave({ ...form, id: form.id || Date.now() });
          }}
        >
          {initial ? "Save Changes" : "Add Memory"}
        </button>
      </div>
    </div>
  );
}

// ── Memory Card ────────────────────────────────────────────────────────────
function MemoryCard({ memory, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);
  const color = CATEGORY_COLORS[memory.category] || "#c9a96e";

  if (editing)
    return (
      <div className="memory-card editing">
        <MemoryForm
          initial={memory}
          onSave={(updated) => {
            onEdit(updated);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );

  return (
    <div className="memory-card" style={{ "--cat-color": color }}>
      <div className="card-emoji">{memory.emoji}</div>
      <div className="card-body">
        <div className="card-header">
          <h3>{memory.title}</h3>
          <span className="card-badge" style={{ background: color + "30", color }}>
            {memory.category}
          </span>
        </div>
        {memory.date && <p className="card-date">{new Date(memory.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>}
        <p className="card-desc">{memory.description}</p>
      </div>
      <div className="card-actions">
        <button onClick={() => setEditing(true)}>✏️</button>
        <button onClick={() => onDelete(memory.id)}>🗑️</button>
      </div>
    </div>
  );
}

// ── Memories Section ───────────────────────────────────────────────────────
function Memories({ memories, onAdd, onEdit, onDelete }) {
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const filtered = filter === "all" ? memories : memories.filter((m) => m.category === filter);

  return (
    <section className="section" id="memories">
      <h2 className="section-title">Our Memories</h2>
      <p className="section-sub">Every moment that led us here</p>

      <div className="filter-bar">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`filter-btn ${filter === c ? "active" : ""}`}
            onClick={() => setFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {showForm ? (
        <MemoryForm
          onSave={(m) => {
            onAdd(m);
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <button className="btn-primary add-memory-btn" onClick={() => setShowForm(true)}>
          + Add New Memory
        </button>
      )}

      <div className="memories-list">
        {filtered.map((m) => (
          <MemoryCard key={m.id} memory={m} onEdit={onEdit} onDelete={onDelete} />
        ))}
        {filtered.length === 0 && (
          <p className="empty-state">No memories in this category yet. Start adding! 💕</p>
        )}
      </div>
    </section>
  );
}

// ── Love Letter Section ────────────────────────────────────────────────────
function LoveLetter() {
  const [letter, setLetter] = useState(
    localStorage.getItem("loveLetter") ||
      "Dear Joumana,\n\nFrom the moment I met you, I knew you were the one I wanted to walk through life with. Every laugh, every tear, every ordinary Tuesday — I want to share them all with you.\n\nForever yours,\nSafwen 💕"
  );
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = () => {
    localStorage.setItem("loveLetter", letter);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section className="section letter-section" id="letter">
      <h2 className="section-title">A Love Letter</h2>
      <p className="section-sub">Words from the heart, preserved forever</p>
      <div className="letter-card">
        <div className="letter-deco">💌</div>
        {editing ? (
          <>
            <textarea
              className="letter-textarea"
              rows={10}
              value={letter}
              onChange={(e) => setLetter(e.target.value)}
            />
            <div className="form-actions">
              <button className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn-primary" onClick={save}>Save Letter</button>
            </div>
          </>
        ) : (
          <>
            <p className="letter-text">{letter}</p>
            <button className="btn-ghost letter-edit-btn" onClick={() => setEditing(true)}>
              ✏️ Edit Letter
            </button>
            {saved && <p className="saved-msg">Saved! 💕</p>}
          </>
        )}
      </div>
    </section>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const countdown = useCountdown(WEDDING_DATA.countdown);
  const [memories, setMemories] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("weddingMemories")) || INITIAL_MEMORIES;
    } catch {
      return INITIAL_MEMORIES;
    }
  });
  const [photos, setPhotos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("weddingPhotos")) || [];
    } catch {
      return [];
    }
  });
  const [activeNav, setActiveNav] = useState("home");

  useEffect(() => {
    localStorage.setItem("weddingMemories", JSON.stringify(memories));
  }, [memories]);
  useEffect(() => {
    localStorage.setItem("weddingPhotos", JSON.stringify(photos));
  }, [photos]);

  const addMemory = (m) => setMemories((prev) => [m, ...prev]);
  const editMemory = (updated) =>
    setMemories((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  const deleteMemory = (id) => setMemories((prev) => prev.filter((m) => m.id !== id));
  const addPhoto = (p) => setPhotos((prev) => [p, ...prev]);
  const deletePhoto = (id) => setPhotos((prev) => prev.filter((p) => p.id !== id));

  const navItems = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "gallery", label: "Gallery", icon: "🖼️" },
    { id: "memories", label: "Memories", icon: "💕" },
    { id: "letter", label: "Letter", icon: "💌" },
  ];

  const scrollTo = (id) => {
    setActiveNav(id);
    if (id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <span>S</span> &amp; <span>J</span>
        </div>
        <div className="nav-links">
          {navItems.map((n) => (
            <button
              key={n.id}
              className={`nav-link ${activeNav === n.id ? "active" : ""}`}
              onClick={() => scrollTo(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main>
        <Hero countdown={countdown} />
        <PhotoGallery photos={photos} onAdd={addPhoto} onDelete={deletePhoto} />
        <Memories
          memories={memories}
          onAdd={addMemory}
          onEdit={editMemory}
          onDelete={deleteMemory}
        />
        <LoveLetter />
      </main>

      <footer className="footer">
        <p>
          Made with 💕 for <strong>Safwen &amp; Joumana</strong> · July 11, 2026 · Gafsa
        </p>
      </footer>
    </div>
  );
}
