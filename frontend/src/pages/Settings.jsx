import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { LogOut, User, GraduationCap, Shield } from "lucide-react";

function Settings() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const isUserAdmin = user?.role === "admin";

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and profile preferences.</p>
        </div>
      </div>

      <section className="content-card" style={{ maxWidth: 480 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <div style={{
            background: isUserAdmin ? "#ef4444" : "#6366f1",
            borderRadius: "50%",
            width: 60,
            height: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            {isUserAdmin ? <Shield size={30} color="white" /> : <GraduationCap size={30} color="white" />}
          </div>
          <div>
            <h2 style={{ margin: 0 }}>{user?.name || "Student"}</h2>
            <p style={{ margin: 0, color: "#64748b" }}>{user?.email || ""}</p>
          </div>
        </div>

        <hr style={{ marginBottom: 24, borderColor: "#e2e8f0" }} />

        <h3 style={{ marginBottom: 12 }}>Account Information</h3>
        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={{ fontWeight: 600, fontSize: 13, color: "#64748b" }}>Name</label>
            <p style={{ marginTop: 2, fontSize: 15 }}>{user?.name || "—"}</p>
          </div>
          <div>
            <label style={{ fontWeight: 600, fontSize: 13, color: "#64748b" }}>Email</label>
            <p style={{ marginTop: 2, fontSize: 15 }}>{user?.email || "—"}</p>
          </div>
          <div>
            <label style={{ fontWeight: 600, fontSize: 13, color: "#64748b" }}>Role</label>
            <p style={{ marginTop: 2, fontSize: 15, fontWeight: "700", color: isUserAdmin ? "#dc2626" : "#2563eb" }}>
              {isUserAdmin ? "🛡️ Administrator" : "🎓 Student / Learner"}
            </p>
          </div>
        </div>

        <hr style={{ margin: "24px 0", borderColor: "#e2e8f0" }} />

        <button
          className="primary-btn"
          style={{ background: "#dc2626", display: "flex", alignItems: "center", gap: 8 }}
          onClick={handleLogout}
        >
          <LogOut size={18} /> Logout
        </button>
      </section>
    </div>
  );
}

export default Settings;
