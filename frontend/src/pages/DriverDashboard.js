import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "../styles/dashboard.css";

const DriverDashboard = () => {
  const { profile } = useAuth();
  const [available, setAvailable] = useState(profile?.isAvailable || false);
  const [requests, setRequests] = useState([]);
  const [activeRide, setActiveRide] = useState(null);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState("requests");
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      const { data } = await api.get("/rides/requests");
      setRequests(data);
    } catch (e) { /* silent */ }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const { data } = await api.get("/rides/history");
      setHistory(data);
    } catch (e) { /* silent */ }
  }, []);

  useEffect(() => {
    loadHistory();
    const interval = setInterval(() => { if (available && !activeRide) loadRequests(); }, 5000);
    return () => clearInterval(interval);
  }, [available, activeRide, loadRequests, loadHistory]);

  const toggleAvailability = async () => {
    try {
      const { data } = await api.patch("/drivers/availability", { isAvailable: !available });
      setAvailable(data.isAvailable);
      if (!available) loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update availability.");
    }
  };

  const acceptRide = async (id) => {
    try {
      const { data } = await api.patch(`/rides/${id}/accept`);
      setActiveRide(data);
      setTab("active");
    } catch (err) {
      setError(err.response?.data?.message || "Could not accept ride.");
    }
  };

  const advanceStatus = async (status) => {
    if (!activeRide) return;
    try {
      const { data } = await api.patch(`/rides/${activeRide._id}/status`, { status });
      setActiveRide(status === "completed" ? null : data);
      if (status === "completed") { loadHistory(); setTab("requests"); }
    } catch (err) {
      setError(err.response?.data?.message || "Could not update ride.");
    }
  };

  const statusFlow = { accepted: "arriving", arriving: "in_progress", in_progress: "completed" };
  const nextLabel = { accepted: "Mark arriving", arriving: "Start trip", in_progress: "Complete trip" };

  return (
    <div className="dash">
      <div className="container dash-inner">
        <aside className="dash-side">
          <h2 className="dash-hi">Hi, {profile?.name?.split(" ")[0] || "driver"} 🚕</h2>
          <div className="avail-toggle">
            <span>{available ? "Online" : "Offline"}</span>
            <button className={`switch ${available ? "on" : ""}`} onClick={toggleAvailability}>
              <span className="knob" />
            </button>
          </div>
          <nav className="dash-tabs">
            <button className={tab === "requests" ? "active" : ""} onClick={() => setTab("requests")}>Requests</button>
            <button className={tab === "active" ? "active" : ""} onClick={() => setTab("active")}>Active ride</button>
            <button className={tab === "history" ? "active" : ""} onClick={() => setTab("history")}>History</button>
          </nav>
        </aside>

        <main className="dash-main">
          {error && <div className="auth-error">{error}</div>}

          {tab === "requests" && (
            <div className="card">
              <h3 className="dash-card-title">Nearby requests</h3>
              {!available ? (
                <p>Go online to start seeing ride requests.</p>
              ) : requests.length === 0 ? (
                <p>No requests right now — checking every few seconds.</p>
              ) : (
                <div className="history-list">
                  {requests.map((r) => (
                    <div className="history-row" key={r._id}>
                      <div className="route-line"><span className="pin pickup" /><span className="dash" /><span className="pin dropoff" /></div>
                      <div className="history-detail">
                        <strong>{r.pickup.address} → {r.dropoff.address}</strong>
                        <p>{r.distanceKm} km · {r.user?.name}</p>
                      </div>
                      <div className="history-meta">
                        <span className="mono">₹{r.estimatedFare}</span>
                        <button className="btn btn-primary" style={{ padding: "8px 16px" }} onClick={() => acceptRide(r._id)}>Accept</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "active" && (
            <div className="card">
              <h3 className="dash-card-title">Active ride</h3>
              {!activeRide ? (
                <p>No active ride. Accept a request to begin.</p>
              ) : (
                <div className="track-panel">
                  <span className="badge badge-yellow">{activeRide.status.replace("_", " ")}</span>
                  {activeRide.otp && <p style={{ marginTop: 8 }}>Ask rider for OTP: <span className="mono">{activeRide.otp}</span></p>}
                  <div className="trip-map" style={{ marginTop: 18 }}>
                    <div className="route-line live"><span className="pin pickup" /><span className="dash" /><span className="pin dropoff" /></div>
                    <div className="trip-labels">
                      <div><strong>{activeRide.pickup.address}</strong><p>Pickup</p></div>
                      <div><strong>{activeRide.dropoff.address}</strong><p>Drop-off · {activeRide.distanceKm} km</p></div>
                    </div>
                  </div>
                  <div className="estimate-box" style={{ marginTop: 18 }}>
                    <span className="mono estimate-fare">₹{activeRide.estimatedFare}</span>
                    {statusFlow[activeRide.status] && (
                      <button className="btn btn-primary" onClick={() => advanceStatus(statusFlow[activeRide.status])}>
                        {nextLabel[activeRide.status]}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "history" && (
            <div className="card">
              <h3 className="dash-card-title">Completed rides</h3>
              {history.length === 0 ? <p>No completed rides yet.</p> : (
                <div className="history-list">
                  {history.map((r) => (
                    <div className="history-row" key={r._id}>
                      <div className="route-line"><span className="pin pickup" /><span className="dash" /><span className="pin dropoff" /></div>
                      <div className="history-detail">
                        <strong>{r.pickup.address} → {r.dropoff.address}</strong>
                        <p>{new Date(r.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="history-meta">
                        <span className="mono">₹{r.finalFare || r.estimatedFare}</span>
                        <span className="badge badge-teal">{r.status}</span>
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

export default DriverDashboard;
