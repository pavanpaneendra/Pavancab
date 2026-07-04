import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

const Login = () => {
  const [params] = useSearchParams();
  const asDriver = params.get("as") === "driver";
  const { loginUser, loginDriver } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (asDriver) {
        await loginDriver(form.email, form.password);
        navigate("/driver/dashboard");
      } else {
        await loginUser(form.email, form.password);
        navigate("/dashboard");
      }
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
        <h1 className="auth-title">Welcome back{asDriver ? ", driver" : ""}</h1>
        <p className="auth-sub">Log in to {asDriver ? "start accepting rides" : "book your next ride"}.</p>

        <div className="auth-toggle">
          <Link to="/login" className={!asDriver ? "active" : ""}>Rider</Link>
          <Link to="/login?as=driver" className={asDriver ? "active" : ""}>Driver</Link>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Email
            <input type="email" name="email" required placeholder="you@example.com" value={form.email} onChange={handleChange} />
          </label>
          <label>Password
            <input type="password" name="password" required placeholder="••••••••" value={form.password} onChange={handleChange} />
          </label>
          <button className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="auth-footer">
          New to Ucab? <Link to={asDriver ? "/driver/register" : "/register"}>Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
