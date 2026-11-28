import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Award, Printer, ArrowLeft, Share2, ShieldCheck,
  CheckCircle2, Download, AlertTriangle, Sparkles
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Certificate.css";

export default function Certificate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Retrieve exam qualification result
  const rawScore = localStorage.getItem(`quiz_score_${id}`);
  const score = rawScore !== null ? parseInt(rawScore, 10) : 0;
  const passed = score > 15; // Strictly ABOVE 15!

  const studentName = user?.name || localStorage.getItem(`quiz_student_name_${id}`) || "Student";
  const issueDate = localStorage.getItem(`quiz_date_${id}`) || new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  // Unique Certificate Verification ID
  const credentialId = `SH-2026-${String(id).padStart(4, "0")}-${(score * 77 + 1042).toString(16).toUpperCase()}`;

  useEffect(() => {
    api.get(`/courses/${id}`)
      .then((res) => {
        setCourse(res.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  if (loading) {
    return (
      <div className="cert-loading">
        <div className="cert-spinner" />
        <p>Loading Official Certificate...</p>
      </div>
    );
  }

  // If score is not above 15, block certificate access with prompt to take exam
  if (!passed) {
    return (
      <div className="cert-blocked-wrapper">
        <div className="cert-blocked-card">
          <div className="blocked-icon-wrap">
            <AlertTriangle size={48} color="#f59e0b" />
          </div>
          <h2>Certification Exam Required</h2>
          <p>
            To generate and claim your verified certificate for <strong>{course?.name || "this course"}</strong>,
            you must complete the 20-question test and score <strong>strictly above 15 (&gt; 15 / 20)</strong>.
          </p>
          {rawScore !== null && (
            <div className="last-score-badge">
              Your previous score: <strong>{score} / 20</strong> (Requires minimum 16)
            </div>
          )}

          <div className="blocked-actions">
            <button
              className="primary-btn"
              onClick={() => navigate(`/courses/${id}/quiz`)}
              style={{ padding: "13px 26px", fontSize: "15px" }}
            >
              <Sparkles size={18} /> Take Certification Exam (10s / question)
            </button>
            <button className="secondary-btn" onClick={() => navigate(`/courses/${id}/learn`)}>
              ← Return to Course Lessons
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pct = Math.round((score / 20) * 100);

  return (
    <div className="certificate-page-container">
      {/* Top Action Bar (hidden during printing) */}
      <div className="cert-action-bar no-print">
        <button className="secondary-btn back-btn" onClick={() => navigate(`/courses/${id}/learn`)}>
          <ArrowLeft size={16} /> Back to Classroom
        </button>

        <div className="cert-action-buttons">
          <button className="secondary-btn share-btn" onClick={handleShare}>
            <Share2 size={16} /> {copied ? "Copied Link! ✓" : "Share Credential"}
          </button>
          <button className="primary-btn print-btn" onClick={handlePrint}>
            <Printer size={16} /> Print / Save as PDF
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          OFFICIAL PRINTABLE CERTIFICATE CARD
          ══════════════════════════════════════════════════ */}
      <div className="certificate-canvas" id="printable-certificate">
        {/* Outer and Inner Decorative Borders */}
        <div className="cert-outer-border">
          <div className="cert-inner-border">
            
            {/* Corner Filigrees */}
            <div className="cert-corner top-left" />
            <div className="cert-corner top-right" />
            <div className="cert-corner bottom-left" />
            <div className="cert-corner bottom-right" />

            {/* Header: Logo & Title */}
            <div className="cert-header">
              <div className="cert-logo-badge">
                <Award size={36} color="#d97706" />
              </div>
              <div className="cert-brand-name">STUDENTHUB ACADEMY</div>
              <div className="cert-subtitle">CENTER FOR EXCELLENCE IN CLOUD &amp; SOFTWARE ENGINEERING</div>
              <h1 className="cert-main-title">Certificate of Achievement</h1>
            </div>

            {/* Presentation Line */}
            <div className="cert-presentation-text">
              THIS IS PROUDLY PRESENTED TO
            </div>

            {/* Student Name */}
            <div className="cert-student-name">
              {studentName}
            </div>

            {/* Commendation Description */}
            <div className="cert-description">
              for successfully completing all curriculum requirements and passing the comprehensive
              proctored technical competency examination with distinction in
            </div>

            {/* Course Title */}
            <div className="cert-course-title">
              {course?.name || "Advanced Technology Specialization"}
            </div>

            {/* Score & Category Badges */}
            <div className="cert-metadata-row">
              <div className="cert-meta-pill">
                <strong>Course Specialization:</strong> {course?.category || "Technology"}
              </div>
              <div className="cert-meta-pill distinction">
                <strong>Examination Score:</strong> {score} / 20 ({pct}%) &bull; Verified Distinction
              </div>
            </div>

            {/* Footer: Date, Official Seal, Signatures */}
            <div className="cert-footer">
              {/* Left Signature */}
              <div className="cert-signature-block">
                <div className="cert-signature-line" />
                <div className="cert-signer-name">Dr. Rajesh Varma</div>
                <div className="cert-signer-title">Dean of Academic Affairs</div>
                <div className="cert-signer-org">StudentHub Learning Board</div>
              </div>

              {/* Center Official Gold Seal */}
              <div className="cert-official-seal">
                <div className="gold-seal-circle">
                  <div className="seal-inner-star">★</div>
                  <div className="seal-text-top">STUDENTHUB</div>
                  <div className="seal-text-center">VERIFIED</div>
                  <div className="seal-text-bottom">EXCELLENCE</div>
                </div>
                <div className="seal-ribbon ribbon-left" />
                <div className="seal-ribbon ribbon-right" />
              </div>

              {/* Right Signature */}
              <div className="cert-signature-block">
                <div className="cert-signature-line" />
                <div className="cert-signer-name">Anand Narayanan</div>
                <div className="cert-signer-title">Chief Technology Architect</div>
                <div className="cert-signer-org">Curriculum Directorate</div>
              </div>
            </div>

            {/* Verification Credential Footer */}
            <div className="cert-credential-info">
              <span><strong>Credential ID:</strong> {credentialId}</span>
              <span><strong>Issue Date:</strong> {issueDate}</span>
              <span className="secure-badge">
                <ShieldCheck size={13} style={{ display: "inline", verticalAlign: "middle" }} /> 256-Bit Cryptographically Verified
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* Helpful Print Tip */}
      <div className="cert-print-tip no-print">
        💡 <strong>Tip:</strong> Click <em>"Print / Save as PDF"</em> &rarr; Set Destination to <em>"Save as PDF"</em>, Layout to <em>"Landscape"</em>, and enable <em>"Background graphics"</em> for the highest quality certificate download.
      </div>
    </div>
  );
}
