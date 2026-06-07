import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function Analytics() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("hotelai_user") || "{}");
    if (!user.email || user.role !== "admin") { navigate("/login"); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const snapshot = await getDocs(collection(db, "complaints"));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setComplaints(data);
    } catch (err) {
      try {
        const res = await fetch("http://localhost:5000/complaints");
        const data = await res.json();
        setComplaints(data);
      } catch (e) {
        console.log("Error fetching complaints", e);
      }
    }
    setLoading(false);
  };

  const categoryCount = complaints.reduce((acc, c) => {
    acc[c.category || "General"] = (acc[c.category || "General"] || 0) + 1;
    return acc;
  }, {});

  const totalComplaints = complaints.length;
  const pendingCount = complaints.filter(c => c.status === "pending").length;
  const resolvedCount = complaints.filter(c => c.status === "resolved").length;
  const urgentCount = complaints.filter(c => c.priority === "urgent").length;
  const resolutionRate = totalComplaints ? Math.round(resolvedCount / totalComplaints * 100) : 0;

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      count: complaints.filter(c => {
        const cd = c.createdAt?.toDate ? c.createdAt.toDate() : new Date(c.createdAt);
        return cd.toDateString() === d.toDateString();
      }).length
    };
  });

  const roomCount = complaints.reduce((acc, c) => {
    acc[`Room ${c.room}`] = (acc[`Room ${c.room}`] || 0) + 1;
    return acc;
  }, {});

  const topRooms = Object.entries(roomCount).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const categoryColors = {
    Electrical: "#fbbf24", Plumbing: "#60a5fa", Cleaning: "#34d399",
    Food: "#f87171", Internet: "#a78bfa", AC: "#22d3ee", Other: "#94a3b8", General: "#94a3b8"
  };

  const logout = () => {
    localStorage.removeItem("hotelai_user");
    navigate("/");
  };

  const s = {
    page: { minHeight: "100vh", background: "#050508", color: "white", fontFamily: "'Space Grotesk', sans-serif" },
    nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 40px", background: "rgba(5,5,8,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.2)", position: "sticky", top: 0, zIndex: 100, flexWrap: "wrap", gap: "10px" },
    card: { background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "24px" },
  };

  const maxDay = Math.max(...last7Days.map(d => d.count), 1);
  const maxCategory = Math.max(...Object.values(categoryCount), 1);

  if (loading) return (
    <div style={{ ...s.page, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: "18px", color: "#a855f7" }}>Loading analytics... ✨</div>
    </div>
  );

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <div style={{ fontSize: "18px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>⬡ HotelAI Analytics</div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={() => navigate("/admin")} style={{ padding: "8px 18px", background: "rgba(124,58,237,0.1)", color: "white", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>← Admin</button>
          <button onClick={logout} style={{ padding: "8px 18px", background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>

        {/* HEADER */}
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "800", marginBottom: "8px" }}>
            📊 <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Analytics</span> Dashboard
          </h1>
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px" }}>Real-time insights from your hotel complaints</p>
        </div>

        {/* STATS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px", marginBottom: "32px" }}>
          {[
            ["📋", "Total Complaints", totalComplaints, "#a855f7"],
            ["⏳", "Pending", pendingCount, "#fbbf24"],
            ["✅", "Resolved", resolvedCount, "#34d399"],
            ["🚨", "Urgent", urgentCount, "#f87171"],
            ["📈", "Resolution Rate", resolutionRate + "%", "#60a5fa"],
          ].map(([icon, label, value, color]) => (
            <div key={label} style={{ ...s.card, textAlign: "center" }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>{icon}</div>
              <div style={{ fontSize: "28px", fontWeight: "800", color, marginBottom: "4px" }}>{value}</div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* CHARTS ROW 1 */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px", marginBottom: "20px" }}>

          {/* CATEGORY BAR CHART */}
          <div style={s.card}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>🏷️ Complaints by Category</h3>
            {Object.keys(categoryCount).length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {Object.entries(categoryCount).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
                  <div key={cat}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                      <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.8)" }}>{cat}</span>
                      <span style={{ fontSize: "13px", color: categoryColors[cat] || "#94a3b8", fontWeight: "600" }}>{count}</span>
                    </div>
                    <div style={{ height: "8px", background: "rgba(255,255,255,0.05)", borderRadius: "4px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${(count / maxCategory) * 100}%`, background: categoryColors[cat] || "#94a3b8", borderRadius: "4px", transition: "width 1s ease" }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>No data yet</div>
            )}
          </div>

          {/* STATUS DONUT */}
          <div style={s.card}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>📊 Complaint Status</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {[
                ["⏳ Pending", pendingCount, "#fbbf24", totalComplaints],
                ["✅ Resolved", resolvedCount, "#34d399", totalComplaints],
                ["🚨 Urgent", urgentCount, "#f87171", totalComplaints],
                ["🟢 Low Priority", complaints.filter(c => c.priority === "low").length, "#22d3ee", totalComplaints],
              ].map(([label, count, color, total]) => (
                <div key={label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.8)" }}>{label}</span>
                    <span style={{ fontSize: "13px", color, fontWeight: "600" }}>{count} ({total ? Math.round(count / total * 100) : 0}%)</span>
                  </div>
                  <div style={{ height: "8px", background: "rgba(255,255,255,0.05)", borderRadius: "4px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${total ? (count / total) * 100 : 0}%`, background: color, borderRadius: "4px", transition: "width 1s ease" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CHARTS ROW 2 */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px", marginBottom: "20px" }}>

          {/* 7 DAY CHART */}
          <div style={s.card}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>📅 Complaints Last 7 Days</h3>
            <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "160px", paddingBottom: "24px", position: "relative" }}>
              {last7Days.map((d, i) => (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", height: "100%" }}>
                  <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
                    <div style={{ width: "100%", height: `${maxDay > 0 ? (d.count / maxDay) * 100 : 0}%`, minHeight: d.count > 0 ? "4px" : "0", background: "linear-gradient(135deg,#7c3aed,#a855f7)", borderRadius: "4px 4px 0 0", transition: "height 1s ease", position: "relative" }}>
                      {d.count > 0 && (
                        <div style={{ position: "absolute", top: "-20px", left: "50%", transform: "translateX(-50%)", fontSize: "11px", color: "#a855f7", fontWeight: "600" }}>{d.count}</div>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", marginTop: "4px" }}>{d.day}</div>
                </div>
              ))}
            </div>
          </div>

          {/* PRIORITY CHART */}
          <div style={s.card}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>🚨 Priority Breakdown</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {[
                ["🚨 Urgent", complaints.filter(c => c.priority === "urgent").length, "#f87171"],
                ["🟡 Normal", complaints.filter(c => c.priority === "normal" || !c.priority).length, "#fbbf24"],
                ["🟢 Low", complaints.filter(c => c.priority === "low").length, "#34d399"],
              ].map(([label, count, color]) => (
                <div key={label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.8)" }}>{label}</span>
                    <span style={{ fontSize: "13px", color, fontWeight: "600" }}>{count}</span>
                  </div>
                  <div style={{ height: "12px", background: "rgba(255,255,255,0.05)", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${totalComplaints ? (count / totalComplaints) * 100 : 0}%`, background: color, borderRadius: "6px", transition: "width 1s ease" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* TOP ROOMS */}
        <div style={s.card}>
          <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "20px" }}>🏨 Top Rooms by Complaints</h3>
          {topRooms.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "12px" }}>
              {topRooms.map(([room, count]) => (
                <div key={room} style={{ padding: "16px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.15)", borderRadius: "12px", textAlign: "center" }}>
                  <div style={{ fontSize: "24px", fontWeight: "800", color: "#a855f7", marginBottom: "4px" }}>{count}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>{room}</div>
                  <div style={{ marginTop: "8px", height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(count / (topRooms[0]?.[1] || 1)) * 100}%`, background: "linear-gradient(135deg,#7c3aed,#a855f7)", borderRadius: "2px" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>No room data yet</div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Analytics;