import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../App";

function Home() {
  const navigate = useNavigate();
  const { isDark, setIsDark } = useTheme();
  const [botOpen, setBotOpen] = useState(false);
  const [botMessages, setBotMessages] = useState([
    { from: "bot", text: "👋 Hello! I'm HotelAI Robot! Ask me anything about our services, goals, or how we can help you!" }
  ]);
  const [botInput, setBotInput] = useState("");
  const [botLoading, setBotLoading] = useState(false);
  const botEndRef = useRef(null);

  const sendBotMessage = async () => {
    if (!botInput.trim()) return;
    const userMsg = botInput.trim();
    setBotInput("");
    setBotMessages(prev => [...prev, { from: "user", text: userMsg }]);
    setBotLoading(true);
    try {
      const res = await fetch("http://localhost:5000/homebot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });
      const data = await res.json();
      setBotMessages(prev => [...prev, { from: "bot", text: data.reply }]);
    } catch {
      setBotMessages(prev => [...prev, { from: "bot", text: "Sorry, I'm having trouble connecting right now!" }]);
    }
    setBotLoading(false);
  };

  useEffect(() => {
    botEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [botMessages]);

  const bg = isDark ? "#050508" : "#f8f8ff";
  const bg2 = isDark ? "#0a0a12" : "#f0f0fa";
  const text = isDark ? "white" : "#050508";
  const muted = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, fontFamily: "'Space Grotesk', sans-serif", overflowX: "hidden", transition: "all 0.3s" }}>

      {/* NAVBAR */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 40px", background: isDark ? "rgba(5,5,8,0.9)" : "rgba(248,248,255,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.2)", flexWrap: "wrap", gap: "10px" }}>
        <div style={{ fontSize: "20px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>⬡ HotelAI</div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <button onClick={() => setIsDark(!isDark)} style={{ padding: "9px 14px", background: "rgba(124,58,237,0.1)", color: text, border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "16px" }}>
            {isDark ? "☀️" : "🌙"}
          </button>
          <button onClick={() => navigate("/login")} style={{ padding: "9px 22px", background: "transparent", color: text, border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>Login</button>
          <button onClick={() => navigate("/signup")} style={{ padding: "9px 22px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "500" }}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "120px 20px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse,rgba(124,58,237,0.15) 0%,transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(124,58,237,0.12) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 18px", background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "50px", fontSize: "11px", color: "#d8b4fe", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "28px" }}>
          <div style={{ width: "6px", height: "6px", background: "#a855f7", borderRadius: "50%" }} />
          AI-Powered Hotel Management
        </div>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 68px)", fontWeight: "800", lineHeight: "1.05", marginBottom: "20px", color: text }}>
          Hotel Management<br />
          <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Reimagined</span>
        </h1>
        <p style={{ fontSize: "16px", color: muted, maxWidth: "460px", lineHeight: "1.7", marginBottom: "44px" }}>
          Instant AI complaint handling, smart categorization, and real-time dashboards — built for modern hotels.
        </p>
        <div style={{ display: "flex", gap: "14px", marginBottom: "80px", flexWrap: "wrap", justifyContent: "center" }}>
          <button onClick={() => navigate("/signup")} style={{ padding: "14px 36px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "500" }}>Start Free Today →</button>
          <button onClick={() => navigate("/login")} style={{ padding: "14px 36px", background: "rgba(124,58,237,0.1)", color: text, border: "1px solid rgba(124,58,237,0.3)", borderRadius: "10px", cursor: "pointer", fontSize: "15px" }}>Login</button>
        </div>
        <div style={{ display: "flex", gap: "32px", flexWrap: "wrap", justifyContent: "center" }}>
          {[["99%","Satisfaction"],["2min","Avg Response"],["24/7","AI Support"],["500+","Hotels"]].map(([n,l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "30px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{n}</div>
              <div style={{ fontSize: "11px", color: muted, marginTop: "4px", letterSpacing: "1px", textTransform: "uppercase" }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding: "100px 40px", background: bg2, transition: "all 0.3s" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ fontSize: "10px", letterSpacing: "3px", textTransform: "uppercase", color: "#a855f7", marginBottom: "14px" }}>Features</div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: "800", marginBottom: "60px", color: text }}>Everything you need to run <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>smarter</span></h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
            {[
              ["🤖","AI Auto-Categorization","Issues tagged instantly — Electrical, Plumbing, Cleaning — the moment a guest submits."],
              ["⚡","Real-time Dashboard","Staff see every complaint live. Resolve, assign and track from one powerful admin view."],
              ["💬","AI Chatbot","Guests type issues naturally. AI understands, registers and replies instantly."],
              ["🔐","Guest Verification","Secure login tied to room numbers. Only verified guests can submit complaints."],
              ["📊","Smart Insights","Discover peak complaint times and common issues with AI-driven analytics."],
              ["🏨","Room Management","Book, track and manage rooms alongside complaint history for a full overview."],
            ].map(([icon,title,desc]) => (
              <div key={title} style={{ background: isDark ? "rgba(124,58,237,0.08)" : "white", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "32px 24px", boxShadow: isDark ? "none" : "0 4px 20px rgba(124,58,237,0.08)" }}>
                <div style={{ fontSize: "28px", marginBottom: "18px" }}>{icon}</div>
                <div style={{ fontSize: "16px", fontWeight: "500", marginBottom: "10px", color: text }}>{title}</div>
                <div style={{ fontSize: "13px", color: muted, lineHeight: "1.7" }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: "100px 40px", background: bg, transition: "all 0.3s" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ fontSize: "10px", letterSpacing: "3px", textTransform: "uppercase", color: "#a855f7", marginBottom: "14px" }}>Process</div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: "800", marginBottom: "60px", color: text }}>How it <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>works</span></h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" }}>
            {[["1","Guest Signs Up","Register with name, email and room number"],["2","Submit Issue","Type naturally or chat with AI assistant"],["3","AI Processes","Auto-categorized and prioritized instantly"],["4","Resolved Fast","Staff notified, guest updated in real-time"]].map(([n,t,d]) => (
              <div key={n} style={{ textAlign: "center", padding: "20px 12px" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", fontSize: "18px", fontWeight: "800", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>{n}</div>
                <div style={{ fontSize: "14px", fontWeight: "500", marginBottom: "8px", color: text }}>{t}</div>
                <div style={{ fontSize: "12px", color: muted, lineHeight: "1.6" }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section style={{ padding: "100px 40px", background: bg2, textAlign: "center", transition: "all 0.3s" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div style={{ fontSize: "10px", letterSpacing: "3px", textTransform: "uppercase", color: "#a855f7", marginBottom: "14px" }}>About</div>
          <h2 style={{ fontSize: "clamp(22px, 3vw, 32px)", fontWeight: "800", lineHeight: "1.5", marginBottom: "24px", color: text }}>
            Built for hotels that believe <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>great service</span> starts with great technology
          </h2>
          <p style={{ fontSize: "14px", color: muted, lineHeight: "1.8", marginBottom: "60px" }}>HotelAI bridges the gap between guest expectations and hotel operations using cutting-edge AI.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px" }}>
            {[["S","Srush","Founder & Developer"],["AI","Groq AI","Intelligence Engine"],["M","MongoDB","Data Infrastructure"]].map(([a,n,r]) => (
              <div key={n} style={{ background: isDark ? "rgba(124,58,237,0.08)" : "white", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "28px 20px" }}>
                <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", fontWeight: "800", margin: "0 auto 14px", color: "white" }}>{a}</div>
                <div style={{ fontSize: "15px", fontWeight: "500", marginBottom: "4px", color: text }}>{n}</div>
                <div style={{ fontSize: "12px", color: muted }}>{r}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "100px 40px", textAlign: "center", background: bg, position: "relative", overflow: "hidden", transition: "all 0.3s" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "500px", height: "300px", background: "radial-gradient(ellipse,rgba(124,58,237,0.12) 0%,transparent 70%)" }} />
        <h2 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: "800", marginBottom: "16px", color: text }}>Ready to transform<br />your <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>hotel?</span></h2>
        <p style={{ fontSize: "15px", color: muted, marginBottom: "36px" }}>Join hundreds of hotels already using HotelAI</p>
        <button onClick={() => navigate("/signup")} style={{ padding: "14px 36px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "500" }}>Get Started Free →</button>
      </section>

      {/* FOOTER */}
      <footer style={{ background: bg2, borderTop: "1px solid rgba(124,58,237,0.2)", padding: "36px 40px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", transition: "all 0.3s" }}>
        <div style={{ fontSize: "16px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>⬡ HotelAI</div>
        <div style={{ fontSize: "12px", color: muted }}>© 2026 HotelAI · Built with ❤️ by Srush</div>
        <div style={{ display: "flex", gap: "20px", fontSize: "12px", color: muted }}>
          <span style={{ cursor: "pointer" }}>Privacy</span>
          <span style={{ cursor: "pointer" }}>Terms</span>
          <span style={{ cursor: "pointer" }}>Contact</span>
        </div>
      </footer>

      {/* ANIMATED ROBOT CHATBOT */}
      <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 50 }}>
        {botOpen && (
          <div style={{ position: "absolute", bottom: "90px", right: "0", width: "320px", background: isDark ? "#0f0f1a" : "white", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "20px", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ padding: "16px 20px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ fontSize: "28px" }}>🤖</div>
                <div>
                  <div style={{ fontWeight: "700", fontSize: "14px", color: "white" }}>HotelAI Robot</div>
                  <div style={{ fontSize: "11px", opacity: 0.8, color: "white" }}>● Online — Ask me anything!</div>
                </div>
              </div>
              <div onClick={() => setBotOpen(false)} style={{ cursor: "pointer", fontSize: "18px", color: "white" }}>✕</div>
            </div>
            <div style={{ height: "300px", overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", background: isDark ? "#0f0f1a" : "#f8f8ff" }}>
              {botMessages.map((msg, i) => (
                <div key={i} style={{ display: "flex", justifyContent: msg.from === "user" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: "8px" }}>
                  {msg.from === "bot" && <div style={{ fontSize: "20px", marginBottom: "4px" }}>🤖</div>}
                  <div style={{ maxWidth: "75%", padding: "10px 14px", borderRadius: msg.from === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: msg.from === "user" ? "linear-gradient(135deg,#7c3aed,#a855f7)" : isDark ? "rgba(124,58,237,0.1)" : "rgba(124,58,237,0.08)", border: msg.from === "user" ? "none" : "1px solid rgba(124,58,237,0.2)", fontSize: "13px", lineHeight: "1.5", color: msg.from === "user" ? "white" : text }}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {botLoading && (
                <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
                  <div style={{ fontSize: "20px" }}>🤖</div>
                  <div style={{ padding: "10px 14px", borderRadius: "16px 16px 16px 4px", background: isDark ? "rgba(124,58,237,0.1)" : "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", fontSize: "13px", color: muted }}>typing...</div>
                </div>
              )}
              <div ref={botEndRef} />
            </div>
            <div style={{ padding: "8px 16px", display: "flex", gap: "8px", flexWrap: "wrap", borderTop: "1px solid rgba(124,58,237,0.2)", background: isDark ? "#0f0f1a" : "#f8f8ff" }}>
              {["What is HotelAI?", "How does it work?", "Is it free?"].map(q => (
                <button key={q} onClick={() => setBotInput(q)} style={{ padding: "5px 12px", background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "20px", color: text, fontSize: "11px", cursor: "pointer", fontFamily: "'Space Grotesk', sans-serif" }}>{q}</button>
              ))}
            </div>
            <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(124,58,237,0.2)", display: "flex", gap: "8px", background: isDark ? "#0f0f1a" : "#f8f8ff" }}>
              <input
                value={botInput}
                onChange={e => setBotInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendBotMessage()}
                placeholder="Ask me anything..."
                style={{ flex: 1, padding: "10px 14px", background: isDark ? "rgba(124,58,237,0.08)" : "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "10px", color: text, fontSize: "13px", outline: "none", fontFamily: "'Space Grotesk', sans-serif" }}
              />
              <button onClick={sendBotMessage} style={{ padding: "10px 14px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "14px" }}>→</button>
            </div>
          </div>
        )}
        <div style={{ position: "relative" }}>
          {!botOpen && (
            <div style={{ position: "absolute", bottom: "70px", right: "0", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", padding: "8px 14px", borderRadius: "12px", fontSize: "12px", whiteSpace: "nowrap", boxShadow: "0 4px 15px rgba(124,58,237,0.4)", pointerEvents: "none" }}>
              👋 Hi! Ask me anything!
              <div style={{ position: "absolute", bottom: "-6px", right: "20px", width: "12px", height: "12px", background: "#a855f7", transform: "rotate(45deg)" }} />
            </div>
          )}
          <button onClick={() => setBotOpen(!botOpen)} style={{ width: "64px", height: "64px", borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "3px solid rgba(168,85,247,0.4)", cursor: "pointer", fontSize: "28px", boxShadow: "0 8px 25px rgba(124,58,237,0.5)", display: "flex", alignItems: "center", justifyContent: "center", animation: "robotFloat 3s ease-in-out infinite" }}>
            {botOpen ? "✕" : "🤖"}
          </button>
          <div style={{ position: "absolute", inset: "-8px", borderRadius: "50%", border: "2px solid rgba(124,58,237,0.3)", animation: "ping 2s infinite", pointerEvents: "none" }} />
          <div style={{ position: "absolute", inset: "-16px", borderRadius: "50%", border: "2px solid rgba(124,58,237,0.15)", animation: "ping 2s 0.5s infinite", pointerEvents: "none" }} />
        </div>
      </div>

      <style>{`
        @keyframes robotFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes ping {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>

    </div>
  );
}

export default Home;