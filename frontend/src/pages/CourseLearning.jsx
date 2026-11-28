import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  PlayCircle,
  FileText,
  CheckCircle2,
  Lock,
  ArrowLeft,
  BookOpen,
  Plus,
  Trash2,
  FolderPlus,
  ExternalLink,
  Download,
  Award,
  Sparkles,
  Clock,
  HelpCircle,
  ShieldCheck
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getCustomQuestions, saveCustomQuestion, deleteCustomQuestion } from "../data/quizQuestions";

// Helper function to convert any YouTube URL format to an embed URL
function getYouTubeEmbedUrl(url) {
  if (!url) return "";
  const trimmed = url.trim();

  if (trimmed.includes("youtube.com/embed/")) {
    return trimmed;
  }

  const watchMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.+&v=)([^&]+)/i);
  if (watchMatch && watchMatch[1]) {
    return `https://www.youtube.com/embed/${watchMatch[1]}`;
  }

  const shortMatch = trimmed.match(/youtu\.be\/([^?&]+)/i);
  if (shortMatch && shortMatch[1]) {
    return `https://www.youtube.com/embed/${shortMatch[1]}`;
  }

  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([^?&]+)/i);
  if (shortsMatch && shortsMatch[1]) {
    return `https://www.youtube.com/embed/${shortsMatch[1]}`;
  }

  return trimmed;
}

export default function CourseLearning() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [loading, setLoading] = useState(true);

  // Admin Modals
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showQuestionsModal, setShowQuestionsModal] = useState(false);
  const [targetModuleId, setTargetModuleId] = useState(null);

  // Admin Custom Exam Questions
  const [customQuestions, setCustomQuestions] = useState([]);
  const [newQ, setNewQ] = useState({
    q: "",
    optA: "",
    optB: "",
    optC: "",
    optD: "",
    a: 0
  });

  const [moduleTitle, setModuleTitle] = useState("");
  const [lessonForm, setLessonForm] = useState({
    title: "",
    content: "",
    video_url: "",
    pdf_url: ""
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (id) {
      setCustomQuestions(getCustomQuestions(id));
    }
  }, [id]);

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQ.q.trim() || !newQ.optA.trim() || !newQ.optB.trim() || !newQ.optC.trim() || !newQ.optD.trim()) {
      alert("Please fill in question and all 4 options.");
      return;
    }
    const qObj = {
      q: newQ.q.trim(),
      opts: [newQ.optA.trim(), newQ.optB.trim(), newQ.optC.trim(), newQ.optD.trim()],
      a: parseInt(newQ.a, 10)
    };
    saveCustomQuestion(id, qObj);
    setCustomQuestions(getCustomQuestions(id));
    setNewQ({ q: "", optA: "", optB: "", optC: "", optD: "", a: 0 });
    alert("Exam question added successfully!");
  };

  const handleDeleteQuestion = (idx) => {
    if (!window.confirm("Delete this exam question?")) return;
    deleteCustomQuestion(id, idx);
    setCustomQuestions(getCustomQuestions(id));
  };

  const fetchCourseData = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get(`/courses/${id}/progress`).catch(() => ({ data: { is_enrolled: false, completed_lesson_ids: [] } }))
      ]);

      setCourse(cRes.data);
      setIsEnrolled(pRes.data.is_enrolled || isAdmin);
      setCompletedLessonIds(pRes.data.completed_lesson_ids || []);
      setProgressPercentage(pRes.data.progress_percentage || 0);

      // Select first lesson if not selected
      if (!activeLesson && cRes.data.modules?.length > 0 && cRes.data.modules[0].lessons?.length > 0) {
        setActiveLesson(cRes.data.modules[0].lessons[0]);
      }
    } catch (err) {
      console.error("Error loading course:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const handleEnrollFree = async () => {
    try {
      await api.post("/enrollments/", { course_id: parseInt(id) });
      setIsEnrolled(true);
      fetchCourseData();
      alert("🎉 Enrolled successfully! You now have full free access.");
    } catch (err) {
      alert(err.response?.data?.message || "Enrollment failed.");
    }
  };

  const handleMarkComplete = async (lessonId) => {
    try {
      await api.post(`/courses/lessons/${lessonId}/complete`);
      if (!completedLessonIds.includes(lessonId)) {
        setCompletedLessonIds([...completedLessonIds, lessonId]);
      }
      fetchCourseData();
    } catch (err) {
      console.error(err);
    }
  };

  // Admin functions
  const handleAddModule = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.post(`/courses/${id}/modules`, { title: moduleTitle });
      setModuleTitle("");
      setShowModuleModal(false);
      fetchCourseData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add module. Check that you are logged in as admin.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const formattedLesson = {
        ...lessonForm,
        video_url: getYouTubeEmbedUrl(lessonForm.video_url)
      };

      await api.post(`/courses/modules/${targetModuleId}/lessons`, formattedLesson);
      setLessonForm({ title: "", content: "", video_url: "", pdf_url: "" });
      setShowLessonModal(false);
      fetchCourseData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add lesson. Check that your admin session is active.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm("Delete this module and all its lessons?")) return;
    try {
      await api.delete(`/courses/modules/${moduleId}`);
      fetchCourseData();
    } catch (e) {
      alert("Could not delete module");
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      await api.delete(`/courses/lessons/${lessonId}`);
      if (activeLesson?.id === lessonId) setActiveLesson(null);
      fetchCourseData();
    } catch (e) {
      alert("Could not delete lesson");
    }
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: "center" }}>Loading StudentHub classroom...</div>;
  }

  if (!course) {
    return <div style={{ padding: 40 }}>Course not found.</div>;
  }

  const embedVideoUrl = activeLesson ? getYouTubeEmbedUrl(activeLesson.video_url) : "";
  const totalLessonsCount = course?.modules?.reduce((acc, m) => acc + (m.lessons?.length || 0), 0) || 0;
  const isCourseCompleted = (progressPercentage >= 100) || (totalLessonsCount > 0 && completedLessonIds.length >= totalLessonsCount);
  const showExamSection = isCourseCompleted || isAdmin;

  return (
    <div>
      {/* Top Breadcrumb & Controls */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <button
          className="secondary-btn"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
          onClick={() => navigate("/courses")}
        >
          <ArrowLeft size={16} /> Back to Courses
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {!isEnrolled && !isAdmin && (
            <button className="primary-btn" onClick={handleEnrollFree} style={{ background: "#10b981" }}>
              🎉 Enroll in Course for Free
            </button>
          )}

          {isAdmin && (
            <button
              className="primary-btn"
              onClick={() => setShowModuleModal(true)}
              style={{ display: "flex", alignItems: "center", gap: "6px" }}
            >
              <FolderPlus size={16} /> Add Module
            </button>
          )}
        </div>
      </div>

      {/* Main Course Layout: 2 Columns */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px" }}>
        
        {/* Left: Video Player, Notes, PDF Material */}
        <div>
          {activeLesson ? (
            <div className="content-card" style={{ padding: "26px", background: "#131620", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "18px", flexWrap: "wrap", gap: "12px" }}>
                <div>
                  <span style={{
                    fontSize: "11px",
                    fontWeight: "800",
                    background: "rgba(124, 110, 247, 0.15)",
                    color: "#a89cff",
                    border: "1px solid rgba(124, 110, 247, 0.3)",
                    padding: "3px 10px",
                    borderRadius: "6px",
                    letterSpacing: "0.5px"
                  }}>
                    LESSON
                  </span>
                  <h1 style={{ fontSize: "24px", fontWeight: "800", marginTop: "10px", color: "#fff", lineHeight: 1.25 }}>
                    {activeLesson.title}
                  </h1>
                </div>

                {isEnrolled && (
                  <button
                    className="primary-btn"
                    onClick={() => handleMarkComplete(activeLesson.id)}
                    style={{
                      background: completedLessonIds.includes(activeLesson.id)
                        ? "linear-gradient(135deg, #16a34a, #22c55e)"
                        : "linear-gradient(135deg, #6d60f0, #7c6ef7)",
                      boxShadow: completedLessonIds.includes(activeLesson.id)
                        ? "0 4px 14px rgba(34, 197, 94, 0.35)"
                        : "0 4px 14px rgba(109, 96, 240, 0.35)",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    <CheckCircle2 size={16} />
                    {completedLessonIds.includes(activeLesson.id) ? "Completed ✓" : "Mark as Complete"}
                  </button>
                )}
              </div>

              {/* Video Player */}
              {embedVideoUrl ? (
                <div style={{
                  position: "relative",
                  paddingTop: "56.25%",
                  background: "#000",
                  borderRadius: "14px",
                  overflow: "hidden",
                  marginBottom: "24px",
                  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)"
                }}>
                  <iframe
                    src={embedVideoUrl}
                    title={activeLesson.title}
                    style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div style={{
                  padding: "48px 20px",
                  textAlign: "center",
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px dashed rgba(255, 255, 255, 0.1)",
                  borderRadius: "14px",
                  marginBottom: "24px",
                  color: "#94a3b8"
                }}>
                  <PlayCircle size={44} style={{ margin: "0 auto 12px auto", opacity: 0.4, color: "#7c6ef7" }} />
                  <p style={{ margin: 0, fontSize: "14px" }}>No video player link attached for this lesson.</p>
                </div>
              )}

              {/* Downloadable PDF & Materials */}
              {activeLesson.pdf_url && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "rgba(59, 130, 246, 0.08)",
                  border: "1px solid rgba(59, 130, 246, 0.2)",
                  padding: "16px 20px",
                  borderRadius: "14px",
                  marginBottom: "24px",
                  flexWrap: "wrap",
                  gap: "12px"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{
                      width: "40px", height: "40px",
                      background: "rgba(59, 130, 246, 0.15)",
                      borderRadius: "10px",
                      display: "flex", alignItems: "center", justifyContent: "center"
                    }}>
                      <FileText size={22} color="#60a5fa" />
                    </div>
                    <div>
                      <strong style={{ color: "#fff", display: "block", fontSize: "14px" }}>
                        Download Lecture Notes &amp; PDF Material
                      </strong>
                      <span style={{ fontSize: "12.5px", color: "#93c5fd" }}>
                        Free companion study cheatsheet &amp; slides
                      </span>
                    </div>
                  </div>
                  <a
                    href={activeLesson.pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="primary-btn"
                    style={{
                      background: "linear-gradient(135deg, #2563eb, #3b82f6)",
                      boxShadow: "0 4px 14px rgba(37, 99, 235, 0.4)",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "13px"
                    }}
                  >
                    <Download size={15} /> Download PDF
                  </a>
                </div>
              )}

              {/* Lesson Text Content */}
              <div>
                <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#fff", marginBottom: "12px" }}>
                  Lesson Overview &amp; Notes
                </h3>
                <div style={{
                  lineHeight: "1.7",
                  color: "#cbd5e1",
                  whiteSpace: "pre-wrap",
                  fontSize: "14px",
                  background: "rgba(255, 255, 255, 0.02)",
                  padding: "18px",
                  borderRadius: "12px",
                  border: "1px solid rgba(255, 255, 255, 0.05)"
                }}>
                  {activeLesson.content || "No written notes provided for this lesson."}
                </div>
              </div>
            </div>
          ) : (
            <div className="content-card" style={{
              textAlign: "center",
              padding: "60px 24px",
              background: "#131620",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "20px"
            }}>
              <div style={{
                width: "64px", height: "64px",
                background: "rgba(124, 110, 247, 0.12)",
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 18px auto"
              }}>
                <BookOpen size={32} color="#7c6ef7" />
              </div>
              <h2 style={{ color: "#fff", fontSize: "24px", fontWeight: "800", marginBottom: "8px" }}>
                {course.name}
              </h2>
              <p style={{ color: "#94a3b8", maxWidth: "520px", margin: "0 auto 24px auto", fontSize: "14px", lineHeight: "1.6" }}>
                {course.description}
              </p>
              {!isEnrolled && !isAdmin && (
                <button
                  className="primary-btn"
                  onClick={handleEnrollFree}
                  style={{
                    background: "linear-gradient(135deg, #16a34a, #22c55e)",
                    boxShadow: "0 4px 14px rgba(34, 197, 94, 0.4)",
                    padding: "13px 26px",
                    fontSize: "14.5px"
                  }}
                >
                  🎉 Enroll Free to Start Watching Lessons
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Modules & Lessons Navigation Sidebar */}
        <div>
          {/* Certification Exam Portal Box - Only visible after completing the course (100%) or for admin */}
          {showExamSection && (
            <div className="content-card" style={{
              padding: "20px",
              marginBottom: "20px",
              background: "#131620",
              border: (localStorage.getItem(`quiz_score_${id}`) && parseInt(localStorage.getItem(`quiz_score_${id}`), 10) > 15)
                ? "1px solid rgba(74, 222, 128, 0.4)"
                : "1px solid rgba(124, 110, 247, 0.25)"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <Award
                  size={22}
                  color={(localStorage.getItem(`quiz_score_${id}`) && parseInt(localStorage.getItem(`quiz_score_${id}`), 10) > 15) ? "#4ade80" : "#7c6ef7"}
                />
                <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#fff", margin: 0 }}>
                  Certification Exam
                </h3>
              </div>

              <p style={{ fontSize: "12.5px", color: "#94a3b8", lineHeight: "1.4", marginBottom: "14px" }}>
                20 Questions &bull; 10s per question &bull; Score &gt; 15 to earn Certificate &bull; Anti-Cheat Protected
              </p>

              {localStorage.getItem(`quiz_score_${id}`) !== null && (
                parseInt(localStorage.getItem(`quiz_score_${id}`), 10) > 15 ? (
                  <div style={{
                    background: "rgba(34, 197, 94, 0.12)",
                    border: "1px solid rgba(34, 197, 94, 0.25)",
                    padding: "10px",
                    borderRadius: "10px",
                    marginBottom: "12px",
                    textAlign: "center"
                  }}>
                    <div style={{ color: "#4ade80", fontWeight: "800", fontSize: "13.5px" }}>
                      🏆 Exam Qualified ({localStorage.getItem(`quiz_score_${id}`)} / 20)
                    </div>
                    <small style={{ color: "#86efac", fontSize: "11px" }}>Official Distinction Certificate Ready</small>
                  </div>
                ) : (
                  <div style={{
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.25)",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    marginBottom: "12px",
                    fontSize: "12px",
                    color: "#fca5a5"
                  }}>
                    Previous score: <strong>{localStorage.getItem(`quiz_score_${id}`)}/20</strong> (&gt;15 required)
                  </div>
                )
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {localStorage.getItem(`quiz_score_${id}`) !== null && parseInt(localStorage.getItem(`quiz_score_${id}`), 10) > 15 && (
                  <button
                    className="primary-btn"
                    style={{
                      width: "100%",
                      justifyContent: "center",
                      background: "linear-gradient(135deg, #16a34a, #22c55e)",
                      boxShadow: "0 4px 14px rgba(34, 197, 94, 0.35)"
                    }}
                    onClick={() => navigate(`/courses/${id}/certificate`)}
                  >
                    <Award size={16} /> View &amp; Print Certificate
                  </button>
                )}

                <button
                  className={(localStorage.getItem(`quiz_score_${id}`) && parseInt(localStorage.getItem(`quiz_score_${id}`), 10) > 15) ? "secondary-btn" : "primary-btn"}
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => navigate(`/courses/${id}/quiz`)}
                >
                  <Sparkles size={16} />
                  {(localStorage.getItem(`quiz_score_${id}`) && parseInt(localStorage.getItem(`quiz_score_${id}`), 10) > 15)
                    ? "Retake Exam (10s / question)"
                    : "Take 20-Question Exam"}
                </button>
              </div>

              {isAdmin && (
                <div style={{ marginTop: "14px", paddingTop: "12px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                  <button
                    className="secondary-btn"
                    style={{
                      width: "100%",
                      fontSize: "12.5px",
                      padding: "8px 12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px"
                    }}
                    onClick={() => setShowQuestionsModal(true)}
                  >
                    <HelpCircle size={14} /> Admin: Manage Questions ({customQuestions.length})
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="content-card" style={{ padding: "20px", background: "#131620", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "20px" }}>
            <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#fff", marginBottom: "4px" }}>Course Curriculum</h3>
            <p style={{ fontSize: "12.5px", color: "#94a3b8", marginBottom: "16px" }}>
              {course.modules?.length || 0} Modules • 100% Free
            </p>

            {isEnrolled && (
              <div style={{
                marginBottom: "20px",
                background: "rgba(255, 255, 255, 0.03)",
                padding: "14px",
                borderRadius: "12px",
                border: "1px solid rgba(255, 255, 255, 0.08)"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: "700", marginBottom: "8px" }}>
                  <span style={{ color: "#94a3b8", letterSpacing: "0.5px" }}>YOUR PROGRESS</span>
                  <span style={{ color: "#4ade80", fontWeight: "800" }}>{progressPercentage}%</span>
                </div>
                <div style={{ width: "100%", height: "6px", background: "rgba(255, 255, 255, 0.08)", borderRadius: "9999px", overflow: "hidden" }}>
                  <div style={{
                    width: `${progressPercentage}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #10b981, #4ade80)",
                    borderRadius: "9999px",
                    boxShadow: "0 0 8px rgba(74, 222, 128, 0.5)"
                  }} />
                </div>
              </div>
            )}

            {/* Modules Accordion */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {course.modules?.length === 0 ? (
                <p style={{ fontSize: "13px", color: "#64748b", textAlign: "center", padding: "16px 0" }}>No modules published yet.</p>
              ) : (
                course.modules?.map((m) => (
                  <div key={m.id} style={{
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "14px",
                    overflow: "hidden",
                    background: "rgba(255, 255, 255, 0.02)"
                  }}>
                    <div style={{
                      background: "rgba(255, 255, 255, 0.04)",
                      padding: "12px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "1px solid rgba(255, 255, 255, 0.06)"
                    }}>
                      <strong style={{ fontSize: "13.5px", color: "#fff", fontWeight: "700" }}>{m.title}</strong>
                      {isAdmin && (
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            onClick={() => { setTargetModuleId(m.id); setShowLessonModal(true); }}
                            style={{
                              background: "rgba(124, 110, 247, 0.2)",
                              border: "1px solid rgba(124, 110, 247, 0.35)",
                              color: "#c4bdff",
                              borderRadius: "6px",
                              padding: "3px 8px",
                              fontSize: "11px",
                              fontWeight: "700",
                              cursor: "pointer"
                            }}
                            title="Add Lesson"
                          >
                            + Lesson
                          </button>
                          <button
                            onClick={() => handleDeleteModule(m.id)}
                            style={{
                              background: "rgba(239, 68, 68, 0.15)",
                              border: "1px solid rgba(239, 68, 68, 0.3)",
                              color: "#f87171",
                              borderRadius: "6px",
                              padding: "3px 7px",
                              fontSize: "11px",
                              cursor: "pointer"
                            }}
                            title="Delete Module"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Lessons list in module */}
                    <div style={{ padding: "6px" }}>
                      {m.lessons?.length === 0 ? (
                        <p style={{ fontSize: "12px", color: "#64748b", padding: "10px", margin: 0, textAlign: "center" }}>
                          No lessons in this module.
                        </p>
                      ) : (
                        m.lessons?.map((l) => {
                          const isCompleted = completedLessonIds.includes(l.id);
                          const isActive = activeLesson?.id === l.id;

                          return (
                            <div
                              key={l.id}
                              onClick={() => setActiveLesson(l)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "9px 12px",
                                borderRadius: "10px",
                                background: isActive ? "rgba(124, 110, 247, 0.2)" : "transparent",
                                border: isActive ? "1px solid rgba(124, 110, 247, 0.35)" : "1px solid transparent",
                                cursor: "pointer",
                                transition: "all 0.16s ease",
                                marginBottom: "3px"
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                {isCompleted ? (
                                  <CheckCircle2 size={16} color="#4ade80" />
                                ) : (
                                  <PlayCircle size={16} color={isActive ? "#a89cff" : "#64748b"} />
                                )}
                                <span style={{
                                  fontSize: "13px",
                                  fontWeight: isActive ? "700" : "500",
                                  color: isActive ? "#fff" : "#cbd5e1"
                                }}>
                                  {l.title}
                                </span>
                              </div>

                              {isAdmin && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleDeleteLesson(l.id); }}
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#f87171",
                                    cursor: "pointer",
                                    padding: "2px 4px",
                                    opacity: 0.7
                                  }}
                                  title="Delete Lesson"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Admin Modal: Add Module */}
      {showModuleModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 440 }}>
            <h3>Add Course Module</h3>
            <form onSubmit={handleAddModule} className="student-form" style={{ marginTop: "16px" }}>
              <label>Module Title</label>
              <input
                value={moduleTitle}
                onChange={e => setModuleTitle(e.target.value)}
                placeholder="e.g. Module 1: Cloud Architecture"
                required
              />
              <div className="form-actions">
                <button type="submit" className="primary-btn" disabled={actionLoading}>
                  {actionLoading ? "Saving..." : "Save Module"}
                </button>
                <button type="button" className="secondary-btn" onClick={() => setShowModuleModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Modal: Add Lesson */}
      {showLessonModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500 }}>
            <h3>Add Lesson & Learning Materials</h3>
            <form onSubmit={handleAddLesson} className="student-form" style={{ marginTop: "16px" }}>
              <label>Lesson Title</label>
              <input
                value={lessonForm.title}
                onChange={e => setLessonForm({ ...lessonForm, title: e.target.value })}
                placeholder="e.g. 1.1 Launching an EC2 Linux Server"
                required
              />

              <label>Video Player Link (Any YouTube URL)</label>
              <input
                value={lessonForm.video_url}
                onChange={e => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              />
              <small style={{ color: "#64748b", display: "block", marginTop: "2px", fontSize: "12px" }}>
                💡 Tip: Any YouTube link is automatically converted into an embed player link.
              </small>

              <label style={{ marginTop: "12px" }}>PDF Notes / Material Download URL</label>
              <input
                value={lessonForm.pdf_url}
                onChange={e => setLessonForm({ ...lessonForm, pdf_url: e.target.value })}
                placeholder="https://.../notes.pdf"
              />

              <label>Written Overview & Code Snippets</label>
              <textarea
                value={lessonForm.content}
                onChange={e => setLessonForm({ ...lessonForm, content: e.target.value })}
                placeholder="Summary notes, command line instructions..."
                rows={4}
              />

              <div className="form-actions">
                <button type="submit" className="primary-btn" disabled={actionLoading}>
                  {actionLoading ? "Publishing..." : "Publish Lesson"}
                </button>
                <button type="button" className="secondary-btn" onClick={() => setShowLessonModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Modal: Manage Course Exam Questions */}
      {showQuestionsModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 640, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontSize: "19px", color: "#fff" }}>
                Admin Exam Questions Portal
              </h3>
              <button
                onClick={() => setShowQuestionsModal(false)}
                style={{ background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "18px" }}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "20px" }}>
              Add custom exam questions for <strong>{course?.name}</strong>. Added questions will take precedence in the 20-question certification exam!
            </p>

            {/* Form to add a new question */}
            <form onSubmit={handleAddQuestion} className="student-form" style={{ background: "rgba(255,255,255,0.02)", padding: "16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.06)" }}>
              <h4 style={{ margin: "0 0 12px 0", color: "#a89cff", fontSize: "14px" }}>
                + Add New Exam Question
              </h4>

              <label>Question Statement</label>
              <textarea
                value={newQ.q}
                onChange={e => setNewQ({ ...newQ, q: e.target.value })}
                placeholder="e.g. Which command is used to launch a Docker container in detached mode?"
                rows={2}
                required
              />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "10px" }}>
                <div>
                  <label>Option A</label>
                  <input
                    value={newQ.optA}
                    onChange={e => setNewQ({ ...newQ, optA: e.target.value })}
                    placeholder="Option A"
                    required
                  />
                </div>
                <div>
                  <label>Option B</label>
                  <input
                    value={newQ.optB}
                    onChange={e => setNewQ({ ...newQ, optB: e.target.value })}
                    placeholder="Option B"
                    required
                  />
                </div>
                <div>
                  <label>Option C</label>
                  <input
                    value={newQ.optC}
                    onChange={e => setNewQ({ ...newQ, optC: e.target.value })}
                    placeholder="Option C"
                    required
                  />
                </div>
                <div>
                  <label>Option D</label>
                  <input
                    value={newQ.optD}
                    onChange={e => setNewQ({ ...newQ, optD: e.target.value })}
                    placeholder="Option D"
                    required
                  />
                </div>
              </div>

              <div style={{ marginTop: "12px" }}>
                <label>Select Correct Option</label>
                <select
                  value={newQ.a}
                  onChange={e => setNewQ({ ...newQ, a: parseInt(e.target.value, 10) })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#1a1f2c", color: "#fff", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  <option value={0}>Option A is Correct</option>
                  <option value={1}>Option B is Correct</option>
                  <option value={2}>Option C is Correct</option>
                  <option value={3}>Option D is Correct</option>
                </select>
              </div>

              <div className="form-actions" style={{ marginTop: "16px" }}>
                <button type="submit" className="primary-btn">
                  Save Question to Exam Pool
                </button>
              </div>
            </form>

            {/* Existing custom questions list */}
            <div style={{ marginTop: "24px" }}>
              <h4 style={{ fontSize: "14px", color: "#cbd5e1", marginBottom: "12px" }}>
                Custom Course Questions ({customQuestions.length})
              </h4>

              {customQuestions.length === 0 ? (
                <div style={{ textAlign: "center", padding: "16px", color: "#64748b", fontSize: "13px" }}>
                  No custom questions added yet. The system is using the 20 pre-configured industry questions for this category.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "250px", overflowY: "auto" }}>
                  {customQuestions.map((qItem, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: "12px 14px",
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "10px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "10px"
                      }}
                    >
                      <div style={{ fontSize: "13px" }}>
                        <strong style={{ color: "#fff" }}>Q{idx + 1}. {qItem.q}</strong>
                        <div style={{ color: "#94a3b8", fontSize: "12px", marginTop: "4px" }}>
                          A: {qItem.opts[0]} | B: {qItem.opts[1]} | C: {qItem.opts[2]} | D: {qItem.opts[3]}
                        </div>
                        <div style={{ color: "#4ade80", fontSize: "11.5px", marginTop: "2px", fontWeight: "700" }}>
                          ✓ Correct: Option {["A", "B", "C", "D"][qItem.a]} ({qItem.opts[qItem.a]})
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteQuestion(idx)}
                        style={{ background: "rgba(239, 68, 68, 0.15)", border: "none", color: "#f87171", borderRadius: "6px", padding: "6px 8px", cursor: "pointer" }}
                        title="Delete question"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginTop: "20px", textAlign: "right" }}>
              <button className="secondary-btn" onClick={() => setShowQuestionsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
