import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState("guest");
  const [form, setForm] = useState({ name: "", email: "", password: "", room: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email like xyz@gmail.com";
    if (!form.password.trim()) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (role === "guest" && !form.room.trim()) e.room = "Room number is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length === 0) {
      localStorage.setItem("hotelai_user", JSON.stringify({ ...form, role }));
      navigate("/otp", { state: { email: form.email, role } });
    }
  };

  const s = {
    page: { minHeight: "100vh", background: "#050508", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", padding: "20px" },
    card: { background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "24px", padding: "48px", width: "100%", maxWidth: "440px", color: "white" },
    label: { display: "block", marginBottom: "8px", color: "rgba(255,255,255,0.7)", fontSize: "13px" },
    input: { width: "100%", padding: "13px 16px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "10px", color: "white", fontSize: "14px", boxSizing: "border-box", outline: "none", fontFamily: "'Space Grotesk', sans-serif" },
    error: { color: "#f87171", fontSize: "12px", marginTop: "4px" },
    btn: { width: "100%", padding: "14px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "600", marginTop: "8px", fontFamily: "'Space Grotesk', sans-serif" },
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* BACK */}
        <div onClick={() => navigate("/")} style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", cursor: "pointer", marginBottom: "28px" }}>← Back to Home</div>

        {/* LOGO */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "36px", marginBottom: "12px" }}>⬡</div>
          <h2 style={{ fontSize: "26px", fontWeight: "800", margin: "0 0 8px", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Welcome Back</h2>
          <p style={{ color: "rgba(255,255,255,0.45)", margin: 0, fontSize: "14px" }}>Login to your HotelAI account</p>
        </div>

        {/* ROLE TOGGLE */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "28px" }}>
          {["guest", "admin"].map(r => (
            <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: "11px", background: role === r ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "rgba(124,58,237,0.08)", color: "white", border: role === r ? "none" : "1px solid rgba(124,58,237,0.2)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: role === r ? "600" : "400", fontFamily: "'Space Grotesk', sans-serif", textTransform: "capitalize" }}>{r}</button>
          ))}
        </div>

        {/* FIELDS */}
        {[
          { key: "name", label: "Full Name", placeholder: "Enter your full name", type: "text" },
          { key: "email", label: "Email Address", placeholder: "Enter your email like xyz@gmail.com", type: "email" },
          ...(role === "guest" ? [{ key: "room", label: "Room Number", placeholder: "Enter your room number", type: "text" }] : []),
          { key: "password", label: "Password", placeholder: "Min 6 characters", type: "password" },
        ].map(({ key, label, placeholder, type }) => (
          <div key={key} style={{ marginBottom: "16px" }}>
            <label style={s.label}>{label}</label>
            <input
              type={type}
              placeholder={placeholder}
              value={form[key]}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
              style={{ ...s.input, borderColor: errors[key] ? "#f87171" : "rgba(124,58,237,0.2)" }}
            />
            {errors[key] && <div style={s.error}>⚠ {errors[key]}</div>}
          </div>
        ))}

        <button onClick={handleSubmit} style={s.btn}>Login & Verify →</button>

        <p style={{ textAlign: "center", marginTop: "24px", color: "rgba(255,255,255,0.45)", fontSize: "13px" }}>
          Don't have an account?{" "}
          <span onClick={() => navigate("/signup")} style={{ color: "#a855f7", cursor: "pointer", fontWeight: "600" }}>Sign Up</span>
        </p>
      </div>
    </div>
  );
}

export default Login;