import React from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Cloud,
  Terminal,
  Code2,
  Boxes,
  Cpu,
  ArrowRight,
  PlayCircle,
  FileText,
  CheckCircle,
  Sparkles
} from "lucide-react";
import "./Home.css";

export default function Home() {
  const techCategories = [
    { title: "AWS Cloud", icon: <Cloud size={24} color="#f59e0b" />, desc: "EC2, S3, RDS, Lambda, IAM & Architecture" },
    { title: "DevOps", icon: <Terminal size={24} color="#06b6d4" />, desc: "CI/CD Pipelines, Jenkins, Git & Automation" },
    { title: "Python", icon: <Code2 size={24} color="#3b82f6" />, desc: "Core Python, Scripting & Automation" },
    { title: "Docker & K8s", icon: <Boxes size={24} color="#6366f1" />, desc: "Microservices Containerization & Clusters" },
    { title: "Linux & Bash", icon: <Cpu size={24} color="#10b981" />, desc: "Command line, Server admin & Shell scripts" },
    { title: "Web Development", icon: <Sparkles size={24} color="#ec4899" />, desc: "React, Node.js, REST APIs & Full Stack" }
  ];

  return (
    <div className="home-page">
      {/* Top Header */}
      <header className="home-nav">
        <Link to="/" className="home-logo">
          <div className="logo-icon">
            <GraduationCap size={24} color="#fff" />
          </div>
          <span className="logo-text">StudentHub</span>
        </Link>

        {/* Public customer-facing actions only (like Amazon / Flipkart) */}
        <div className="nav-actions">
          <Link to="/login" className="nav-btn-link">
            Sign In
          </Link>
          <Link to="/register" className="nav-btn-primary">
            Join Free <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="hero-section">
        <div className="badge">
          <GraduationCap size={15} /> 100% Free Online Learning Platform
        </div>

        <h1 className="hero-title">
          Master Modern Tech Skills with{" "}
          <span className="hero-gradient-text">StudentHub</span>
        </h1>

        <p className="hero-subtitle">
          Free educational platform designed for students. Watch curated video lessons,
          download PDF notes, complete modules, and track your learning progress — completely free without any subscriptions.
        </p>

        <div className="hero-cta-group">
          <Link to="/register" className="cta-btn-primary">
            Start Learning Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="cta-btn-secondary">
            Sign In to Dashboard
          </Link>
        </div>

        {/* Feature Pillars */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto 50px auto"
        }}>
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <PlayCircle size={26} color="#38bdf8" />
            </div>
            <h3>Structured Video Lessons</h3>
            <p>
              Courses are organized into modules and step-by-step video tutorials that you can pause, rewatch, and study at your own pace.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <FileText size={26} color="#818cf8" />
            </div>
            <h3>Downloadable PDF Notes</h3>
            <p>
              Access companion cheat-sheets, lecture notes, diagrams, and reference guides attached to every lesson.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <CheckCircle size={26} color="#34d399" />
            </div>
            <h3>Progress Tracking</h3>
            <p>
              Mark lessons complete, track your percentage completion, and seamlessly pick up right where you left off.
            </p>
          </div>
        </div>

        {/* Tech Course Categories */}
        <div style={{ width: "100%", maxWidth: "1100px", textAlign: "left" }}>
          <h2 style={{ fontSize: "28px", fontWeight: "800", marginBottom: "8px", textAlign: "center" }}>
            Explore Free Tech Courses
          </h2>
          <p style={{ color: "#94a3b8", textAlign: "center", marginBottom: "32px" }}>
            Comprehensive curricula in AWS, DevOps, Python, Docker, Kubernetes & more
          </p>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px"
          }}>
            {techCategories.map((tech, i) => (
              <div key={i} style={{
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: "16px",
                padding: "24px",
                display: "flex",
                gap: "16px",
                alignItems: "flex-start",
                backdropFilter: "blur(10px)"
              }}>
                <div style={{
                  padding: "12px",
                  borderRadius: "12px",
                  background: "rgba(255,255,255,0.06)"
                }}>
                  {tech.icon}
                </div>
                <div>
                  <h4 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "4px" }}>{tech.title}</h4>
                  <p style={{ color: "#94a3b8", fontSize: "14px", lineHeight: "1.4" }}>{tech.desc}</p>
                  <span style={{
                    display: "inline-block",
                    marginTop: "10px",
                    color: "#34d399",
                    fontSize: "12px",
                    fontWeight: "700",
                    background: "rgba(52, 211, 153, 0.1)",
                    padding: "3px 8px",
                    borderRadius: "6px"
                  }}>
                    FREE COURSE
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Discrete Amazon/Flipkart style footer with discreet portal link */}
      <footer style={{
        marginTop: "80px",
        padding: "32px 24px",
        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        maxWidth: "1200px",
        width: "100%",
        margin: "80px auto 0 auto",
        fontSize: "13px",
        color: "#64748b"
      }}>
        <div>
          © 2026 StudentHub. Free Educational Platform. All rights reserved.
        </div>
        <div>
          <Link
            to="/admin/login"
            style={{
              color: "#475569",
              textDecoration: "none",
              fontSize: "12px",
              transition: "color 0.2s"
            }}
            onMouseOver={(e) => e.target.style.color = "#94a3b8"}
            onMouseOut={(e) => e.target.style.color = "#475569"}
          >
            Staff Portal
          </Link>
        </div>
      </footer>
    </div>
  );
}
