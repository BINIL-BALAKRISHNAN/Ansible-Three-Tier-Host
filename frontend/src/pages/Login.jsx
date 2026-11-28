import React, { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ParticleBackground from "../components/ParticleBackground";
import AuthMascot from "../components/AuthMascot";
import TechCoderAnimation from "../components/TechCoderAnimation";
import "./Home.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldsEnabled, setFieldsEnabled] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  // Defeat browser autofill: fields start disabled, then get enabled blank after mount
  useEffect(() => {
    const t = setTimeout(() => {
      setFieldsEnabled(true);
      if (emailRef.current)    emailRef.current.value = "";
      if (passwordRef.current) passwordRef.current.value = "";
      setEmail("");
      setPassword("");
    }, 100);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      // Seamless redirection: If admin logs in, redirect to admin dashboard, else student dashboard
      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.msg ||
        "Invalid email or password. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modern-auth-wrapper">
      {/* Interactive Canvas Constellation Particles */}
      <ParticleBackground />

      {/* Decorative floating ambient elements */}
      <div className="auth-bg-orb-3"></div>
      <div className="auth-floating-shape auth-shape-1"></div>
      <div className="auth-floating-shape auth-shape-2"></div>
      <div className="auth-floating-shape auth-shape-3"></div>

      <div className="auth-split-container">
        {/* Left Side: Animated Tech Developer Working at Computer Scene */}
        <TechCoderAnimation />

        {/* Right Side: Ultra-Modern Cyber Sign-In Card with Interactive Mascot */}
        <div className="cyber-card-container">
          <div className="modern-auth-card" style={{ maxWidth: "460px" }}>
            {/* Interactive Robot Mascot Animation */}
            <AuthMascot
              isEmailFocused={isEmailFocused}
              isPasswordFocused={isPasswordFocused}
              showPassword={showPassword}
              isLoading={loading}
            />

            {/* Brand header */}
            <div className="auth-header-block" style={{ marginBottom: "22px" }}>
              <h2>Welcome Back</h2>
              <p>Sign in with your email to access your learning classroom</p>
            </div>

            {error && (
              <div className="auth-alert error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="modern-form" autoComplete="off">
              {/* Honeypot fields — absorb browser autofill */}
              <input type="text"     name="username" style={{ display:"none" }} tabIndex="-1" aria-hidden="true" />
              <input type="email"    name="email"    style={{ display:"none" }} tabIndex="-1" aria-hidden="true" />
              <input type="password" name="password" style={{ display:"none" }} tabIndex="-1" aria-hidden="true" />

              <div className="form-field-group">
                <label>Email Address</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input
                    ref={emailRef}
                    type="text"
                    name="login_x_id"
                    className="modern-input"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => { setIsEmailFocused(true); setIsPasswordFocused(false); }}
                    onBlur={() => setIsEmailFocused(false)}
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
                <label>Password</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input
                    ref={passwordRef}
                    type={showPassword ? "text" : "password"}
                    name="login_x_pw"
                    className="modern-input"
                    style={{ paddingRight: "44px" }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => { setIsPasswordFocused(true); setIsEmailFocused(false); }}
                    onBlur={() => setIsPasswordFocused(false)}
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

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Authenticating..." : "Sign In to Classroom"}
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="auth-switch-link">
              New to StudentHub?
              <Link to="/register">Create Free Student Account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
