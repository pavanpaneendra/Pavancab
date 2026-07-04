import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

const Register = () => {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerUser(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="route-line" style={{ margin: "0 auto 18px" }}>
          <span className="pin pickup" />
        </div>
        <h1 className="auth-title">Create your rider account</h1>
        <p className="auth-sub">Book cabs, track them live, and pay in a tap.</p>

        <div className="auth-toggle">
          <Link to="/register" className="active">Rider</Link>
          <Link to="/driver/register">Driver</Link>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Full name
            <input name="name" required placeholder="Jane Doe" value={form.name} onChange={handleChange} />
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
          <button className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
