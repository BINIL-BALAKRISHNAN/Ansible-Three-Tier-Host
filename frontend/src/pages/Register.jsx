import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  User,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import ParticleBackground from "../components/ParticleBackground";
import TechCoderAnimation from "../components/TechCoderAnimation";
import "./Home.css";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Real-time password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { score: 0, label: "", color: "" };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8 && /[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;

    if (score === 1) return { score: 1, label: "Weak", class: "active-weak", color: "#ef4444" };
    if (score === 2) return { score: 2, label: "Good", class: "active-medium", color: "#f59e0b" };
    if (score >= 3) return { score: 3, label: "Strong & Secure", class: "active-strong", color: "#10b981" };
    return { score: 1, label: "Too Short", class: "active-weak", color: "#ef4444" };
  };

  const strength = getPasswordStrength();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match! Please check both fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
        role: "student"
      });

      setSuccess(response.data.message || "Registration successful! Signing you in...");

      // Auto login immediately
      const loginRes = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      localStorage.setItem("access_token", loginRes.data.access_token);
      localStorage.setItem("user", JSON.stringify(loginRes.data.user));

      setTimeout(() => {
        navigate("/dashboard", { replace: true });
      }, 700);
    } catch (err) {
      if (!err.response) {
        setError("Cannot connect to backend server. Please verify your backend terminal is running.");
      } else {
        const backendError = err.response?.data;
        if (err.response?.status === 409) {
          setError("This email address is already registered. Please Sign In instead.");
        } else {
          setError(
            backendError?.message ||
              backendError?.msg ||
              "Registration failed. Please check your details."
          );
        }
      }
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

        {/* Right Side: Modern Register Card */}
        <div className="modern-auth-card">
          {/* Brand header */}
          <div className="auth-header-block">
            <Link to="/" className="auth-brand-pill">
              <GraduationCap size={16} /> StudentHub Free Learning
            </Link>
            <h2>Create Student Account</h2>
            <p>Start your free tech education journey today</p>
          </div>

          {error && (
            <div className="auth-alert error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="auth-alert success">
              <CheckCircle size={18} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="modern-form">
            <div className="form-field-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  className="modern-input"
                  placeholder="e.g. Bharath Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  className="modern-input"
                  placeholder="student@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="modern-input"
                  style={{ paddingRight: "44px" }}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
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

              {/* Dynamic Animated Password Strength Indicator */}
              {password.length > 0 && (
                <div className="password-strength-container">
                  <div className="password-strength-meter">
                    <div className={`strength-segment ${strength.score >= 1 ? strength.class : ""}`}></div>
                    <div className={`strength-segment ${strength.score >= 2 ? strength.class : ""}`}></div>
                    <div className={`strength-segment ${strength.score >= 3 ? strength.class : ""}`}></div>
                  </div>
                  <div className="strength-meta">
                    <span style={{ color: "#94a3b8" }}>Security:</span>
                    <span className="strength-label" style={{ color: strength.color }}>
                      {strength.label}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="form-field-group">
              <label>Confirm Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className="modern-input"
                  style={{ paddingRight: "44px" }}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating Free Account..." : "Create Free Student Account"}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="auth-switch-link">
            Already have an account?
            <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
