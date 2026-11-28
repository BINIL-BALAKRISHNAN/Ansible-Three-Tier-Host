import React, { useState, useEffect } from "react";
import { Terminal, Cpu, Cloud, Code, ShieldCheck, Zap, Sparkles } from "lucide-react";

export default function TechShowcaseAnimation() {
  const [typedCommand, setTypedCommand] = useState("");
  const [step, setStep] = useState(0);

  const script = [
    { text: "studenthub init --profile=student", log: "Initializing sandbox environment..." },
    { text: "connect --cloud=aws --vpc=production", log: "Secure VPC & Cloud Clusters: [READY]" },
    { text: "docker run -d -p 8080:80 tech-stack", log: "Containers online: Python, Docker, CI/CD" },
    { text: "studenthub unlock-all --free", log: "All Curriculum & Video Labs Unlocked! 🚀" }
  ];

  useEffect(() => {
    let currentText = "";
    let charIndex = 0;
    const currentScript = script[step % script.length];

    const typingInterval = setInterval(() => {
      if (charIndex <= currentScript.text.length) {
        setTypedCommand(currentScript.text.slice(0, charIndex));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        const timeout = setTimeout(() => {
          setStep((prev) => (prev + 1) % script.length);
        }, 2200);
        return () => clearTimeout(timeout);
      }
    }, 55);

    return () => clearInterval(typingInterval);
  }, [step]);

  return (
    <div className="tech-animated-showcase">
      {/* Top Floating Badge */}
      <div className="showcase-badge" style={{ marginBottom: "16px" }}>
        <Sparkles size={14} color="#38bdf8" />
        <span>Next-Gen Interactive Tech Classroom</span>
      </div>

      <h1 className="showcase-animated-heading">
        Learn By Building <br />
        <span className="gradient-highlight">Real Cloud & Software Systems</span>
      </h1>

      {/* Holographic Interactive Animated Terminal */}
      <div className="interactive-terminal-card">
        {/* Terminal Header */}
        <div className="terminal-header">
          <div className="terminal-dots">
            <span className="dot dot-red"></span>
            <span className="dot dot-yellow"></span>
            <span className="dot dot-green"></span>
          </div>
          <div className="terminal-title">
            <Terminal size={13} />
            <span>studenthub-cloud-core ~ zsh</span>
          </div>
          <div className="terminal-status-tag">
            <span className="pulse-indicator"></span> LIVE
          </div>
        </div>

        {/* Terminal Screen Body */}
        <div className="terminal-body">
          <div className="terminal-line log-muted">
            <span className="terminal-prefix">SYS &gt;</span>
            <span>Welcome to StudentHub Lab Engine v2.4</span>
          </div>

          {/* Previous executed lines */}
          {step > 0 && (
            <div className="terminal-line log-success">
              <span className="terminal-prompt">$</span>
              <span>{script[(step - 1) % script.length].text}</span>
            </div>
          )}
          {step > 0 && (
            <div className="terminal-line log-info">
              <span className="terminal-arrow">&gt;&gt;</span>
              <span>{script[(step - 1) % script.length].log}</span>
            </div>
          )}

          {/* Currently Typing Line */}
          <div className="terminal-line active-line">
            <span className="terminal-prompt">$</span>
            <span className="typing-text">{typedCommand}</span>
            <span className="cursor-blink">_</span>
          </div>

          {/* Live System Specs Grid */}
          <div className="terminal-metrics-grid">
            <div className="metric-chip">
              <Cpu size={14} color="#38bdf8" />
              <span>CPU: <strong>Optimal (98.4%)</strong></span>
            </div>
            <div className="metric-chip">
              <Cloud size={14} color="#818cf8" />
              <span>Cloud: <strong>AWS Sandboxed</strong></span>
            </div>
            <div className="metric-chip">
              <Zap size={14} color="#f59e0b" />
              <span>Speed: <strong>Instant Free Access</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Orbiting / Floating Tech Ecosystem Badges */}
      <div className="floating-ecosystem-badges">
        <div className="eco-badge eco-aws">
          <Cloud size={16} />
          <span>AWS Solutions</span>
        </div>
        <div className="eco-badge eco-docker">
          <Cpu size={16} />
          <span>Docker CI/CD</span>
        </div>
        <div className="eco-badge eco-python">
          <Code size={16} />
          <span>Python & APIs</span>
        </div>
        <div className="eco-badge eco-security">
          <ShieldCheck size={16} />
          <span>IAM & Security</span>
        </div>
      </div>
    </div>
  );
}
