import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const STAFF_LIST = [
  { id: 1, name: "John", role: "Electrician", emoji: "⚡" },
  { id: 2, name: "Mike", role: "Plumber", emoji: "🔧" },
  { id: 3, name: "Sara", role: "Cleaning", emoji: "🧹" },
  { id: 4, name: "Raj", role: "AC Technician", emoji: "❄️" },
  { id: 5, name: "Priya", role: "Room Service", emoji: "🛎️" },
];

function Admin() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [assigningId, setAssigningId] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("hotelai_user") || "{}");
    if (!user.email || user.role !== "admin") { navigate("/login"); return; }
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    const res = await fetch("http://localhost:5000/complaints");
    const data = await res.json();
    setComplaints(data);
  };

  const resolve = async (id) => {
    await fetch(`http://localhost:5000/complaint/${id}`, { method: "PUT" });
    fetchComplaints();
  };

  const remove = async (id) => {
    await fetch(`http://localhost:5000/complaint/${id}`, { method: "DELETE" });
    fetchComplaints();
  };

  const assignStaff = async (id, staffName) => {
    await fetch(`http://localhost:5000/complaint/${id}/assign`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedTo: staffName }),
    });
    setAssigningId(null);
    fetchComplaints();
  };

  const logout = () => {
    localStorage.removeItem("hotelai_user");
    navigate("/");
  };

  // ADD THIS RIGHT HERE ↓
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(124, 58, 237);
    doc.text("HotelAI - Complaint Report", 14, 22);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Total Complaints: ${complaints.length}`, 14, 36);
    doc.text(`Pending: ${complaints.filter(c => c.status === "pending").length}`, 14, 42);
    doc.text(`Resolved: ${complaints.filter(c => c.status === "resolved").length}`, 14, 48);
    autoTable(doc, {
      startY: 55,
      head: [["Name", "Room", "Issue", "Category", "Priority", "Status", "Assigned To"]],
      body: complaints.map(c => [
        c.name || "",
        c.room || "",
        c.issue || "",
        c.category || "General",
        c.priority || "normal",
        c.status || "pending",
        c.assignedTo || "Unassigned",
      ]),
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [124, 58, 237], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 240, 255] },
      columnStyles: { 2: { cellWidth: 50 } },
    });
    doc.save("HotelAI-Complaints-Report.pdf");
  };

  const filtered = complaints.filter(c => {
    const matchFilter = filter === "all" || c.status === filter;
    const matchSearch = c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.issue?.toLowerCase().includes(search.toLowerCase()) ||
      c.room?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const categoryColors = {
    Electrical: "#fbbf24", Plumbing: "#60a5fa", Cleaning: "#34d399",
    Food: "#f87171", Internet: "#a78bfa", AC: "#22d3ee", Other: "#94a3b8", General: "#94a3b8"
  };

  const statusColors = {
    "pending": "#fbbf24",
    "in-progress": "#60a5fa",
    "resolved": "#34d399",
  };

  const s = {
    page: { minHeight: "100vh", background: "#050508", color: "white", fontFamily: "'Space Grotesk', sans-serif" },
    nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 40px", background: "rgba(5,5,8,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.2)", position: "sticky", top: 0, zIndex: 100 },
    card: { background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "28px" },
  };

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <div style={{ fontSize: "18px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>⬡ HotelAI Admin</div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>🛡️ Admin Panel</div>
          <button onClick={() => navigate("/analytics")} style={{ padding: "8px 18px", background: "rgba(124,58,237,0.1)", color: "#a855f7", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontFamily: "'Space Grotesk', sans-serif" }}>📊 Analytics</button>
         <button onClick={exportPDF} style={{ padding: "8px 18px", background: "rgba(52,211,153,0.1)", color: "#34d399", border: "1px solid rgba(52,211,153,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontFamily: "'Space Grotesk', sans-serif" }}>📄 Export PDF</button>
          <button onClick={logout} style={{ padding: "8px 18px", background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontFamily: "'Space Grotesk', sans-serif" }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>

        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "800", marginBottom: "8px" }}>
            <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Admin</span> Dashboard
          </h1>
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px" }}>Manage all guest complaints from here</p>
        </div>

        {/* STAFF CARDS */}
        <div style={{ ...s.card, marginBottom: "24px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "16px" }}>👷 Staff Members</h2>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {STAFF_LIST.map(staff => (
              <div key={staff.id} style={{ padding: "12px 16px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "20px" }}>{staff.emoji}</span>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: "600" }}>{staff.name}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>{staff.role}</div>
                </div>
                <div style={{ marginLeft: "8px", padding: "2px 8px", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: "20px", fontSize: "10px", color: "#34d399" }}>
                  {complaints.filter(c => c.assignedTo === staff.name).length} tasks
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* STATS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px", marginBottom: "32px" }}>
          {[
            ["📋", "Total", complaints.length, "#a855f7"],
            ["⏳", "Pending", complaints.filter(c => c.status === "pending").length, "#fbbf24"],
            ["🔄", "In Progress", complaints.filter(c => c.status === "in-progress").length, "#60a5fa"],
            ["✅", "Resolved", complaints.filter(c => c.status === "resolved").length, "#34d399"],
            ["🏨", "Rooms", [...new Set(complaints.map(c => c.room))].length, "#a78bfa"],
          ].map(([icon, label, count, color]) => (
            <div key={label} style={{ ...s.card, textAlign: "center" }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>{icon}</div>
              <div style={{ fontSize: "28px", fontWeight: "800", color }}>{count}</div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", marginTop: "4px" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* FILTERS */}
        <div style={{ ...s.card, marginBottom: "24px" }}>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
            <input
              placeholder="🔍 Search by name, room or issue..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: "200px", padding: "11px 16px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "10px", color: "white", fontSize: "14px", outline: "none", fontFamily: "'Space Grotesk', sans-serif" }}
            />
            {["all", "pending", "in-progress", "resolved"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: "10px 20px", background: filter === f ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "rgba(124,58,237,0.08)", color: "white", border: filter === f ? "none" : "1px solid rgba(124,58,237,0.2)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontFamily: "'Space Grotesk', sans-serif", textTransform: "capitalize", fontWeight: filter === f ? "600" : "400" }}>{f}</button>
            ))}
          </div>
        </div>

        {/* COMPLAINTS */}
        <div style={s.card}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "20px" }}>📋 All Complaints ({filtered.length})</h2>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎉</div>
              <div>No complaints found!</div>
            </div>
          ) : (
            filtered.map(c => (
              <div key={c._id} style={{ padding: "18px", background: "rgba(124,58,237,0.04)", border: "1px solid rgba(124,58,237,0.12)", borderRadius: "12px", marginBottom: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "14px", fontWeight: "600" }}>{c.name}</span>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>Room {c.room}</span>
                      <span style={{ padding: "2px 10px", background: `${categoryColors[c.category] || "#94a3b8"}20`, border: `1px solid ${categoryColors[c.category] || "#94a3b8"}40`, borderRadius: "20px", fontSize: "11px", color: categoryColors[c.category] || "#94a3b8" }}>{c.category}</span>
                      <span style={{ padding: "2px 10px", background: `${statusColors[c.status] || "#fbbf24"}20`, border: `1px solid ${statusColors[c.status] || "#fbbf24"}40`, borderRadius: "20px", fontSize: "11px", color: statusColors[c.status] || "#fbbf24" }}>{c.status}</span>
                      {c.priority && <span style={{ padding: "2px 10px", background: c.priority === "urgent" ? "rgba(248,113,113,0.1)" : c.priority === "low" ? "rgba(52,211,153,0.1)" : "rgba(251,191,36,0.1)", border: `1px solid ${c.priority === "urgent" ? "rgba(248,113,113,0.3)" : c.priority === "low" ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.3)"}`, borderRadius: "20px", fontSize: "11px", color: c.priority === "urgent" ? "#f87171" : c.priority === "low" ? "#34d399" : "#fbbf24" }}>{c.priority === "urgent" ? "🚨 Urgent" : c.priority === "low" ? "🟢 Low" : "🟡 Normal"}</span>}
                    </div>
                    <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", marginBottom: "6px" }}>{c.issue}</div>
                    {c.assignedTo && <div style={{ fontSize: "12px", color: "#a855f7" }}>👷 Assigned to: {c.assignedTo}</div>}
                    <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "4px" }}>{new Date(c.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {c.status !== "resolved" && (
                      <button onClick={() => resolve(c._id)} style={{ padding: "8px 16px", background: "rgba(52,211,153,0.1)", color: "#34d399", border: "1px solid rgba(52,211,153,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontFamily: "'Space Grotesk', sans-serif", fontWeight: "600" }}>✓ Resolve</button>
                    )}
                    <div style={{ position: "relative" }}>
                      <button onClick={() => setAssigningId(assigningId === c._id ? null : c._id)} style={{ padding: "8px 16px", background: "rgba(124,58,237,0.1)", color: "#a855f7", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontFamily: "'Space Grotesk', sans-serif", fontWeight: "600" }}>👷 Assign</button>
                      {assigningId === c._id && (
                        <div style={{ position: "absolute", top: "40px", right: "0", background: "#0f0f1a", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "12px", padding: "8px", zIndex: 100, minWidth: "180px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
                          {STAFF_LIST.map(staff => (
                            <div key={staff.id} onClick={() => assignStaff(c._id, staff.name)} style={{ padding: "10px 12px", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}
                              onMouseEnter={e => e.currentTarget.style.background = "rgba(124,58,237,0.15)"}
                              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                              <span>{staff.emoji}</span>
                              <div>
                                <div style={{ fontWeight: "600" }}>{staff.name}</div>
                                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>{staff.role}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <button onClick={() => remove(c._id)} style={{ padding: "8px 16px", background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontFamily: "'Space Grotesk', sans-serif", fontWeight: "600" }}>✕ Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Admin;