import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, getDocs, query, where, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase";

const ROOMS = [
  { id: 1, number: "101", type: "Standard", price: 1500, floor: 1, amenities: ["WiFi", "AC", "TV"], image: "🛏️" },
  { id: 2, number: "102", type: "Standard", price: 1500, floor: 1, amenities: ["WiFi", "AC", "TV"], image: "🛏️" },
  { id: 3, number: "201", type: "Deluxe", price: 2500, floor: 2, amenities: ["WiFi", "AC", "TV", "Mini Bar"], image: "🛋️" },
  { id: 4, number: "202", type: "Deluxe", price: 2500, floor: 2, amenities: ["WiFi", "AC", "TV", "Mini Bar"], image: "🛋️" },
  { id: 5, number: "301", type: "Suite", price: 5000, floor: 3, amenities: ["WiFi", "AC", "TV", "Mini Bar", "Jacuzzi"], image: "👑" },
  { id: 6, number: "302", type: "Suite", price: 5000, floor: 3, amenities: ["WiFi", "AC", "TV", "Mini Bar", "Jacuzzi"], image: "👑" },
  { id: 7, number: "401", type: "Presidential", price: 10000, floor: 4, amenities: ["WiFi", "AC", "TV", "Mini Bar", "Jacuzzi", "Butler"], image: "🏰" },
];

function RoomBooking() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("all");

  const user = JSON.parse(localStorage.getItem("hotelai_user") || "{}");

  useEffect(() => {
    if (!user.email) { navigate("/login"); return; }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const q = query(collection(db, "bookings"), where("userEmail", "==", user.email));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
    } catch (err) {
      console.log("Error fetching bookings", err);
    }
  };

  const handleBooking = async () => {
    if (!selectedRoom || !checkIn || !checkOut) {
      alert("Please select room and dates!");
      return;
    }
    if (new Date(checkIn) >= new Date(checkOut)) {
      alert("Check-out must be after check-in!");
      return;
    }
    setLoading(true);
    try {
      const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
      const totalPrice = nights * selectedRoom.price;
      await addDoc(collection(db, "bookings"), {
        userEmail: user.email,
        userName: user.name,
        roomNumber: selectedRoom.number,
        roomType: selectedRoom.type,
        checkIn,
        checkOut,
        nights,
        totalPrice,
        status: "confirmed",
        createdAt: new Date(),
      });
      setSuccess(`✅ Room ${selectedRoom.number} booked successfully for ${nights} nights!`);
      setSelectedRoom(null);
      setCheckIn("");
      setCheckOut("");
      setTimeout(() => setSuccess(""), 4000);
      fetchBookings();
    } catch (err) {
      alert("Booking failed! Try again.");
    }
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem("hotelai_user");
    navigate("/");
  };

  const typeColors = {
    Standard: "#60a5fa",
    Deluxe: "#a855f7",
    Suite: "#fbbf24",
    Presidential: "#f87171",
  };

  const filteredRooms = filter === "all" ? ROOMS : ROOMS.filter(r => r.type === filter);

  const s = {
    page: { minHeight: "100vh", background: "#050508", color: "white", fontFamily: "'Space Grotesk', sans-serif" },
    nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 40px", background: "rgba(5,5,8,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.2)", position: "sticky", top: 0, zIndex: 100, flexWrap: "wrap", gap: "10px" },
    card: { background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "24px" },
  };

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <div style={{ fontSize: "18px", fontWeight: "800", background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>⬡ HotelAI Rooms</div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={() => navigate("/guest")} style={{ padding: "8px 18px", background: "rgba(124,58,237,0.1)", color: "white", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>← Dashboard</button>
          <button onClick={logout} style={{ padding: "8px 18px", background: "rgba(248,113,113,0.1)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>

        {/* HEADER */}
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "800", marginBottom: "8px" }}>
            🏨 <span style={{ background: "linear-gradient(135deg,#a855f7,#d8b4fe)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Room</span> Booking
          </h1>
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px" }}>Welcome {user.name}! Browse and book your perfect room.</p>
        </div>

        {/* FILTERS */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
          {["all", "Standard", "Deluxe", "Suite", "Presidential"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: "10px 20px", background: filter === f ? "linear-gradient(135deg,#7c3aed,#a855f7)" : "rgba(124,58,237,0.08)", color: "white", border: filter === f ? "none" : "1px solid rgba(124,58,237,0.2)", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: filter === f ? "600" : "400" }}>{f === "all" ? "All Rooms" : f}</button>
          ))}
        </div>

        {/* ROOMS GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "32px" }}>
          {filteredRooms.map(room => (
            <div key={room.id} onClick={() => setSelectedRoom(selectedRoom?.id === room.id ? null : room)} style={{ ...s.card, cursor: "pointer", border: selectedRoom?.id === room.id ? "2px solid #a855f7" : "1px solid rgba(124,58,237,0.2)", transition: "all 0.3s", transform: selectedRoom?.id === room.id ? "scale(1.02)" : "scale(1)" }}>
              <div style={{ fontSize: "48px", textAlign: "center", marginBottom: "16px" }}>{room.image}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <h3 style={{ fontSize: "18px", fontWeight: "700", margin: 0 }}>Room {room.number}</h3>
                <span style={{ padding: "4px 12px", background: `${typeColors[room.type]}20`, border: `1px solid ${typeColors[room.type]}40`, borderRadius: "20px", fontSize: "12px", color: typeColors[room.type] }}>{room.type}</span>
              </div>
              <div style={{ fontSize: "22px", fontWeight: "800", color: "#a855f7", marginBottom: "12px" }}>₹{room.price.toLocaleString()}<span style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", fontWeight: "400" }}>/night</span></div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {room.amenities.map(a => (
                  <span key={a} style={{ padding: "3px 10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px", fontSize: "11px", color: "rgba(255,255,255,0.6)" }}>{a}</span>
                ))}
              </div>
              {selectedRoom?.id === room.id && (
                <div style={{ marginTop: "12px", padding: "8px 12px", background: "rgba(124,58,237,0.2)", borderRadius: "8px", fontSize: "12px", color: "#a855f7", textAlign: "center" }}>✓ Selected</div>
              )}
            </div>
          ))}
        </div>

        {/* BOOKING FORM */}
        {selectedRoom && (
          <div style={{ ...s.card, marginBottom: "32px", border: "1px solid rgba(124,58,237,0.4)" }}>
            <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "20px" }}>📅 Book Room {selectedRoom.number} - {selectedRoom.type}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Check-in Date</label>
                <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} min={new Date().toISOString().split("T")[0]} style={{ width: "100%", padding: "12px 16px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "10px", color: "white", fontSize: "14px", outline: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", color: "rgba(255,255,255,0.7)", fontSize: "13px" }}>Check-out Date</label>
                <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} min={checkIn || new Date().toISOString().split("T")[0]} style={{ width: "100%", padding: "12px 16px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "10px", color: "white", fontSize: "14px", outline: "none", boxSizing: "border-box" }} />
              </div>
            </div>
            {checkIn && checkOut && new Date(checkOut) > new Date(checkIn) && (
              <div style={{ padding: "12px 16px", background: "rgba(124,58,237,0.1)", borderRadius: "10px", marginBottom: "16px", fontSize: "14px" }}>
                💰 Total: <strong style={{ color: "#a855f7" }}>₹{(Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) * selectedRoom.price).toLocaleString()}</strong> for <strong>{Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))}</strong> nights
              </div>
            )}
            {success && <div style={{ color: "#34d399", fontSize: "13px", marginBottom: "12px" }}>{success}</div>}
            <button onClick={handleBooking} disabled={loading} style={{ padding: "13px 32px", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "14px", fontWeight: "600", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Booking..." : "Confirm Booking →"}
            </button>
          </div>
        )}

        {/* MY BOOKINGS */}
        <div style={s.card}>
          <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "20px" }}>📋 My Bookings</h2>
          {bookings.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>🏨</div>
              <div>No bookings yet! Book your first room above.</div>
            </div>
          ) : (
            bookings.map(b => (
              <div key={b.id} style={{ padding: "16px", background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.15)", borderRadius: "12px", marginBottom: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: "600", marginBottom: "4px" }}>Room {b.roomNumber} - {b.roomType}</div>
                    <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>📅 {b.checkIn} → {b.checkOut} ({b.nights} nights)</div>
                    <div style={{ fontSize: "13px", color: "#a855f7", marginTop: "4px" }}>💰 ₹{b.totalPrice?.toLocaleString()}</div>
                  </div>
                  <span style={{ padding: "4px 12px", background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: "20px", fontSize: "12px", color: "#34d399", height: "fit-content" }}>✅ {b.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default RoomBooking;