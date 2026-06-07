import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";

function Guest() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [form, setForm] = useState({ name: "", room: "", issue: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "ai", text: "👋 Hi! I'm your HotelAI assistant. How can I help you today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("hotelai_user") || "{}");

  useEffect(() => {
    if (!user.email) { navigate("/login"); return; }
    setForm(f => ({ ...f, name: user.name || "", room: user.room || "" }));
    fetchComplaints();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchComplaints = async () => {
    try {
      const q = query(collection(db, "complaints"), where("room", "==", user.room));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
      setComplaints(data);
    } catch (error) {
      console.log("Fetch error:", error);
      // fallback to backend
      const res = await fetch("http://localhost:5000/complaints");
      const backendData = await res.json();
      setComplaints(backendData.filter(c => c.room === user.room));
    }
  };

  const handleSubmit = async () => {
    if (!form.issue.trim()) { alert("Please describe your issue!"); return; }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/complaint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

     await addDoc(collection(db, "complaints"), {
  name: form.name,
  room: form.room,
  issue: form.issue,
  category: data.category || "General",
  priority: data.priority || "normal",
  status: "pending",
  createdAt: new Date(),
});

      setSuccess("✅ Complaint submitted! AI is categorizing it...");
      setForm(f => ({ ...f, issue: "" }));
      setTimeout(() => setSuccess(""), 3000);
      fetchComplaints();
    } catch (error) {
      console.log("Error:", error.message);
      alert("Failed to submit!");
    }
    setLoading(false);
  };

  const sendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setMessages(prev => [...prev, { from: "user", text: userMsg }]);
    setChatLoading(true);
    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, name: user.name, room: user.room }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { from: "ai", text: data.reply }]);
      if (data.hasComplaint) {
        setTimeout(() => {
          setMessages(prev => [...prev, { from: "ai", text: "✅ Your complaint has been registered automatically!" }]);
          fetchComplaints();
        }, 1000);
      }
    } catch (err) {
      setMessages(prev => [...prev, { from: "ai", text: "Sorry, I'm having trouble connecting. Please try again!" }]);
    }
    setChatLoading(false);
  };

  const logout = () => {
    localStorage.removeItem("hotelai_user");
    navigate("/");
  };

  const s = {
    page: { minHeight: "100vh", background: "#050508", color: "white", fontFamily: "'Space Grotesk', sans-serif" },
    nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 40px", background: "rgba(5,5,8,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.2)", position: "sticky", top: 0, zIndex: 100 },
    card: { background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "28px" },
    input: { width: "100%", padding: "13px 16px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "10px", color: "white", fontSize: "14px", boxSizing: "border-box", outline: "none", fontFamily: "'Space Grotesk', sans-serif", marginBottom: "12px" },
    btn: { padding: "13px 28px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "14px", fontWeight: "600", fontFamily: "'Space Grotesk', sans-serif" },
  };

  const categoryColors = {
    Electrical: "#fbbf24", Plumbing: "#60a5fa", Cleaning: "#34d399",
    Food: "#f87171", Internet: "#a78bfa", AC: "#22d3ee", Other: "#94a3b8", General: "#94a3b8"
  };

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <div style={{ fontSize: "18px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>⬡ HotelAI</div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>
            👤 {user.name} · Room <span style={{ color: "#a855f7", fontWeight: "600" }}>{user.room}</span>
          </div>
<button onClick={() => navigate("/rooms")} style={{ padding: "8px 18px", background: "rgba(124,58,237,0.1)", color: "#a855f7", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontFamily: "'Space Grotesk', sans-serif" }}>🏨 Book Room</button>
<button onClick={() => navigate("/rooms")} style={{ padding: "8px 18px", background: "rgba(124,58,237,0.1)", color: "#a855f7", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontFamily: "'Space Grotesk', sans-serif" }}>🏨 Book Room</button>
<button onClick={logout} style={{ padding: "8px 18px", background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontFamily: "'Space Grotesk', sans-serif" }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "800", marginBottom: "8px" }}>
            Welcome, <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{user.name}!</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px" }}>Submit and track your room complaints below</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
          {[
            ["📋", "Total", complaints.length],
            ["⏳", "Pending", complaints.filter(c => c.status === "pending").length],
            ["✅", "Resolved", complaints.filter(c => c.status === "resolved").length],
          ].map(([icon, label, count]) => (
            <div key={label} style={{ ...s.card, textAlign: "center" }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>{icon}</div>
              <div style={{ fontSize: "24px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{count}</div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", marginTop: "4px" }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ ...s.card, marginBottom: "32px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "20px" }}>🎯 Submit a Complaint</h2>
          <textarea
            placeholder="Describe your issue... (e.g. AC is not working, water leakage in bathroom)"
            value={form.issue}
            onChange={e => setForm({ ...form, issue: e.target.value })}
            rows={4}
            style={{ ...s.input, resize: "none", marginBottom: "16px" }}
          />
          {success && <div style={{ color: "#34d399", fontSize: "13px", marginBottom: "12px" }}>{success}</div>}
          <button onClick={handleSubmit} disabled={loading} style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}>
            {loading ? "Submitting..." : "Submit Complaint →"}
          </button>
        </div>

        <div style={s.card}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "20px" }}>📋 My Complaints</h2>
          {complaints.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>😊</div>
              <div>No complaints yet! Enjoying your stay?</div>
            </div>
          ) : (
            complaints.map(c => (
              <div key={c._id} style={{ padding: "16px", background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.15)", borderRadius: "12px", marginBottom: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "14px", marginBottom: "8px" }}>{c.issue}</div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <span style={{ padding: "3px 10px", background: `${categoryColors[c.category] || "#94a3b8"}20`, border: `1px solid ${categoryColors[c.category] || "#94a3b8"}40`, borderRadius: "20px", fontSize: "11px", color: categoryColors[c.category] || "#94a3b8" }}>{c.category}</span>
<span style={{ padding: "3px 10px", background: c.status === "resolved" ? "rgba(52,211,153,0.1)" : "rgba(251,191,36,0.1)", border: `1px solid ${c.status === "resolved" ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.3)"}`, borderRadius: "20px", fontSize: "11px", color: c.status === "resolved" ? "#34d399" : "#fbbf24" }}>{c.status}</span>
<span style={{ padding: "3px 10px", background: c.priority === "urgent" ? "rgba(248,113,113,0.1)" : c.priority === "low" ? "rgba(52,211,153,0.1)" : "rgba(251,191,36,0.1)", border: `1px solid ${c.priority === "urgent" ? "rgba(248,113,113,0.3)" : c.priority === "low" ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.3)"}`, borderRadius: "20px", fontSize: "11px", color: c.priority === "urgent" ? "#f87171" : c.priority === "low" ? "#34d399" : "#fbbf24" }}>
  {c.priority === "urgent" ? "🚨 Urgent" : c.priority === "low" ? "🟢 Low" : "🟡 Normal"}
</span>                    </div>
                  </div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginLeft: "12px" }}>{c.createdAt?.toDate ? new Date(c.createdAt.toDate()).toLocaleDateString() : new Date(c.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CHATBOT */}
      <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 1000 }}>
        {chatOpen && (
          <div style={{ position: "absolute", bottom: "70px", right: "0", width: "340px", background: "#0f0f1a", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "20px", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ padding: "16px 20px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: "700", fontSize: "14px" }}>🤖 HotelAI Assistant</div>
                <div style={{ fontSize: "11px", opacity: 0.8 }}>Always here to help</div>
              </div>
              <div onClick={() => setChatOpen(false)} style={{ cursor: "pointer", fontSize: "18px" }}>✕</div>
            </div>
            <div style={{ height: "300px", overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ display: "flex", justifyContent: msg.from === "user" ? "flex-end" : "flex-start" }}>
                  <div style={{ maxWidth: "80%", padding: "10px 14px", borderRadius: msg.from === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: msg.from === "user" ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "rgba(124,58,237,0.1)", border: msg.from === "user" ? "none" : "1px solid rgba(124,58,237,0.2)", fontSize: "13px", lineHeight: "1.5", color: "white" }}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div style={{ display: "flex", justifyContent: "flex-start" }}>
                  <div style={{ padding: "10px 14px", borderRadius: "16px 16px 16px 4px", background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)", fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>AI is typing...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(124,58,237,0.2)", display: "flex", gap: "8px" }}>
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage()}
                placeholder="Type your issue..."
                style={{ flex: 1, padding: "10px 14px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "10px", color: "white", fontSize: "13px", outline: "none", fontFamily: "'Space Grotesk', sans-serif" }}
              />
              <button onClick={sendMessage} style={{ padding: "10px 14px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "14px" }}>→</button>
            </div>
          </div>
        )}
        <button onClick={() => setChatOpen(!chatOpen)} style={{ width: "56px", height: "56px", borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", cursor: "pointer", fontSize: "24px", boxShadow: "0 8px 25px rgba(124,58,237,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {chatOpen ? "✕" : "💬"}
        </button>
      </div>

    </div>
  );
}

export default Guest;