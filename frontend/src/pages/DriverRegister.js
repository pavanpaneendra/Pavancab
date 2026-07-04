import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

const DriverRegister = () => {
  const { registerDriver } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", licenseNumber: "",
    make: "", model: "", plateNumber: "", color: "", category: "mini",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { make, model, plateNumber, color, category, ...rest } = form;
      await registerDriver({ ...rest, vehicle: { make, model, plateNumber, color, category } });
      navigate("/driver/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card auth-card-wide">
        <div className="route-line" style={{ margin: "0 auto 18px" }}>
          <span className="pin dropoff" />
        </div>
        <h1 className="auth-title">Drive with Ucab</h1>
        <p className="auth-sub">Register your vehicle and start accepting nearby ride requests.</p>

        <div className="auth-toggle">
          <Link to="/register">Rider</Link>
          <Link to="/driver/register" className="active">Driver</Link>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form auth-form-grid">
          <label>Full name
            <input name="name" required placeholder="John Driver" value={form.name} onChange={handleChange} />
          </label>
          <label>Email
            <input type="email" name="email" required placeholder="you@example.com" value={form.email} onChange={handleChange} />
          </label>
          <label>Phone
            <input name="phone" required placeholder="+91 90000 00000" value={form.phone} onChange={handleChange} />
          </label>
          <label>Password
            <input type="password" name="password" required minLength={6} placeholder="At least 6 characters" value={form.password} onChange={handleChange} />
          </label>
          <label>License number
            <input name="licenseNumber" required placeholder="DL-1420110012345" value={form.licenseNumber} onChange={handleChange} />
          </label>
          <label>Cab category
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="mini">Mini</option>
              <option value="sedan">Sedan</option>
              <option value="suv">SUV</option>
              <option value="premium">Premium</option>
            </select>
          </label>
          <label>Vehicle make
            <input name="make" required placeholder="Maruti" value={form.make} onChange={handleChange} />
          </label>
          <label>Vehicle model
            <input name="model" required placeholder="Swift Dzire" value={form.model} onChange={handleChange} />
          </label>
          <label>Plate number
            <input name="plateNumber" required placeholder="KA-01-AB-4471" value={form.plateNumber} onChange={handleChange} />
          </label>
          <label>Color
            <input name="color" placeholder="White" value={form.color} onChange={handleChange} />
          </label>

          <button className="btn btn-primary auth-submit auth-submit-full" disabled={loading}>
            {loading ? "Creating account…" : "Register as driver"}
          </button>
        </form>

        <p className="auth-footer">
          Already registered? <Link to="/login?as=driver">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default DriverRegister;
