import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "../styles/dashboard.css";

const CATEGORIES = [
  { key: "mini", label: "Mini" },
  { key: "sedan", label: "Sedan" },
  { key: "suv", label: "SUV" },
  { key: "premium", label: "Premium" },
];

// Deterministic pseudo-geocoding so the demo works without a maps API key:
// turns an address string into stable lat/lng near a base city point.
const fakeGeocode = (address, seedOffset = 0) => {
  let hash = seedOffset;
  for (let i = 0; i < address.length; i++) hash = (hash * 31 + address.charCodeAt(i)) % 10000;
  const lat = 12.9716 + ((hash % 200) - 100) / 2000;
  const lng = 77.5946 + ((hash % 300) - 150) / 2000;
  return { address, lat, lng };
};

const Dashboard = () => {
  const { profile } = useAuth();
  const [tab, setTab] = useState("book");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [category, setCategory] = useState("mini");
  const [estimate, setEstimate] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [booking, setBooking] = useState(false);
  const [activeRide, setActiveRide] = useState(null);
  const [history, setHistory] = useState([]);
  const [payMethod, setPayMethod] = useState("card");
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    try {
      const { data } = await api.get("/rides/history");
      setHistory(data);
    } catch (e) { /* silent for demo */ }
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  // Poll the active ride for live status/tracking updates
  useEffect(() => {
    if (!activeRide || ["completed", "cancelled"].includes(activeRide.status)) return;
    const interval = setInterval(async () => {
      try {
        const { data } = await api.get(`/rides/${activeRide._id}`);
        setActiveRide(data);
      } catch (e) { /* ride may not exist without a live backend */ }
    }, 4000);
    return () => clearInterval(interval);
  }, [activeRide]);

  const handleEstimate = async (e) => {
    e.preventDefault();
    setError("");
    if (!pickup || !dropoff) return;
    setEstimating(true);
    try {
      const p = fakeGeocode(pickup, 1);
      const d = fakeGeocode(dropoff, 2);
      const { data } = await api.post("/rides/estimate", {
        pickup: p, dropoff: d, cabCategory: category,
      });
      setEstimate({ ...data, pickup: p, dropoff: d });
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server. Is the API running?");
    } finally {
      setEstimating(false);
    }
  };

  const handleBook = async () => {
    if (!estimate) return;
    setBooking(true);
    setError("");
    try {
      const { data } = await api.post("/rides", {
        pickup: estimate.pickup,
        dropoff: estimate.dropoff,
        cabCategory: category,
      });
      setActiveRide(data);
      setTab("track");
      setEstimate(null);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed. Is the API running?");
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async () => {
    if (!activeRide) return;
    const { data } = await api.patch(`/rides/${activeRide._id}/status`, { status: "cancelled" });
    setActiveRide(data);
    loadHistory();
  };

  const handlePay = async () => {
    if (!activeRide) return;
    setError("");
    try {
      const { data } = await api.post("/payments", { rideId: activeRide._id, method: payMethod });
      setReceipt(data);
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || "Payment failed.");
    }
  };

  const statusLabel = {
    requested: "Finding a driver…",
    accepted: "Driver on the way",
    arriving: "Driver arriving",
    in_progress: "Trip in progress",
    completed: "Trip completed",
    cancelled: "Cancelled",
  };

  return (
    <div className="dash">
      <div className="container dash-inner">
        <aside className="dash-side">
          <h2 className="dash-hi">Hi, {profile?.name?.split(" ")[0] || "there"} 👋</h2>
          <nav className="dash-tabs">
            <button className={tab === "book" ? "active" : ""} onClick={() => setTab("book")}>Book a ride</button>
            <button className={tab === "track" ? "active" : ""} onClick={() => setTab("track")}>Track ride</button>
            <button className={tab === "history" ? "active" : ""} onClick={() => setTab("history")}>History</button>
            <button className={tab === "payment" ? "active" : ""} onClick={() => setTab("payment")}>Payment</button>
          </nav>
        </aside>

        <main className="dash-main">
          {error && <div className="auth-error">{error}</div>}

          {tab === "book" && (
            <div className="card">
              <h3 className="dash-card-title">Where to?</h3>
              <form onSubmit={handleEstimate} className="book-form">
                <div className="route-line" style={{ paddingTop: 12 }}>
                  <span className="pin pickup" />
                  <span className="dash" />
                  <span className="pin dropoff" />
                </div>
                <div className="book-inputs">
                  <input placeholder="Pickup address" value={pickup} onChange={(e) => setPickup(e.target.value)} required />
                  <input placeholder="Drop-off address" value={dropoff} onChange={(e) => setDropoff(e.target.value)} required />
                </div>
              </form>

              <div className="cab-toggle">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    className={category === c.key ? "active" : ""}
                    onClick={() => setCategory(c.key)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <button className="btn btn-ghost" onClick={handleEstimate} disabled={estimating}>
                {estimating ? "Calculating…" : "Get fare estimate"}
              </button>

              {estimate && (
                <div className="estimate-box">
                  <div>
                    <span className="badge badge-muted">{estimate.distanceKm} km</span>
                    <span className="mono estimate-fare">₹{estimate.estimatedFare}</span>
                  </div>
                  <button className="btn btn-primary" onClick={handleBook} disabled={booking}>
                    {booking ? "Booking…" : "Confirm booking"}
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === "track" && (
            <div className="card">
              <h3 className="dash-card-title">Live tracking</h3>
              {!activeRide ? (
                <p>No active ride yet. Book one to see it tracked here.</p>
              ) : (
                <div className="track-panel">
                  <div className="track-status">
                    <span className={`badge ${activeRide.status === "completed" ? "badge-teal" : activeRide.status === "cancelled" ? "badge-danger" : "badge-yellow"}`}>
                      {statusLabel[activeRide.status]}
                    </span>
                    {activeRide.otp && activeRide.status === "requested" && (
                      <span className="mono otp">OTP {activeRide.otp}</span>
                    )}
                  </div>

                  <div className="trip-map" style={{ marginTop: 18 }}>
                    <div className={`route-line ${["accepted","arriving","in_progress"].includes(activeRide.status) ? "live" : ""}`}>
                      <span className="pin pickup" />
                      <span className="dash" />
                      <span className="pin dropoff" />
                    </div>
                    <div className="trip-labels">
                      <div><strong>{activeRide.pickup.address}</strong><p>Pickup</p></div>
                      <div><strong>{activeRide.dropoff.address}</strong><p>Drop-off · {activeRide.distanceKm} km</p></div>
                    </div>
                  </div>

                  <div className="estimate-box" style={{ marginTop: 18 }}>
                    <span className="mono estimate-fare">₹{activeRide.finalFare || activeRide.estimatedFare}</span>
                    {!["completed", "cancelled"].includes(activeRide.status) && (
                      <button className="btn btn-danger" onClick={handleCancel}>Cancel ride</button>
                    )}
                    {activeRide.status === "completed" && (
                      <button className="btn btn-primary" onClick={() => setTab("payment")}>Pay now</button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "payment" && (
            <div className="card">
              <h3 className="dash-card-title">Pay for your ride</h3>
              {!activeRide || activeRide.status !== "completed" ? (
                <p>Complete a ride to make a payment here.</p>
              ) : receipt ? (
                <div className="receipt">
                  <span className="badge badge-teal">Payment successful</span>
                  <p className="receipt-id mono">{receipt.receiptId}</p>
                  <div className="receipt-row"><span>Amount</span><strong className="mono">₹{receipt.amount}</strong></div>
                  <div className="receipt-row"><span>Method</span><strong>{receipt.method.toUpperCase()}</strong></div>
                </div>
              ) : (
                <>
                  <div className="pay-methods">
                    {["card", "upi", "wallet", "cash"].map((m) => (
                      <button key={m} className={payMethod === m ? "active" : ""} onClick={() => setPayMethod(m)}>
                        {m.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <div className="estimate-box">
                    <span className="mono estimate-fare">₹{activeRide.finalFare || activeRide.estimatedFare}</span>
                    <button className="btn btn-primary" onClick={handlePay}>Pay now</button>
                  </div>
                </>
              )}
            </div>
          )}

          {tab === "history" && (
            <div className="card">
              <h3 className="dash-card-title">Ride history</h3>
              {history.length === 0 ? (
                <p>No rides yet — your booked trips will show up here.</p>
              ) : (
                <div className="history-list">
                  {history.map((r) => (
                    <div className="history-row" key={r._id}>
                      <div className="route-line">
                        <span className="pin pickup" />
                        <span className="dash" />
                        <span className="pin dropoff" />
                      </div>
                      <div className="history-detail">
                        <strong>{r.pickup.address} → {r.dropoff.address}</strong>
                        <p>{new Date(r.createdAt).toLocaleString()} · {r.distanceKm} km</p>
                      </div>
                      <div className="history-meta">
                        <span className="mono">₹{r.finalFare || r.estimatedFare}</span>
                        <span className={`badge ${r.status === "completed" ? "badge-teal" : r.status === "cancelled" ? "badge-danger" : "badge-muted"}`}>
                          {r.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
