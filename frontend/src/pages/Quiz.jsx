import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2, XCircle, ArrowRight, ArrowLeft,
  Trophy, AlertCircle, Clock, RefreshCw, Award,
  ShieldAlert, EyeOff, Lock
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getQuestions } from "../data/quizQuestions";
import "./Quiz.css";

const QUESTION_TIME_SECONDS = 10; // Each question is strictly 10 seconds!
const PASSING_THRESHOLD = 15;     // Must be strictly ABOVE 15 (> 15, i.e., 16 or more)

export default function Quiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse]         = useState(null);
  const [courseCompleted, setCourseCompleted] = useState(false);
  const [questions, setQuestions]   = useState([]);
  const [current, setCurrent]       = useState(0);
  const [answers, setAnswers]       = useState({});     // { [questionIdx]: selectedOptionIdx }
  const [submitted, setSubmitted]   = useState(false);
  const [score, setScore]           = useState(0);
  const [loading, setLoading]       = useState(true);

  // 13s Question Timer
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME_SECONDS);

  // Anti-Cheat / Anti-Screenshot state
  const [screenBlurred, setScreenBlurred] = useState(false);
  const [screenshotWarning, setScreenshotWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");

  // Refs for timer cleanup
  const timerRef = useRef(null);

  // Load course data, progress completion, and questions
  useEffect(() => {
    Promise.all([
      api.get(`/courses/${id}`),
      api.get(`/courses/${id}/progress`).catch(() => ({ data: { progress_percentage: 0 } }))
    ])
      .then(([cRes, pRes]) => {
        const c = cRes.data;
        const p = pRes.data;
        setCourse(c);
        const isComp = (p.progress_percentage >= 100) || (user?.role === "admin");
        setCourseCompleted(isComp);
        const qList = getQuestions(c.category, c.id);
        setQuestions(qList);
        setLoading(false);
      })
      .catch(() => {
        const qList = getQuestions("General", id);
        setQuestions(qList);
        setLoading(false);
      });
  }, [id, user]);

  // Submit Evaluation
  const submitExam = useCallback((finalAnswers) => {
    if (submitted) return;
    clearInterval(timerRef.current);

    const answersToEval = finalAnswers || answers;
    const answeredCount = Object.keys(answersToEval).filter(k => answersToEval[k] !== undefined && answersToEval[k] !== null).length;
    let s = 0;
    questions.forEach((q, idx) => {
      if (answersToEval[idx] === q.a) {
        s++;
      }
    });

    setScore(s);
    setSubmitted(true);

    const passed = s > PASSING_THRESHOLD; // Must score ABOVE 15!
    localStorage.setItem(`quiz_score_${id}`, s);
    localStorage.setItem(`quiz_answered_${id}`, answeredCount);
    localStorage.setItem(`quiz_total_${id}`, questions.length || 20);
    localStorage.setItem(`quiz_passed_${id}`, passed ? "true" : "false");
    localStorage.setItem(`quiz_date_${id}`, new Date().toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric"
    }));
    localStorage.setItem(`quiz_student_name_${id}`, user?.name || "Student");
    localStorage.setItem(`quiz_course_name_${id}`, course?.name || "Tech Program");
    localStorage.setItem(`quiz_course_category_${id}`, course?.category || "Technology");
  }, [submitted, answers, questions, id, user, course]);

  // Advance to next question or submit when on last question
  const advanceQuestion = useCallback(() => {
    if (current < 19) {
      setCurrent((prev) => prev + 1);
      setSecondsLeft(QUESTION_TIME_SECONDS);
    } else {
      submitExam();
    }
  }, [current, submitExam]);

  // 13-second Countdown Timer for each question
  useEffect(() => {
    if (submitted || loading || questions.length === 0) return;

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Time expired for this question: immediately auto-advance!
          advanceQuestion();
          return QUESTION_TIME_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [current, submitted, loading, questions.length, advanceQuestion]);

  // ══════════════════════════════════════════════════════════════
  // Anti-Screenshot & Anti-Cheat Protection System
  // ══════════════════════════════════════════════════════════════
  useEffect(() => {
    if (submitted) return;

    // 1. Disable Context Menu (Right Click)
    const handleContextMenu = (e) => {
      e.preventDefault();
      triggerWarning("Right-click & context menus are disabled during this exam.");
    };

    // 2. Intercept PrintScreen and common screenshot shortcuts
    const handleKeyDown = (e) => {
      // PrintScreen key
      if (e.key === "PrintScreen" || e.keyCode === 44) {
        e.preventDefault();
        // Wipe clipboard content
        try {
          navigator.clipboard?.writeText("Screenshots are strictly disabled on StudentHub exam portal.");
        } catch (err) {}
        triggerWarning("Screenshot attempt detected! Screen captures are strictly prohibited.");
      }

      // Windows Snipping Tool (Meta + Shift + S) or Mac Screenshot (Cmd + Shift + 3/4)
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === "s" || e.key === "S" || e.key === "4" || e.key === "3")) {
        e.preventDefault();
        triggerWarning("Screen clipping shortcut blocked! Keep your exam in full view.");
      }

      // Print dialog (Ctrl + P / Cmd + P)
      if ((e.ctrlKey || e.metaKey) && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        triggerWarning("Printing exam questions is blocked for academic integrity.");
      }

      // Copy / Cut / Save shortcut
      if ((e.ctrlKey || e.metaKey) && (e.key === "c" || e.key === "C" || e.key === "x" || e.key === "s")) {
        e.preventDefault();
      }

      // DevTools (F12 or Ctrl+Shift+I)
      if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "i" || e.key === "I"))) {
        e.preventDefault();
        triggerWarning("Developer inspection tools are prohibited.");
      }
    };

    // 3. Tab switch or window blur (e.g., Snipping Tool overlay)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setScreenBlurred(true);
      } else {
        setTimeout(() => setScreenBlurred(false), 800);
      }
    };

    const handleWindowBlur = () => {
      setScreenBlurred(true);
    };

    const handleWindowFocus = () => {
      setScreenBlurred(false);
    };

    function triggerWarning(msg) {
      setWarningMessage(msg);
      setScreenshotWarning(true);
      setTimeout(() => setScreenshotWarning(false), 4000);
    }

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [submitted]);

  const selectAnswer = (optIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [current]: optIdx }));
  };

  const handleNextClick = () => {
    advanceQuestion();
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrent(0);
    setSubmitted(false);
    setScore(0);
    setSecondsLeft(QUESTION_TIME_SECONDS);
    const newQuestions = getQuestions(course?.category, id);
    setQuestions(newQuestions);
  };

  if (loading || questions.length === 0) {
    return (
      <div className="quiz-loading">
        <div className="quiz-spinner" />
        <p>Preparing 20 Certification Exam Questions...</p>
      </div>
    );
  }

  // Course completion check: exam can only be taken after completing 100% of course
  if (!courseCompleted && user?.role !== "admin") {
    return (
      <div className="quiz-results-wrapper" style={{ marginTop: "40px" }}>
        <div className="quiz-results-card" style={{ padding: "40px 30px", textAlign: "center" }}>
          <div style={{
            width: "68px", height: "68px",
            background: "rgba(245, 158, 11, 0.12)",
            border: "2px solid rgba(245, 158, 11, 0.3)",
            borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 18px"
          }}>
            <Lock size={36} color="#f59e0b" />
          </div>
          <h2 style={{ color: "#fff", fontSize: "22px", fontWeight: "800", marginBottom: "10px" }}>
            Certification Exam Locked
          </h2>
          <p style={{ color: "#94a3b8", maxWidth: "480px", margin: "0 auto 24px", lineHeight: "1.6", fontSize: "14px" }}>
            You must complete all lessons (100% course progress) in <strong>{course?.name || "this course"}</strong> before you can unlock and take the official 20-Question Certification Exam.
          </p>
          <button
            className="primary-btn"
            onClick={() => navigate(`/courses/${id}/learn`)}
            style={{ margin: "0 auto", padding: "12px 24px" }}
          >
            ← Return to Lessons to Complete Course
          </button>
        </div>
      </div>
    );
  }

  // Passing rule: Score must be ABOVE 15 (> 15, i.e., 16, 17, 18, 19, or 20)
  const isPassed = score > PASSING_THRESHOLD;
  const optLabels = ["A", "B", "C", "D"];
  const currentQuestion = questions[current] || questions[0];
  const timerPct = ((secondsLeft) / QUESTION_TIME_SECONDS) * 100;

  // ══════════════════════════════════════════════════════════════
  // EXAM RESULTS SCREEN
  // ══════════════════════════════════════════════════════════════
  if (submitted) {
    const pctScore = Math.round((score / 20) * 100);

    return (
      <div className="quiz-results-wrapper">
        <div className="quiz-results-card">
          {/* Header banner */}
          <div className={`results-banner ${isPassed ? "pass" : "fail"}`}>
            {isPassed ? (
              <>
                <Trophy size={50} className="results-icon pass-icon" />
                <h1>Outstanding Achievement! 🎉</h1>
                <p>
                  You scored <strong>{score} / 20</strong> (Above the required 15 passing mark).
                  Your official certificate is now ready!
                </p>
              </>
            ) : (
              <>
                <XCircle size={50} className="results-icon fail-icon" />
                <h1>Certificate Locked</h1>
                <p>
                  You scored <strong>{score} / 20</strong>. A score <strong>strictly above 15 (&gt;15)</strong> is required to earn certification.
                </p>
              </>
            )}
          </div>

          {/* Score details */}
          <div className="score-display">
            <div className={`score-ring ${isPassed ? "pass" : "fail"}`}>
              <span className="score-number">{score}</span>
              <span className="score-denom">/ 20</span>
            </div>
            <div className="score-meta">
              <p className="score-pct">{pctScore}%</p>
              <p className="score-label">
                {isPassed ? "✅ CERTIFICATION PASSED (>15)" : "❌ FAILED (Requires > 15)"}
              </p>
              <p className="score-course">{course?.name}</p>
              <small style={{ color: "#94a3b8", display: "block", marginTop: "4px" }}>
                Passing Requirement: &gt; 15 Correct Answers (Min: 16)
              </small>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="results-stats">
            <div className="rstat">
              <span>{score}</span>
              <small>Correct</small>
            </div>
            <div className="rstat">
              <span>{20 - score}</span>
              <small>Wrong / Missed</small>
            </div>
            <div className="rstat">
              <span>{pctScore}%</span>
              <small>Accuracy</small>
            </div>
            <div className="rstat">
              <span style={{ color: isPassed ? "#4ade80" : "#f87171" }}>
                {isPassed ? "QUALIFIED" : "DISQUALIFIED"}
              </span>
              <small>Status</small>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="results-actions">
            {isPassed ? (
              <button
                className="cert-btn"
                onClick={() => navigate(`/courses/${id}/certificate`)}
              >
                <Award size={20} /> View & Download Official Certificate →
              </button>
            ) : (
              <button className="retry-btn" onClick={handleRetake}>
                <RefreshCw size={18} /> Retake 20-Question Exam (10s per question)
              </button>
            )}

            <button className="back-btn" onClick={() => navigate(`/courses/${id}/learn`)}>
              ← Back to Course Classroom
            </button>
          </div>

          {/* Answer Review Section */}
          <details className="answer-review">
            <summary>📋 Review Detailed Answers ({score}/20 Correct)</summary>
            <div className="review-list">
              {questions.map((q, i) => {
                const userAns = answers[i];
                const isCorrect = userAns === q.a;
                return (
                  <div key={i} className={`review-item ${isCorrect ? "correct" : "wrong"}`}>
                    <div className="review-q">
                      {isCorrect ? (
                        <CheckCircle2 size={16} className="ri-icon correct" />
                      ) : (
                        <XCircle size={16} className="ri-icon wrong" />
                      )}
                      <strong>Q{i + 1}.</strong> {q.q}
                    </div>
                    <div className="review-ans">
                      <span className="your-ans">
                        Your answer:{" "}
                        <em>{userAns !== undefined ? q.opts[userAns] : "(Time expired / Unattempted)"}</em>
                      </span>
                      {!isCorrect && (
                        <span className="correct-ans">
                          Correct answer: <em>{q.opts[q.a]}</em>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // ACTIVE EXAM SCREEN (13s TIMER + ANTI-SCREENSHOT SYSTEM)
  // ══════════════════════════════════════════════════════════════
  return (
    <div className={`quiz-wrapper anti-screenshot-active ${screenBlurred ? "blur-security" : ""}`}>
      {/* Privacy / Security Watermark to deter screen recording */}
      <div className="exam-watermark" aria-hidden="true">
        STUDENTHUB SECURE EXAM · {user?.email || "CANDIDATE"} · DO NOT CAPTURE
      </div>

      {/* Screen blur overlay if window focus is lost or capture tool activated */}
      {screenBlurred && (
        <div className="security-blur-overlay">
          <Lock size={48} color="#f59e0b" />
          <h2>Security Shield Active</h2>
          <p>The exam screen is hidden because window focus was lost or a screen-clipping tool was detected.</p>
          <p style={{ fontSize: "13px", color: "#94a3b8" }}>Click back inside this window to resume immediately.</p>
        </div>
      )}

      {/* Screenshot Warning Toast Banner */}
      {screenshotWarning && (
        <div className="screenshot-alert-banner">
          <ShieldAlert size={20} />
          <span>{warningMessage || "Screenshots & screen recordings are strictly disabled during certification exams."}</span>
        </div>
      )}

      {/* Top Header with live Question Counter & 13s Clock */}
      <div className="quiz-topbar">
        <div className="quiz-course-label">
          🎓 {course?.name || "Certification Exam"}
          <span className="anti-copy-badge">
            <EyeOff size={13} /> Screenshot Protected
          </span>
        </div>

        {/* 10s Dynamic Per-Question Timer */}
        <div className={`question-timer-badge ${secondsLeft <= 3 ? "urgent" : ""}`}>
          <Clock size={16} />
          <span>{secondsLeft}s</span>
          <small>per question</small>
        </div>
      </div>

      {/* Visual 10s Countdown Progress Bar */}
      <div className="quiz-timer-bar-wrap">
        <div
          className={`quiz-timer-bar-fill ${secondsLeft <= 3 ? "urgent" : ""}`}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      {/* Overall Exam Progress Indicator */}
      <div className="quiz-progress-label" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>
          Question <strong>{current + 1}</strong> of <strong>20</strong>
        </span>
        <span style={{ fontSize: "12px", color: "#7c6ef7" }}>
          Passing Requirement: &gt; 15 Correct (&ge; 16/20)
        </span>
      </div>

      {/* Question Card */}
      <div className="quiz-card">
        <div className="quiz-qnum">
          <span>Question {current + 1} of 20</span>
          <span className="timer-pill">{secondsLeft}s remaining</span>
        </div>

        <h2 className="quiz-question">{currentQuestion.q}</h2>

        {/* 4 Options */}
        <div className="quiz-options">
          {currentQuestion.opts.map((opt, optIndex) => {
            const isSelected = answers[current] === optIndex;
            return (
              <button
                key={optIndex}
                className={`quiz-option ${isSelected ? "selected" : ""}`}
                onClick={() => selectAnswer(optIndex)}
              >
                <span className="opt-label">{optLabels[optIndex]}</span>
                <span className="opt-text">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Question Footer: Navigation + Dots */}
        <div className="quiz-nav">
          <div className="quiz-info-note">
            ⚠️ Automatically advances when 10s expires.
          </div>

          <button className="quiz-next-btn" onClick={handleNextClick}>
            {current === 19 ? "Finish & Submit Exam →" : "Confirm & Next Question →"}
          </button>
        </div>

        {/* 20 Question Dots Indicator */}
        <div className="quiz-dots-strip">
          {questions.map((_, dotIdx) => {
            const isDone = answers[dotIdx] !== undefined;
            const isCurrent = dotIdx === current;
            return (
              <div
                key={dotIdx}
                className={`quiz-dot-item ${isCurrent ? "current" : ""} ${isDone ? "answered" : ""}`}
                title={`Question ${dotIdx + 1}`}
              >
                {dotIdx + 1}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
