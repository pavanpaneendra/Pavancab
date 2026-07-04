import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";

const Navbar = () => {
  const { token, role, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="nav-brand">
          <span className="nav-dot" />
          Ucab
        </Link>

        {!token ? (
          <nav className="nav-links">
            <Link to="/login" className="btn btn-ghost">Log in</Link>
            <Link to="/register" className="btn btn-primary">Get started</Link>
          </nav>
        ) : (
          <nav className="nav-links">
            <span className="badge badge-muted">
              {role === "driver" ? "Driver" : "Rider"} · {profile?.name?.split(" ")[0]}
            </span>
            <Link
              to={role === "driver" ? "/driver/dashboard" : "/dashboard"}
              className="btn btn-ghost"
            >
              Dashboard
            </Link>
            <button className="btn btn-danger" onClick={handleLogout}>
              Log out
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
