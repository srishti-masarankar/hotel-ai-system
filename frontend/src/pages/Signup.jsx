import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("guest");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", room: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email like xyz@gmail.com";
    if (!form.password.trim()) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (!form.confirm.trim()) e.confirm = "Please confirm your password";
    else if (form.confirm !== form.password) e.confirm = "Passwords do not match!";
    if (role === "guest" && !form.room.trim()) e.room = "Room number is required";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length === 0) {
      setLoading(true);
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, form.email, form.password);
        await updateProfile(userCredential.user, { displayName: form.name });
        await setDoc(doc(db, "users", userCredential.user.uid), {
          name: form.name,
          email: form.email,
          room: form.room || "",
          role: role,
          createdAt: new Date(),
        });
        localStorage.setItem("hotelai_user", JSON.stringify({
          name: form.name,
          email: form.email,
          room: form.room || "",
          role: role,
          uid: userCredential.user.uid,
        }));
        navigate("/otp", { state: { email: form.email, role } });
      } catch (err) {
        if (err.code === "auth/email-already-in-use") {
          setErrors({ email: "This email is already registered! Please login." });
        } else {
          setErrors({ email: err.message });
        }
      }
      setLoading(false);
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
        <div onClick={() => navigate("/")} style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", cursor: "pointer", marginBottom: "28px" }}>← Back to Home</div>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "36px", marginBottom: "12px" }}>⬡</div>
          <h2 style={{ fontSize: "26px", fontWeight: "800", margin: "0 0 8px", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Create Account</h2>
          <p style={{ color: "rgba(255,255,255,0.45)", margin: 0, fontSize: "14px" }}>Join HotelAI today</p>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "28px" }}>
          {["guest", "admin"].map(r => (
            <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: "11px", background: role === r ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "rgba(124,58,237,0.08)", color: "white", border: role === r ? "none" : "1px solid rgba(124,58,237,0.2)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: role === r ? "600" : "400", fontFamily: "'Space Grotesk', sans-serif", textTransform: "capitalize" }}>{r}</button>
          ))}
        </div>

        {[
          { key: "name", label: "Full Name", placeholder: "Enter your full name", type: "text" },
          { key: "email", label: "Email Address", placeholder: "Enter your email like xyz@gmail.com", type: "email" },
          ...(role === "guest" ? [{ key: "room", label: "Room Number", placeholder: "Enter your room number", type: "text" }] : []),
          { key: "password", label: "Password", placeholder: "Min 6 characters", type: "password" },
          { key: "confirm", label: "Confirm Password", placeholder: "Re-enter your password", type: "password" },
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

        <button onClick={handleSubmit} disabled={loading} style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}>
          {loading ? "Creating Account..." : "Create Account & Verify →"}
        </button>

        <p style={{ textAlign: "center", marginTop: "24px", color: "rgba(255,255,255,0.45)", fontSize: "13px" }}>
          Already have an account?{" "}
          <span onClick={() => navigate("/login")} style={{ color: "#a855f7", cursor: "pointer", fontWeight: "600" }}>Login</span>
        </p>
      </div>
    </div>
  );
}

export default Signup;