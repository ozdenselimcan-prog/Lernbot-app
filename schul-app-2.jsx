import { useState, useRef, useEffect } from "react";

const THEMES = {
  hausaufgaben: { emoji: "📚", color: "#FF6B6B", bg: "#FFF5F5", label: "Hausaufgaben-Hilfe" },
  vokabeln: { emoji: "🔤", color: "#4ECDC4", bg: "#F0FAFA", label: "Vokabeln lernen" },
  quiz: { emoji: "🎯", color: "#FFD93D", bg: "#FFFBF0", label: "Quiz & Prüfung" },
  stundenplan: { emoji: "🗓️", color: "#A29BFE", bg: "#F5F4FF", label: "Stundenplan" },
};

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr"];
const DEFAULT_PLAN = {
  Mo: ["Mathe", "Deutsch", "Sport", "Englisch", "Biologie", ""],
  Di: ["Englisch", "Geschichte", "Mathe", "Kunst", "", ""],
  Mi: ["Deutsch", "Physik", "Chemie", "Mathe", "Musik", ""],
  Do: ["Biologie", "Englisch", "Geschichte", "Sport", "", ""],
  Fr: ["Mathe", "Deutsch", "Kunst", "", "", ""],
};

function ChatBubble({ role, text }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: role === "user" ? "flex-end" : "flex-start",
      marginBottom: 12,
      animation: "popIn 0.2s ease-out"
    }}>
      {role === "assistant" && (
        <div style={{
          width: 32, height: 32, borderRadius: "50%",
          background: "linear-gradient(135deg, #667eea, #764ba2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, marginRight: 8, flexShrink: 0, alignSelf: "flex-end"
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: "75%",
        background: role === "user"
          ? "linear-gradient(135deg, #667eea, #764ba2)"
          : "#fff",
        color: role === "user" ? "#fff" : "#2d3436",
        borderRadius: role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        padding: "12px 16px",
        fontSize: 14,
        lineHeight: 1.6,
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        whiteSpace: "pre-wrap",
        border: role === "assistant" ? "1px solid #f0f0f0" : "none"
      }}>
        {text}
      </div>
    </div>
  );
}

function HausaufgabenMode() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hallo! 👋 Ich bin dein Lern-Assistent. Stelle mir eine Frage zu deinen Hausaufgaben – egal ob Mathe, Deutsch, Englisch oder ein anderes Fach!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);
    try {
      const history = messages.map(m => ({ role: m.role, content: m.text }));
      history.push({ role: "user", content: userMsg });
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "Du bist ein freundlicher, geduldiger Lernassistent für Schüler aller Altersgruppen. Erkläre Konzepte klar und verständlich, passe die Sprache dem Schüler an. Gib keine fertigen Lösungen, sondern führe durch den Denkprozess. Antworte auf Deutsch.",
          messages: history
        })
      });
      const data = await res.json();
      const reply = data.content?.map(c => c.text || "").join("") || "Fehler beim Abrufen.";
      setMessages(prev => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", text: "❌ Verbindungsfehler. Bitte versuche es erneut." }]);
    }
    setLoading(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", paddingBottom: 4 }}>
        {messages.map((m, i) => <ChatBubble key={i} role={m.role} text={m.text} />)}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#888", fontSize: 13 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #667eea, #764ba2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🤖</div>
            <div style={{ background: "#fff", borderRadius: "18px 18px 18px 4px", padding: "12px 16px", border: "1px solid #f0f0f0", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <span style={{ animation: "pulse 1s infinite" }}>Denkt nach…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div style={{ padding: 16, borderTop: "1px solid #f0f0f0", display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Deine Frage eingeben…"
          style={{
            flex: 1, border: "2px solid #e0e0e0", borderRadius: 24,
            padding: "10px 16px", fontSize: 14, outline: "none",
            transition: "border-color 0.2s", fontFamily: "inherit"
          }}
          onFocus={e => e.target.style.borderColor = "#667eea"}
          onBlur={e => e.target.style.borderColor = "#e0e0e0"}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          style={{
            background: "linear-gradient(135deg, #667eea, #764ba2)",
            color: "#fff", border: "none", borderRadius: 24,
            padding: "10px 20px", cursor: "pointer", fontSize: 14,
            fontWeight: 600, opacity: loading || !input.trim() ? 0.6 : 1,
            transition: "opacity 0.2s"
          }}
        >Senden</button>
      </div>
    </div>
  );
}

function VokabelnMode() {
  const [step, setStep] = useState("input");
  const [fach, setFach] = useState("");
  const [cards, setCards] = useState([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState({ gut: 0, nochmal: 0 });

  async function generate() {
    if (!fach.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "Antworte NUR mit einem JSON-Array ohne Markdown oder Erklärungen.",
          messages: [{
            role: "user",
            content: `Erstelle 8 Vokabel-Karteikarten für das Thema: "${fach}". Format: [{"frage": "...", "antwort": "..."}]. Passe das Niveau an das Thema an.`
          }]
        })
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "[]";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setCards(parsed);
      setIdx(0);
      setFlipped(false);
      setScore({ gut: 0, nochmal: 0 });
      setStep("cards");
    } catch {
      alert("Fehler beim Generieren. Bitte erneut versuchen.");
    }
    setLoading(false);
  }

  function next(gut) {
    setScore(s => ({ ...s, [gut ? "gut" : "nochmal"]: s[gut ? "gut" : "nochmal"] + 1 }));
    if (idx + 1 >= cards.length) {
      setStep("done");
    } else {
      setIdx(i => i + 1);
      setFlipped(false);
    }
  }

  if (step === "input") return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
      <div style={{ fontSize: 48 }}>🔤</div>
      <h3 style={{ margin: 0, color: "#2d3436", fontFamily: "'Playfair Display', serif" }}>Vokabeln generieren</h3>
      <p style={{ color: "#636e72", textAlign: "center", margin: 0 }}>Gib ein Thema oder Fach ein, und ich erstelle Karteikarten für dich!</p>
      <input
        value={fach}
        onChange={e => setFach(e.target.value)}
        onKeyDown={e => e.key === "Enter" && generate()}
        placeholder="z.B. Englisch Vokabeln Unit 5, Chemische Elemente…"
        style={{
          width: "100%", maxWidth: 400, border: "2px solid #e0e0e0",
          borderRadius: 12, padding: "12px 16px", fontSize: 14,
          outline: "none", boxSizing: "border-box", fontFamily: "inherit"
        }}
        onFocus={e => e.target.style.borderColor = "#4ECDC4"}
        onBlur={e => e.target.style.borderColor = "#e0e0e0"}
      />
      <button onClick={generate} disabled={loading || !fach.trim()} style={{
        background: "linear-gradient(135deg, #4ECDC4, #44a39c)",
        color: "#fff", border: "none", borderRadius: 12,
        padding: "12px 32px", cursor: "pointer", fontSize: 15,
        fontWeight: 700, opacity: loading ? 0.7 : 1
      }}>{loading ? "Generiere…" : "Karteikarten erstellen ✨"}</button>
    </div>
  );

  if (step === "cards") {
    const card = cards[idx];
    return (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
        <div style={{ fontSize: 13, color: "#888" }}>Karte {idx + 1} von {cards.length}</div>
        <div style={{ width: "100%", maxWidth: 400, height: 200, cursor: "pointer", perspective: 1000 }} onClick={() => setFlipped(f => !f)}>
          <div style={{
            width: "100%", height: "100%", position: "relative",
            transformStyle: "preserve-3d", transition: "transform 0.5s",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)"
          }}>
            <div style={{
              position: "absolute", width: "100%", height: "100%",
              backfaceVisibility: "hidden", background: "linear-gradient(135deg, #4ECDC4, #44a39c)",
              borderRadius: 20, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", padding: 24,
              boxSizing: "border-box", color: "#fff", boxShadow: "0 8px 24px rgba(78,205,196,0.3)"
            }}>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>❓ FRAGE</div>
              <div style={{ fontSize: 20, fontWeight: 700, textAlign: "center" }}>{card.frage}</div>
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 16 }}>Tippen zum Umdrehen</div>
            </div>
            <div style={{
              position: "absolute", width: "100%", height: "100%",
              backfaceVisibility: "hidden", background: "#fff",
              border: "3px solid #4ECDC4",
              borderRadius: 20, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", padding: 24,
              boxSizing: "border-box", transform: "rotateY(180deg)",
              boxShadow: "0 8px 24px rgba(78,205,196,0.15)"
            }}>
              <div style={{ fontSize: 12, color: "#4ECDC4", marginBottom: 8 }}>✅ ANTWORT</div>
              <div style={{ fontSize: 20, fontWeight: 700, textAlign: "center", color: "#2d3436" }}>{card.antwort}</div>
            </div>
          </div>
        </div>
        {flipped && (
          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={() => next(false)} style={{
              background: "#FF6B6B", color: "#fff", border: "none",
              borderRadius: 12, padding: "10px 24px", cursor: "pointer",
              fontSize: 14, fontWeight: 600
            }}>😕 Nochmal</button>
            <button onClick={() => next(true)} style={{
              background: "#00b894", color: "#fff", border: "none",
              borderRadius: 12, padding: "10px 24px", cursor: "pointer",
              fontSize: 14, fontWeight: 600
            }}>✅ Gewusst!</button>
          </div>
        )}
      </div>
    );
  }

  if (step === "done") return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
      <div style={{ fontSize: 64 }}>{score.gut >= cards.length * 0.7 ? "🎉" : "💪"}</div>
      <h3 style={{ margin: 0 }}>Fertig!</h3>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ background: "#00b89420", borderRadius: 12, padding: "12px 24px", textAlign: "center" }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#00b894" }}>{score.gut}</div>
          <div style={{ fontSize: 12, color: "#636e72" }}>Gewusst</div>
        </div>
        <div style={{ background: "#FF6B6B20", borderRadius: 12, padding: "12px 24px", textAlign: "center" }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#FF6B6B" }}>{score.nochmal}</div>
          <div style={{ fontSize: 12, color: "#636e72" }}>Nochmal üben</div>
        </div>
      </div>
      <button onClick={() => { setStep("input"); setFach(""); }} style={{
        background: "linear-gradient(135deg, #4ECDC4, #44a39c)",
        color: "#fff", border: "none", borderRadius: 12,
        padding: "12px 32px", cursor: "pointer", fontSize: 14, fontWeight: 700
      }}>Neues Thema</button>
    </div>
  );
}

function QuizMode() {
  const [step, setStep] = useState("input");
  const [thema, setThema] = useState("");
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!thema.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "Antworte NUR mit einem JSON-Array ohne Markdown.",
          messages: [{
            role: "user",
            content: `Erstelle 6 Multiple-Choice-Fragen zum Thema: "${thema}". Format: [{"frage":"...","optionen":["A","B","C","D"],"richtig":0}] wobei richtig der Index der richtigen Antwort ist.`
          }]
        })
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "[]";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setQuestions(parsed);
      setIdx(0);
      setSelected(null);
      setScore(0);
      setStep("quiz");
    } catch {
      alert("Fehler. Bitte erneut versuchen.");
    }
    setLoading(false);
  }

  function next() {
    if (idx + 1 >= questions.length) setStep("done");
    else { setIdx(i => i + 1); setSelected(null); }
  }

  if (step === "input") return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
      <div style={{ fontSize: 48 }}>🎯</div>
      <h3 style={{ margin: 0, fontFamily: "'Playfair Display', serif" }}>Quiz erstellen</h3>
      <p style={{ color: "#636e72", textAlign: "center", margin: 0 }}>Ich erstelle ein Quiz zu jedem Thema!</p>
      <input
        value={thema}
        onChange={e => setThema(e.target.value)}
        onKeyDown={e => e.key === "Enter" && generate()}
        placeholder="z.B. Französische Revolution, Photosynthese…"
        style={{
          width: "100%", maxWidth: 400, border: "2px solid #e0e0e0",
          borderRadius: 12, padding: "12px 16px", fontSize: 14,
          outline: "none", boxSizing: "border-box", fontFamily: "inherit"
        }}
        onFocus={e => e.target.style.borderColor = "#FFD93D"}
        onBlur={e => e.target.style.borderColor = "#e0e0e0"}
      />
      <button onClick={generate} disabled={loading || !thema.trim()} style={{
        background: "linear-gradient(135deg, #FFD93D, #f9c00e)",
        color: "#2d3436", border: "none", borderRadius: 12,
        padding: "12px 32px", cursor: "pointer", fontSize: 15, fontWeight: 700
      }}>{loading ? "Generiere…" : "Quiz starten 🚀"}</button>
    </div>
  );

  if (step === "quiz") {
    const q = questions[idx];
    const colors = ["#667eea", "#FF6B6B", "#4ECDC4", "#FFD93D"];
    return (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#888", fontSize: 13 }}>
          <span>Frage {idx + 1}/{questions.length}</span>
          <span>✅ {score}</span>
        </div>
        <div style={{ background: "linear-gradient(135deg, #FFD93D, #f9c00e)", borderRadius: 16, padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#2d3436" }}>{q.frage}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {q.optionen.map((opt, i) => {
            let bg = "#fff", border = "2px solid #e0e0e0", color = "#2d3436";
            if (selected !== null) {
              if (i === q.richtig) { bg = "#00b89420"; border = "2px solid #00b894"; color = "#00b894"; }
              else if (i === selected && i !== q.richtig) { bg = "#FF6B6B20"; border = "2px solid #FF6B6B"; color = "#FF6B6B"; }
            }
            return (
              <button key={i} onClick={() => {
                if (selected !== null) return;
                setSelected(i);
                if (i === q.richtig) setScore(s => s + 1);
              }} style={{
                background: bg, border, color, borderRadius: 12,
                padding: "12px 16px", cursor: selected !== null ? "default" : "pointer",
                fontSize: 14, textAlign: "left", fontWeight: 500, transition: "all 0.2s",
                fontFamily: "inherit"
              }}>{["🅐", "🅑", "🅒", "🅓"][i]} {opt}</button>
            );
          })}
        </div>
        {selected !== null && (
          <button onClick={next} style={{
            background: "linear-gradient(135deg, #667eea, #764ba2)",
            color: "#fff", border: "none", borderRadius: 12,
            padding: "12px 24px", cursor: "pointer", fontSize: 14, fontWeight: 700
          }}>{idx + 1 >= questions.length ? "Ergebnis anzeigen" : "Nächste Frage →"}</button>
        )}
      </div>
    );
  }

  if (step === "done") {
    const pct = Math.round((score / questions.length) * 100);
    const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📖";
    return (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
        <div style={{ fontSize: 64 }}>{emoji}</div>
        <h3 style={{ margin: 0 }}>Quiz beendet!</h3>
        <div style={{ background: "linear-gradient(135deg, #FFD93D, #f9c00e)", borderRadius: 20, padding: "20px 40px", textAlign: "center" }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: "#2d3436" }}>{pct}%</div>
          <div style={{ color: "#2d3436" }}>{score} von {questions.length} richtig</div>
        </div>
        <button onClick={() => { setStep("input"); setThema(""); }} style={{
          background: "linear-gradient(135deg, #FFD93D, #f9c00e)",
          color: "#2d3436", border: "none", borderRadius: 12,
          padding: "12px 32px", cursor: "pointer", fontSize: 14, fontWeight: 700
        }}>Neues Quiz</button>
      </div>
    );
  }
}

function StundenplanMode() {
  const [plan, setPlan] = useState(() => {
    try { return JSON.parse(localStorage.getItem("stundenplan") || "null") || DEFAULT_PLAN; } catch { return DEFAULT_PLAN; }
  });
  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState("");

  function save(day, hour, val) {
    const newPlan = { ...plan, [day]: plan[day].map((f, i) => i === hour ? val : f) };
    setPlan(newPlan);
    try { localStorage.setItem("stundenplan", JSON.stringify(newPlan)); } catch {}
    setEditing(null);
  }

  const colors = ["#667eea20", "#FF6B6B20", "#4ECDC420", "#FFD93D20", "#A29BFE20", "#fd79a820"];
  const textColors = ["#667eea", "#FF6B6B", "#4ECDC4", "#e67e00", "#6c5ce7", "#e84393"];

  return (
    <div style={{ padding: 16, overflowX: "auto" }}>
      <h3 style={{ margin: "0 0 16px", fontFamily: "'Playfair Display', serif", color: "#2d3436" }}>Mein Stundenplan</h3>
      <div style={{ display: "grid", gridTemplateColumns: `40px repeat(${DAYS.length}, 1fr)`, gap: 4, minWidth: 340 }}>
        <div></div>
        {DAYS.map(d => (
          <div key={d} style={{ textAlign: "center", fontWeight: 700, fontSize: 12, color: "#636e72", padding: "4px 0" }}>{d}</div>
        ))}
        {[1,2,3,4,5,6].map(hour => (
          <>
            <div key={`h${hour}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#b2bec3", fontWeight: 600 }}>{hour}.</div>
            {DAYS.map(day => {
              const fach = plan[day][hour - 1];
              const colorIdx = fach ? ["Mathe","Deutsch","Englisch","Geschichte","Sport","Biologie","Physik","Chemie","Kunst","Musik"].indexOf(fach) % 6 : -1;
              const key = `${day}-${hour}`;
              return editing === key ? (
                <input key={key} autoFocus value={editVal}
                  onChange={e => setEditVal(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") save(day, hour - 1, editVal); if (e.key === "Escape") setEditing(null); }}
                  onBlur={() => save(day, hour - 1, editVal)}
                  style={{ border: "2px solid #667eea", borderRadius: 8, padding: "4px 6px", fontSize: 11, width: "100%", boxSizing: "border-box", outline: "none", fontFamily: "inherit" }}
                />
              ) : (
                <div key={key} onClick={() => { setEditing(key); setEditVal(fach); }}
                  style={{
                    borderRadius: 8, padding: "6px 4px", fontSize: 11, textAlign: "center",
                    cursor: "pointer", minHeight: 32, display: "flex", alignItems: "center", justifyContent: "center",
                    background: fach && colorIdx >= 0 ? colors[colorIdx] : "#f8f9fa",
                    color: fach && colorIdx >= 0 ? textColors[colorIdx] : "#b2bec3",
                    fontWeight: fach ? 600 : 400, transition: "all 0.15s",
                    border: "1px solid transparent"
                  }}
                  onMouseOver={e => e.currentTarget.style.border = "1px solid #667eea"}
                  onMouseOut={e => e.currentTarget.style.border = "1px solid transparent"}
                >{fach || "+"}</div>
              );
            })}
          </>
        ))}
      </div>
      <p style={{ fontSize: 12, color: "#b2bec3", marginTop: 16 }}>💡 Tippe auf ein Fach um es zu bearbeiten</p>
    </div>
  );
}

export default function SchulApp() {
  const [activeMode, setActiveMode] = useState("hausaufgaben");

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f5f7ff 0%, #fff5f5 50%, #f0fafa 100%)",
      display: "flex",
      flexDirection: "column",
      maxWidth: 600,
      margin: "0 auto",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');
        @keyframes popIn { from { opacity:0; transform: scale(0.92) translateY(8px); } to { opacity:1; transform: scale(1) translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.4 } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e0e0e0; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #667eea, #764ba2)",
        padding: "20px 24px 16px",
        color: "#fff",
        boxShadow: "0 4px 20px rgba(102,126,234,0.3)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 28 }}>🎓</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontFamily: "'Playfair Display', serif", letterSpacing: "-0.5px" }}>LernBot KI</h1>
            <p style={{ margin: 0, fontSize: 12, opacity: 0.8 }}>Dein intelligenter Lernassistent</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div style={{
        display: "flex",
        background: "#fff",
        borderBottom: "1px solid #f0f0f0",
        overflowX: "auto",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
      }}>
        {Object.entries(THEMES).map(([key, { emoji, label, color }]) => (
          <button key={key} onClick={() => setActiveMode(key)} style={{
            flex: "0 0 auto",
            border: "none",
            background: "transparent",
            padding: "14px 16px",
            cursor: "pointer",
            fontSize: 12,
            fontWeight: activeMode === key ? 700 : 500,
            color: activeMode === key ? color : "#888",
            borderBottom: activeMode === key ? `3px solid ${color}` : "3px solid transparent",
            transition: "all 0.2s",
            whiteSpace: "nowrap",
            fontFamily: "inherit"
          }}>
            {emoji} {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {activeMode === "hausaufgaben" && <HausaufgabenMode />}
        {activeMode === "vokabeln" && <VokabelnMode />}
        {activeMode === "quiz" && <QuizMode />}
        {activeMode === "stundenplan" && <StundenplanMode />}
      </div>
    </div>
  );
}
