import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import emailjs from "@emailjs/browser";

const SERVICE_ID = import.meta.env.VITE_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_PUBLIC_KEY;

function OTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, role } = location.state || {};
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(60);
  const [sending, setSending] = useState(true);
  const [sent, setSent] = useState(false);
  const otpRef = useRef("");

  const sendOtp = async () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    otpRef.current = code;
    setGeneratedOtp(code);
    setSending(true);
    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
        to_name: email,
        to_email: email,
        otp_code: code,
      }, PUBLIC_KEY);
      setSent(true);
    } catch (err) {
      console.error(err);
      alert("Failed to send OTP! Check your EmailJS keys.");
    }
    setSending(false);
  };

  const hasSent = useRef(false);

useEffect(() => {
  if (!email) { navigate("/login"); return; }
  if (!hasSent.current) {
    hasSent.current = true;
    sendOtp();
  }
}, []);
  useEffect(() => {
    if (timer > 0) {
      const t = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [timer]);

  const handleChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[idx] = val;
    setOtp(newOtp);
    if (val && idx < 5) {
      document.getElementById(`otp-${idx + 1}`).focus();
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`).focus();
    }
  };

  const handleVerify = () => {
    const entered = otp.join("");
    if (entered.length < 6) { setError("Please enter all 6 digits!"); return; }
    if (entered === otpRef.current) {
      if (role === "admin") navigate("/admin");
      else navigate("/guest");
    } else {
      setError("Invalid OTP! Please try again.");
    }
  };

  const handleResend = () => {
    setTimer(60);
    setError("");
    setOtp(["", "", "", "", "", ""]);
    sendOtp();
  };

  return (
    <div style={{ minHeight: "100vh", background: "#050508", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk', sans-serif", padding: "20px" }}>
      <div style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "24px", padding: "48px", width: "100%", maxWidth: "420px", color: "white", textAlign: "center" }}>

        <div style={{ fontSize: "48px", marginBottom: "16px" }}>📧</div>
        <h2 style={{ fontSize: "26px", fontWeight: "800", margin: "0 0 8px", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Verify Your Email</h2>

        {sending ? (
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px", marginBottom: "36px" }}>Sending OTP to <span style={{ color: "#a855f7" }}>{email}</span>...</p>
        ) : (
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px", marginBottom: "36px" }}>
            {sent ? "OTP sent to" : "Failed to send to"} <span style={{ color: "#a855f7", fontWeight: "600" }}>{email}</span>
          </p>
        )}

        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "24px" }}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              id={`otp-${idx}`}
              type="text"
              maxLength={1}
              value={digit}
              onChange={e => handleChange(e.target.value, idx)}
              onKeyDown={e => handleKeyDown(e, idx)}
              style={{ width: "48px", height: "56px", textAlign: "center", fontSize: "22px", fontWeight: "700", background: "rgba(124,58,237,0.08)", border: `2px solid ${digit ? "#a855f7" : "rgba(124,58,237,0.2)"}`, borderRadius: "12px", color: "white", outline: "none", fontFamily: "'Space Grotesk', sans-serif" }}
            />
          ))}
        </div>

        {error && <div style={{ color: "#f87171", fontSize: "13px", marginBottom: "16px" }}>⚠ {error}</div>}

        <button onClick={handleVerify} style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "15px", fontWeight: "600", fontFamily: "'Space Grotesk', sans-serif", marginBottom: "20px" }}>
          Verify OTP →
        </button>

        <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)" }}>
          {timer > 0 ? (
            <span>Resend OTP in <span style={{ color: "#a855f7", fontWeight: "600" }}>{timer}s</span></span>
          ) : (
            <span onClick={handleResend} style={{ color: "#a855f7", cursor: "pointer", fontWeight: "600" }}>Resend OTP</span>
          )}
        </div>

        <div onClick={() => navigate("/login")} style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", cursor: "pointer", marginTop: "24px" }}>← Back to Login</div>

      </div>
    </div>
  );
}

export default OTP;