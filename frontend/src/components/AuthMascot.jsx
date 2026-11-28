import React from "react";

export default function AuthMascot({ isEmailFocused, isPasswordFocused, showPassword, isLoading }) {
  // Eye pupil offset
  let pupilY = 48;
  let pupilXLeft = 44;
  let pupilXRight = 76;

  if (isEmailFocused) {
    pupilY = 53; // Looking down at the email input
  }

  // Hands position:
  // Default: hands resting low (hidden or below chin)
  // Password focused & not showing: hands fully covering eyes
  // Password focused & showing password: one hand peeking
  let leftHandTransform = "translateY(55px)";
  let rightHandTransform = "translateY(55px)";

  if (isPasswordFocused) {
    if (!showPassword) {
      // Both hands fully covering eyes
      leftHandTransform = "translateY(0px)";
      rightHandTransform = "translateY(0px)";
    } else {
      // Peeking! Left hand down slightly, right hand covering one eye
      leftHandTransform = "translateY(24px) rotate(-12deg)";
      rightHandTransform = "translateY(0px)";
    }
  }

  return (
    <div className="auth-mascot-wrapper">
      <svg
        viewBox="0 0 120 110"
        className="auth-mascot-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="robotBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="50%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#030712" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>

          <linearGradient id="eyeGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>

          <linearGradient id="handGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>

          <filter id="eyeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer ambient glow */}
        <ellipse cx="60" cy="55" rx="48" ry="42" fill="rgba(99, 102, 241, 0.15)" filter="url(#eyeGlow)" />

        {/* Antennas */}
        <line x1="60" y1="20" x2="60" y2="8" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="7" r="4.5" fill="#38bdf8" className="mascot-antenna-light" />

        <line x1="32" y1="26" x2="22" y2="14" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="21" cy="13" r="3.5" fill="#818cf8" />

        <line x1="88" y1="26" x2="98" y2="14" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="99" cy="13" r="3.5" fill="#818cf8" />

        {/* Robot Head Body */}
        <rect
          x="18"
          y="20"
          width="84"
          height="70"
          rx="26"
          fill="url(#robotBodyGrad)"
          stroke="rgba(255, 255, 255, 0.18)"
          strokeWidth="1.5"
        />

        {/* Visor Screen */}
        <rect
          x="26"
          y="32"
          width="68"
          height="42"
          rx="16"
          fill="url(#visorGrad)"
          stroke="rgba(99, 102, 241, 0.3)"
          strokeWidth="1.2"
        />

        {/* Visor Reflection Gloss */}
        <path
          d="M 28 42 Q 60 35 92 42"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* EYES */}
        {!isLoading ? (
          <g className="mascot-eyes" filter="url(#eyeGlow)">
            {/* Left Eye */}
            <circle
              cx={pupilXLeft}
              cy={pupilY}
              r={isPasswordFocused && !showPassword ? "1" : "7"}
              fill="url(#eyeGlowGrad)"
              className="mascot-eye-pupil"
            />
            {/* Left Eye Inner Specular Highlight */}
            {(!isPasswordFocused || showPassword) && (
              <circle cx={pupilXLeft + 2.5} cy={pupilY - 2.5} r="2" fill="#ffffff" />
            )}

            {/* Right Eye */}
            <circle
              cx={pupilXRight}
              cy={pupilY}
              r={isPasswordFocused ? "1" : "7"}
              fill="url(#eyeGlowGrad)"
              className="mascot-eye-pupil"
            />
            {/* Right Eye Inner Specular Highlight */}
            {!isPasswordFocused && (
              <circle cx={pupilXRight + 2.5} cy={pupilY - 2.5} r="2" fill="#ffffff" />
            )}
          </g>
        ) : (
          /* Loading Spinning Eye Rings */
          <g className="mascot-loading-eyes" filter="url(#eyeGlow)">
            <circle cx="44" cy="50" r="7" stroke="#38bdf8" strokeWidth="2.5" fill="none" strokeDasharray="18 10" />
            <circle cx="76" cy="50" r="7" stroke="#38bdf8" strokeWidth="2.5" fill="none" strokeDasharray="18 10" />
          </g>
        )}

        {/* Cheerful Mouth / Audio Waveform */}
        <path
          d={
            isPasswordFocused
              ? "M 52 66 Q 60 63 68 66" // Curious mouth
              : isEmailFocused
              ? "M 50 64 Q 60 70 70 64" // Smiling mouth
              : "M 52 65 Q 60 67 68 65" // Resting neutral mouth
          }
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />

        {/* ROBOT HANDS (Cover Eyes during password typing!) */}
        <g className="mascot-hands">
          {/* Left Hand */}
          <g
            style={{
              transform: leftHandTransform,
              transformOrigin: "42px 75px",
              transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)"
            }}
          >
            <rect
              x="26"
              y="42"
              width="30"
              height="28"
              rx="12"
              fill="url(#handGrad)"
              stroke="#818cf8"
              strokeWidth="1.5"
            />
            {/* Fingers groove */}
            <line x1="36" y1="44" x2="36" y2="54" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="44" y1="44" x2="44" y2="54" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Right Hand */}
          <g
            style={{
              transform: rightHandTransform,
              transformOrigin: "78px 75px",
              transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)"
            }}
          >
            <rect
              x="64"
              y="42"
              width="30"
              height="28"
              rx="12"
              fill="url(#handGrad)"
              stroke="#818cf8"
              strokeWidth="1.5"
            />
            {/* Fingers groove */}
            <line x1="74" y1="44" x2="74" y2="54" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="82" y1="44" x2="82" y2="54" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}
