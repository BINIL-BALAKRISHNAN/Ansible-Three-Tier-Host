import { UserCircle, LogOut, Shield, GraduationCap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      {/* Logo / Brand */}
      <div className="search-box">
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "34px", height: "34px",
            background: "linear-gradient(135deg, #6d60f0, #7c6ef7)",
            borderRadius: "10px",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(109,96,240,0.4)"
          }}>
            <GraduationCap size={18} color="#fff" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: "#fff", letterSpacing: "-0.3px" }}>
            StudentHub{" "}
            <span style={{ fontWeight: 400, color: "#454c5e", fontSize: 13 }}>
              · Free Learning Platform
            </span>
          </span>
        </Link>
      </div>

      <div className="navbar-right">
        {/* Admin badge */}
        {isAdmin && (
          <span style={{
            background: "rgba(239,68,68,0.12)",
            color: "#f87171",
            border: "1px solid rgba(239,68,68,0.25)",
            fontSize: "11.5px",
            fontWeight: "800",
            padding: "5px 11px",
            borderRadius: "9999px",
            display: "flex",
            alignItems: "center",
            gap: "5px",
            letterSpacing: "0.5px"
          }}>
            <Shield size={13} /> ADMIN
          </span>
        )}

        {/* User profile chip */}
        <div className="admin-profile">
          <div style={{
            width: "32px", height: "32px",
            background: "linear-gradient(135deg, #6d60f0, #7c6ef7)",
            borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "14px", fontWeight: "800", color: "#fff",
            flexShrink: 0
          }}>
            {(user?.name || "S")[0].toUpperCase()}
          </div>
          <div>
            <strong>{user?.name || "Student"}</strong>
            <small>{user?.role === "admin" ? "Platform Administrator" : "Free Learner"}</small>
          </div>
        </div>

        {/* Logout */}
        <button
          className="icon-button"
          onClick={handleLogout}
          title="Logout"
          style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.2)", background: "rgba(239,68,68,0.08)" }}
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
