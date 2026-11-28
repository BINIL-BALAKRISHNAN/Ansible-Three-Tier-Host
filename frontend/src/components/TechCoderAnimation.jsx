import React from "react";
import { Sparkles, Terminal } from "lucide-react";

export default function TechCoderAnimation() {
  return (
    <div className="tech-animated-showcase">
      <div className="showcase-badge" style={{ marginBottom: "12px" }}>
        <Sparkles size={14} color="#38bdf8" />
        <span>Live Interactive Learning Space</span>
      </div>

      <h1 className="showcase-animated-heading" style={{ fontSize: "36px", marginBottom: "8px" }}>
        Code, Build &amp; Deploy <br />
        <span className="gradient-highlight">Every Single Day.</span>
      </h1>

      <p style={{ color: "#94a3b8", fontSize: "15px", lineHeight: "1.5", maxWidth: "480px", marginBottom: "16px" }}>
        Step into an interactive cloud workstation. Learn hands-on programming with instant feedback and zero setup.
      </p>

      {/* Modern Developer Working at Computer Animation (SVG Illustration) */}
      <div className="coder-scene-container">
        {/* Floating Code Snippets in Air */}
        <div className="floating-code-chip chip-1">&lt;DevOps /&gt;</div>
        <div className="floating-code-chip chip-2">docker compose up -d</div>
        <div className="floating-code-chip chip-3">AWS.deploy(cluster)</div>

        <svg
          viewBox="0 0 500 360"
          className="coder-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Monitor screen glow */}
            <linearGradient id="screenGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="50%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>

            {/* Ambient backlight glow filter */}
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            <linearGradient id="hoodieGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4338ca" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>

            <linearGradient id="deskGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            <linearGradient id="chairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090d16" />
            </linearGradient>
          </defs>

          {/* Ambient Screen Light Aura on wall */}
          <ellipse cx="260" cy="160" rx="160" ry="110" fill="rgba(14, 165, 233, 0.18)" filter="url(#glowFilter)" className="ambient-screen-flicker" />

          {/* Floor grid / shadow */}
          <ellipse cx="250" cy="335" rx="190" ry="16" fill="rgba(0, 0, 0, 0.45)" />

          {/* CHAIR BACKREST */}
          <path d="M 120 180 Q 120 130 150 130 Q 180 130 180 180 L 180 290 L 120 290 Z" fill="url(#chairGrad)" />
          {/* Chair Headrest */}
          <rect x="130" y="105" width="40" height="22" rx="7" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          {/* Chair Base stem */}
          <rect x="145" y="290" width="10" height="35" fill="#475569" />
          <path d="M 115 325 L 185 325" stroke="#334155" strokeWidth="6" strokeLinecap="round" />

          {/* DESK */}
          {/* Desk Stand / Legs */}
          <rect x="230" y="245" width="12" height="85" fill="#1e293b" />
          <rect x="420" y="245" width="12" height="85" fill="#1e293b" />
          <rect x="210" y="325" width="50" height="6" rx="3" fill="#334155" />
          <rect x="400" y="325" width="50" height="6" rx="3" fill="#334155" />

          {/* Desk Surface Tabletop */}
          <rect x="180" y="235" width="280" height="14" rx="4" fill="url(#deskGrad)" stroke="#475569" strokeWidth="1" />

          {/* DESK ACCESSORIES */}
          {/* Coffee Mug with Animated Steam */}
          <rect x="410" y="215" width="18" height="20" rx="3" fill="#0284c7" />
          <path d="M 428 220 Q 436 225 428 230" fill="none" stroke="#0284c7" strokeWidth="2.5" />
          {/* Animated Steam */}
          <path d="M 415 210 Q 413 202 417 195" fill="none" stroke="rgba(255, 255, 255, 0.45)" strokeWidth="1.5" strokeLinecap="round" className="steam-line-1" />
          <path d="M 421 210 Q 424 200 420 193" fill="none" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="1.5" strokeLinecap="round" className="steam-line-2" />

          {/* Modern Mechanical Keyboard */}
          <rect x="235" y="232" width="75" height="6" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.8" />
          {/* Keyboard RGB Glow Line */}
          <line x1="237" y1="237" x2="308" y2="237" stroke="#38bdf8" strokeWidth="1.2" className="keyboard-rgb" />

          {/* Mouse and Mousepad */}
          <rect x="325" y="233" width="35" height="5" rx="2" fill="#1e293b" />
          <ellipse cx="342" cy="232" rx="7" ry="4" fill="#38bdf8" />

          {/* MONITOR STAND */}
          <rect x="325" y="195" width="14" height="40" fill="#334155" />
          <ellipse cx="332" cy="235" rx="24" ry="4" fill="#1e293b" />

          {/* ULTRAWIDE CURVED MONITOR */}
          <rect x="250" y="90" width="165" height="105" rx="8" fill="#030712" stroke="#38bdf8" strokeWidth="2.5" filter="url(#glowFilter)" />
          <rect x="254" y="94" width="157" height="97" rx="6" fill="#090d16" />

          {/* Code Lines Scrolling Inside Monitor Screen */}
          <g className="scrolling-code-lines">
            <line x1="262" y1="108" x2="305" y2="108" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
            <line x1="312" y1="108" x2="335" y2="108" stroke="#f43f5e" strokeWidth="3" strokeLinecap="round" />
            <line x1="268" y1="120" x2="350" y2="120" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
            <line x1="268" y1="132" x2="320" y2="132" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
            <line x1="274" y1="144" x2="365" y2="144" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" />
            <line x1="274" y1="156" x2="330" y2="156" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
            <line x1="262" y1="168" x2="295" y2="168" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
            <line x1="262" y1="180" x2="340" y2="180" stroke="#a855f7" strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* Syntax Highlight Dots on top bar of monitor IDE */}
          <circle cx="263" cy="100" r="2" fill="#ef4444" />
          <circle cx="270" cy="100" r="2" fill="#f59e0b" />
          <circle cx="277" cy="100" r="2" fill="#10b981" />

          {/* DEVELOPER CHARACTER (ANIMATED) */}
          <g className="developer-character">
            {/* Torso / Body in Hoodie */}
            <path
              d="M 125 210 Q 155 190 185 210 L 195 295 L 115 295 Z"
              fill="url(#hoodieGrad)"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="1"
            />

            {/* Arm & Hands Typing on Keyboard */}
            {/* Left Arm to keyboard */}
            <path
              d="M 140 215 Q 185 230 245 232"
              fill="none"
              stroke="#3730a3"
              strokeWidth="15"
              strokeLinecap="round"
            />
            {/* Left Hand Moving */}
            <circle cx="248" cy="232" r="6" fill="#fbcfe8" className="typing-hand-left" />

            {/* Right Arm to keyboard */}
            <path
              d="M 160 215 Q 210 232 275 232"
              fill="none"
              stroke="#312e81"
              strokeWidth="13"
              strokeLinecap="round"
            />
            {/* Right Hand Moving */}
            <circle cx="277" cy="232" r="6" fill="#fbcfe8" className="typing-hand-right" />

            {/* Head & Neck (With subtle listening-to-music head bob animation) */}
            <g className="developer-head-bob">
              {/* Neck */}
              <rect x="150" y="165" width="14" height="15" fill="#fbcfe8" />

              {/* Head / Face in profile facing monitor */}
              <ellipse cx="158" cy="145" rx="16" ry="19" fill="#fbcfe8" />
              {/* Hair */}
              <path d="M 143 140 Q 150 120 170 128 Q 174 135 174 145 Q 165 140 148 144 Z" fill="#1e1b4b" />
              {/* Glasses */}
              <rect x="162" y="138" width="10" height="9" rx="2" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
              <line x1="154" y1="142" x2="162" y2="142" stroke="#38bdf8" strokeWidth="1.5" />
              {/* Glasses lens glow */}
              <rect x="163" y="139" width="8" height="7" rx="1.5" fill="rgba(56, 189, 248, 0.45)" />

              {/* Headset / Headphones */}
              <path d="M 148 132 Q 152 120 162 124" fill="none" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="149" cy="144" rx="5" ry="8" fill="#4f46e5" stroke="#38bdf8" strokeWidth="1.5" />
              <circle cx="149" cy="144" r="2.5" fill="#38bdf8" className="headset-pulse" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
