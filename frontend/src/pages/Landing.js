import { Link } from "react-router-dom";
import "../styles/landing.css";

const categories = [
  { key: "mini", label: "Mini", desc: "Budget rides for one or two", base: 40, perKm: 12 },
  { key: "sedan", label: "Sedan", desc: "Comfortable, room for four", base: 60, perKm: 16 },
  { key: "suv", label: "SUV", desc: "Extra space, up to six", base: 90, perKm: 22 },
  { key: "premium", label: "Premium", desc: "Top-rated drivers, luxury cars", base: 130, perKm: 32 },
];

const steps = [
  { n: "Pickup", d: "Drop a pin or type your address — Ucab finds cabs already near you." },
  { n: "Match", d: "A verified nearby driver accepts, and you see their plate, name, and ETA." },
  { n: "Track", d: "Watch the route update live from pickup to drop-off, meter running." },
  { n: "Arrive", d: "Pay with card, UPI, or wallet, and get a receipt instantly." },
];

const Landing = () => {
  return (
    <div className="landing">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="badge badge-yellow">Now live in your city</span>
            <h1>
              Book the ride.
              <br />
              Watch it come.
            </h1>
            <p className="hero-sub">
              Ucab connects you to nearby drivers in seconds, shows the fare before you
              book, and tracks the whole trip — pickup to drop-off — on one live map.
            </p>
            <div className="hero-cta">
              <Link to="/register" className="btn btn-primary">Book your first ride</Link>
              <Link to="/driver/register" className="btn btn-ghost">Drive with Ucab</Link>
            </div>
            <div className="hero-stats">
              <div><strong>4.9★</strong><span>average rating</span></div>
              <div><strong>6 min</strong><span>average pickup</span></div>
              <div><strong>24/7</strong><span>ride support</span></div>
            </div>
          </div>

          <div className="hero-visual card">
            <div className="meter-row">
              <span className="badge badge-teal">● Live</span>
              <span className="mono meter-fare">₹186.00</span>
            </div>
            <div className="trip-map">
              <div className="route-line live">
                <span className="pin pickup" />
                <span className="dash" />
                <span className="pin dropoff" />
              </div>
              <div className="trip-labels">
                <div>
                  <strong>MG Road Metro</strong>
                  <p>Pickup · 2 min away</p>
                </div>
                <div>
                  <strong>Kempegowda Airport</strong>
                  <p>Drop-off · ETA 32 min</p>
                </div>
              </div>
            </div>
            <div className="driver-chip">
              <div className="driver-avatar">TL</div>
              <div>
                <strong>Tirumala L.</strong>
                <p>Sedan · KA-01-AB-4471</p>
              </div>
              <span className="badge badge-muted">4.8 ★</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">From tap to arrival</h2>
          <div className="steps">
            {steps.map((s, i) => (
              <div className="step" key={s.n}>
                <div className="route-line">
                  <span className={`pin ${i === 0 ? "pickup" : i === steps.length - 1 ? "dropoff" : ""}`}
                        style={i !== 0 && i !== steps.length - 1 ? { background: "var(--text-low)" } : {}} />
                  {i < steps.length - 1 && <span className="dash" />}
                </div>
                <div>
                  <h3>{s.n}</h3>
                  <p>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">Pick your ride</h2>
          <p className="section-sub">Transparent, upfront fares — base fare plus distance, no surprises.</p>
          <div className="cab-grid">
            {categories.map((c) => (
              <div className="cab-card card" key={c.key}>
                <span className="badge badge-yellow">{c.label}</span>
                <p className="cab-desc">{c.desc}</p>
                <div className="cab-fare">
                  <span className="mono">₹{c.base}</span>
                  <span className="cab-fare-unit">base + ₹{c.perKm}/km</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} Ucab. Built on the MERN stack.</span>
          <div className="footer-links">
            <Link to="/register">Ride</Link>
            <Link to="/driver/register">Drive</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
