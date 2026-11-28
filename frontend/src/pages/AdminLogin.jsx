import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Shield,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ParticleBackground from "../components/ParticleBackground";
import "./Home.css";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [securityKey, setSecurityKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showSecurityKey, setShowSecurityKey] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldsEnabled, setFieldsEnabled] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const pinRef = useRef(null);

  // Defeat autofill: keep fields disabled for a tick, then enable with blank values
  useEffect(() => {
    const t = setTimeout(() => {
      setFieldsEnabled(true);
      // Force-clear any browser-injected values
      if (emailRef.current) emailRef.current.value = "";
      if (passwordRef.current) passwordRef.current.value = "";
      if (pinRef.current) pinRef.current.value = "";
      setEmail("");
      setPassword("");
      setSecurityKey("");
    }, 100);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both admin email and password.");
      return;
    }

    if (!securityKey.trim()) {
      setError("Master Security PIN is required for administrator authorization.");
      return;
    }

    setLoading(true);
    try {
      const user = await login(
        email.trim().toLowerCase(),
        password.trim(),
        securityKey.trim()
      );

      if (user.role !== "admin") {
        setError("Access Denied: This account is not authorized as an Administrator.");
        return;
      }
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      if (!err.response) {
        setError("Cannot connect to Backend server. Please verify your backend terminal is running.");
      } else {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.msg ||
          "Authentication failed. Please verify your administrator credentials.";
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modern-auth-wrapper" style={{
      background: "radial-gradient(circle at top right, #311042 0%, #090d16 100%)"
    }}>
      {/* Interactive Canvas Constellation Particles */}
      <ParticleBackground />

      {/* Decorative animated background elements */}
      <div className="auth-bg-orb-3" style={{ background: "radial-gradient(circle, rgba(239, 68, 68, 0.2) 0%, transparent 70%)" }}></div>
      <div className="auth-floating-shape auth-shape-1" style={{ borderColor: "rgba(239, 68, 68, 0.15)" }}></div>
      <div className="auth-floating-shape auth-shape-2" style={{ borderColor: "rgba(239, 68, 68, 0.15)" }}></div>
      <div className="auth-floating-shape auth-shape-3" style={{ borderColor: "rgba(239, 68, 68, 0.15)" }}></div>

      <div className="cyber-card-container admin-active" style={{ maxWidth: "480px", width: "100%", zIndex: 10 }}>
        <div className="modern-auth-card" style={{
          width: "100%",
          borderColor: "rgba(239, 68, 68, 0.3)",
          boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 50px rgba(239, 68, 68, 0.15)"
        }}>
          {/* Top Back Link */}
          <div style={{ marginBottom: "20px" }}>
            <Link to="/" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "13px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <ArrowLeft size={14} /> Back to StudentHub
            </Link>
          </div>

          {/* Header Block */}
          <div className="auth-header-block">
            <div style={{
              width: "56px",
              height: "56px",
              background: "linear-gradient(135deg, #ef4444, #b91c1c)",
              borderRadius: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px auto",
              boxShadow: "0 10px 25px rgba(239, 68, 68, 0.4)"
            }}>
              <Shield size={28} color="#fff" />
            </div>

            <h2 style={{ fontSize: "26px", fontWeight: "800", color: "#fff" }}>
              Admin Control Center
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "13.5px" }}>
              256-Bit Encrypted Administrator Gateway
            </p>
          </div>

          {error && (
            <div className="auth-alert error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="modern-form" autoComplete="off">
            {/* Honeypot fields — absorb browser autofill away from real inputs */}
            <input type="text"     name="username"    style={{ display: "none" }} tabIndex="-1" aria-hidden="true" />
            <input type="email"    name="email"       style={{ display: "none" }} tabIndex="-1" aria-hidden="true" />
            <input type="password" name="password"    style={{ display: "none" }} tabIndex="-1" aria-hidden="true" />

            <div className="form-field-group">
              <label>Admin Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  ref={emailRef}
                  type="text"
                  name="adm_x_id"
                  className="modern-input"
                  placeholder="name@studenthub.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!fieldsEnabled}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  required
                />
              </div>
            </div>

            <div className="form-field-group">
              <label>Admin Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  ref={passwordRef}
                  type={showPassword ? "text" : "password"}
                  name="adm_x_pw"
                  className="modern-input"
                  style={{ paddingRight: "44px" }}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={!fieldsEnabled}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-field-group">
              <label>Master Security Passcode (PIN)</label>
              <div className="input-with-icon">
                <KeyRound size={18} className="input-icon" />
                <input
                  ref={pinRef}
                  type={showSecurityKey ? "text" : "password"}
                  name="adm_x_pin"
                  className="modern-input"
                  style={{ paddingRight: "44px", letterSpacing: showSecurityKey ? "normal" : "3px" }}
                  placeholder="••••••"
                  value={securityKey}
                  onChange={(e) => setSecurityKey(e.target.value)}
                  maxLength={12}
                  disabled={!fieldsEnabled}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowSecurityKey(!showSecurityKey)}
                  aria-label="Toggle security key visibility"
                >
                  {showSecurityKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              style={{
                background: "linear-gradient(135deg, #ef4444, #b91c1c)",
                boxShadow: "0 8px 24px rgba(239, 68, 68, 0.35)",
                marginTop: "10px"
              }}
              disabled={loading}
            >
              {loading ? "Verifying Authorization..." : "Authorize & Enter Portal"}
              <ArrowRight size={18} />
            </button>
          </form>

          {/* Secure Audit Notice */}
          <div style={{
            marginTop: "22px",
            padding: "12px 14px",
            background: "rgba(255, 255, 255, 0.02)",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "12px",
            fontSize: "12px",
            color: "#64748b",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <ShieldCheck size={16} color="#ef4444" style={{ flexShrink: 0 }} />
            <span>Restricted system. All authentication attempts are encrypted and monitored.</span>
          </div>

          <p className="auth-switch-link" style={{ marginTop: "18px" }}>
            Are you a student?
            <Link to="/login" style={{ color: "#38bdf8" }}>Go to Student Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
