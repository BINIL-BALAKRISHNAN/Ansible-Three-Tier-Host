import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users, BookOpen, GraduationCap, ClipboardList,
  PlayCircle, ArrowRight, Sparkles, CheckCircle2,
  Zap, Trophy, TrendingUp, Clock, Award
} from "lucide-react";
import StatCard from "../components/StatCard";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

/* ─── Category colour map ─────────────────── */
const CAT_COLORS = {
  AWS:              { bg: "rgba(251,146,60,0.15)",  color: "#fb923c", dot: "#f97316" },
  DevOps:          { bg: "rgba(99,102,241,0.15)",  color: "#818cf8", dot: "#6366f1" },
  Docker:          { bg: "rgba(14,165,233,0.15)",  color: "#38bdf8", dot: "#0ea5e9" },
  Python:          { bg: "rgba(234,179,8,0.15)",   color: "#facc15", dot: "#eab308" },
  Kubernetes:      { bg: "rgba(74,222,128,0.15)",  color: "#4ade80", dot: "#22c55e" },
  Linux:           { bg: "rgba(249,115,22,0.15)",  color: "#fb923c", dot: "#ea580c" },
  Java:            { bg: "rgba(239,68,68,0.15)",   color: "#f87171", dot: "#ef4444" },
  "Web Development":{ bg:"rgba(167,139,250,0.15)", color: "#c084fc", dot: "#a855f7" },
  Technology:      { bg: "rgba(124,110,247,0.15)", color: "#a89cff", dot: "#7c6ef7" },
};

function getCat(cat) {
  return CAT_COLORS[cat] || { bg: "rgba(124,110,247,0.15)", color: "#a89cff", dot: "#7c6ef7" };
}

/* ─── Animated Progress Bar ───────────────── */
function ProgressBar({ pct, color = "#7c6ef7" }) {
  return (
    <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.08)", borderRadius: "9999px", overflow: "hidden", marginBottom: "14px" }}>
      <div style={{
        width: `${pct || 0}%`, height: "100%",
        background: `linear-gradient(90deg, ${color}, ${color}cc)`,
        borderRadius: "9999px",
        transition: "width 1s ease",
        boxShadow: `0 0 8px ${color}80`
      }} />
    </div>
  );
}

function Dashboard() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ totalStudents: 0, totalCourses: 0, myEnrollments: 0, completedCourses: 0 });
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cRes, eRes] = await Promise.all([api.get("/courses/"), api.get("/enrollments/")]);
        setCourses(cRes.data);
        setEnrollments(eRes.data);
        let studentCount = 0;
        if (isAdmin) {
          try { const sRes = await api.get("/students/"); studentCount = sRes.data.length; } catch (e) {}
        }
        const completed = eRes.data.filter(e => e.status === "Completed" || e.progress_percentage === 100).length;
        setStats({ totalStudents: studentCount, totalCourses: cRes.data.length, myEnrollments: eRes.data.length, completedCourses: completed });
      } catch (err) { console.error("Dashboard fetch error:", err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [isAdmin]);

  return (
    <div>
      {/* ── Welcome Banner ─────────────────── */}
      <div style={{
        background: "linear-gradient(135deg, #1a1540 0%, #231d60 50%, #1e1040 100%)",
        border: "1px solid rgba(124,110,247,0.25)",
        color: "#fff",
        padding: "32px 36px",
        borderRadius: "22px",
        marginBottom: "26px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "20px",
        boxShadow: "0 20px 60px rgba(109,96,240,0.2), inset 0 1px 0 rgba(255,255,255,0.08)",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* decorative blobs */}
        <div style={{ position:"absolute", top:"-40px", right:"80px", width:"200px", height:"200px", background:"radial-gradient(circle, rgba(124,110,247,0.25) 0%, transparent 70%)", pointerEvents:"none" }} />
        <div style={{ position:"absolute", bottom:"-30px", right:"250px", width:"150px", height:"150px", background:"radial-gradient(circle, rgba(99,215,187,0.1) 0%, transparent 70%)", pointerEvents:"none" }} />

        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:"6px", background:"rgba(124,110,247,0.2)", border:"1px solid rgba(124,110,247,0.3)", padding:"4px 12px", borderRadius:"9999px", fontSize:"11px", fontWeight:"800", letterSpacing:"0.8px", marginBottom:"14px", color:"#c4bdff" }}>
            <Sparkles size={12} /> {isAdmin ? "ADMINISTRATOR PORTAL" : "STUDENT LEARNING PORTAL"}
          </div>
          <h1 style={{ fontSize:"30px", fontWeight:"900", marginBottom:"8px", lineHeight:1.1 }}>
            Welcome back, <span style={{ background:"linear-gradient(90deg,#a89cff,#c4bdff)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{user?.name || "Learner"}</span>! 👋
          </h1>
          <p style={{ color:"#9b92cc", fontSize:"14.5px", maxWidth:"520px", lineHeight:1.6 }}>
            {isAdmin
              ? "Full admin control. Manage courses, modules, lessons & monitor student enrollments from here."
              : "Continue your learning journey. Watch video lectures, download notes, and master tech skills — 100% free."}
          </p>
        </div>
        <div style={{ position:"relative", zIndex:1, flexShrink:0 }}>
          <button className="primary-btn" style={{ padding:"13px 26px", fontSize:"14.5px", fontWeight:"800" }} onClick={() => navigate("/courses")}>
            {isAdmin ? <BookOpen size={18} /> : <PlayCircle size={18} />}
            {isAdmin ? "Manage Courses" : "Explore Courses"}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* ── Stats Grid ─────────────────────── */}
      <div className="stats-grid">
        {isAdmin ? (
          <>
            <StatCard title="Registered Students" value={stats.totalStudents} icon={<Users size={23} />} description="Active accounts" />
            <StatCard title="Available Courses"   value={stats.totalCourses}  icon={<BookOpen size={23} />} description="Free tech programs" />
            <StatCard title="Total Enrollments"   value={stats.myEnrollments} icon={<ClipboardList size={23} />} description="All registrations" />
            <StatCard title="Completed Programs"  value={stats.completedCourses} icon={<GraduationCap size={23} />} description="100% completions" />
          </>
        ) : (
          <>
            <StatCard title="Enrolled Courses"    value={stats.myEnrollments}    icon={<ClipboardList size={23} />} description="In progress" />
            <StatCard title="Available Courses"   value={stats.totalCourses}     icon={<BookOpen size={23} />} description="100% free" />
            <StatCard title="Completed"           value={stats.completedCourses} icon={<CheckCircle2 size={23} />} description="Completed" />
            <StatCard title="Learning Streak"     value="🔥 Active"             icon={<Zap size={23} />} description="Keep going!" />
          </>
        )}
      </div>

      {/* ── Continue Learning Section (students) ─ */}
      {!isAdmin && enrollments.length > 0 && (
        <section style={{ marginBottom: "26px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"18px" }}>
            <div>
              <h2 style={{ color:"#fff", fontWeight:"800", fontSize:"20px", marginBottom:"4px" }}>
                <TrendingUp size={20} style={{ marginRight:8, verticalAlign:"middle", color:"#7c6ef7" }} />
                Continue Learning
              </h2>
              <p style={{ color:"#6b7280", fontSize:"13.5px" }}>Pick up where you left off</p>
            </div>
            <Link to="/enrollments" style={{ color:"#a89cff", fontWeight:"600", fontSize:"13.5px", textDecoration:"none", display:"flex", alignItems:"center", gap:"4px" }}>
              View All Enrolled <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:"18px" }}>
            {enrollments.slice(0, 3).map((enr) => {
              const cat = getCat(enr.course_category);
              const pct = enr.progress_percentage || 0;
              return (
                <div key={enr.id} style={{
                  background: "#131620",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "18px",
                  padding: "22px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                  transition: "border-color 0.2s, transform 0.2s, box-shadow 0.2s",
                  cursor: "pointer",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.3)"
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = cat.dot + "55"; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 12px 32px rgba(0,0,0,0.4), 0 0 0 1px ${cat.dot}44`; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.3)"; }}
                >
                  <div>
                    <span style={{ fontSize:"11px", fontWeight:"800", background: cat.bg, color: cat.color, padding:"3px 10px", borderRadius:"6px", letterSpacing:"0.4px" }}>
                      {enr.course_category || "Technology"}
                    </span>
                    <h3 style={{ fontSize:"17px", fontWeight:"800", margin:"12px 0 4px", color:"#fff", lineHeight:1.2 }}>
                      {enr.course_name}
                    </h3>
                    <p style={{ fontSize:"12.5px", color:"#6b7280", display:"flex", alignItems:"center", gap:"5px" }}>
                      <Clock size={12} /> Enrolled: {enr.enrollment_date || "Recent"}
                    </p>
                  </div>

                  <div>
                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:"13px", fontWeight:"700", marginBottom:"8px", color:"#c6cdd9" }}>
                      <span>Progress</span>
                      <span style={{ color: pct === 100 ? "#60a5fa" : cat.color }}>{pct}%</span>
                    </div>
                    <ProgressBar pct={pct} color={pct === 100 ? "#60a5fa" : cat.dot} />

                    {localStorage.getItem(`quiz_score_${enr.course_id}`) !== null &&
                     parseInt(localStorage.getItem(`quiz_score_${enr.course_id}`), 10) > 15 ? (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          className="primary-btn"
                          style={{
                            flex: 1,
                            justifyContent: "center",
                            background: "linear-gradient(135deg,#16a34a,#22c55e)",
                            boxShadow: "0 4px 14px rgba(34,197,94,0.35)",
                            padding: "9px 12px",
                            fontSize: "12.5px"
                          }}
                          onClick={() => navigate(`/courses/${enr.course_id}/certificate`)}
                        >
                          <Award size={15} /> Certificate
                        </button>
                        <button
                          className="secondary-btn"
                          style={{ padding: "9px 12px", fontSize: "12.5px" }}
                          onClick={() => navigate(`/courses/${enr.course_id}/learn`)}
                          title="Open Classroom"
                        >
                          <PlayCircle size={15} />
                        </button>
                      </div>
                    ) : (
                      <button
                        className="primary-btn"
                        style={{ width:"100%", justifyContent:"center", background: pct === 100 ? "linear-gradient(135deg,#2563eb,#3b82f6)" : undefined, boxShadow: pct === 100 ? "0 4px 14px rgba(37,99,235,0.45)" : undefined }}
                        onClick={() => navigate(`/courses/${enr.course_id}/learn`)}
                      >
                        {pct === 100 ? <><Trophy size={16} /> Review &amp; Take Exam</> : <><PlayCircle size={16} /> Resume Learning</>}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Explore / Platform Courses ─────── */}
      <section style={{
        background: "#131620",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: "20px",
        padding: "26px"
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"22px" }}>
          <div>
            <h2 style={{ color:"#fff", fontWeight:"800", fontSize:"20px", marginBottom:"4px" }}>
              {isAdmin ? "Platform Courses" : "Explore Recommended Courses"}
            </h2>
            <p style={{ color:"#6b7280", fontSize:"13.5px" }}>AWS, DevOps, Docker, Python & more — 100% Free</p>
          </div>
          <Link to="/courses" style={{ color:"#a89cff", fontWeight:"700", fontSize:"13.5px", textDecoration:"none", display:"flex", alignItems:"center", gap:"4px", background:"rgba(124,110,247,0.1)", padding:"8px 14px", borderRadius:"9px", border:"1px solid rgba(124,110,247,0.2)" }}>
            Browse Catalog <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign:"center", padding:"40px", color:"#454c5e" }}>Loading courses...</div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))", gap:"18px" }}>
            {courses.slice(0, 4).map(c => {
              const cat = getCat(c.category);
              return (
                <div key={c.id} style={{
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "16px",
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "16px",
                  transition: "all 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = cat.dot + "55"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  {/* top: FREE badge + duration */}
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontSize:"10.5px", fontWeight:"800", background:"rgba(74,222,128,0.12)", color:"#4ade80", padding:"3px 9px", borderRadius:"6px", border:"1px solid rgba(74,222,128,0.2)", letterSpacing:"0.5px" }}>
                      FREE COURSE
                    </span>
                    <span style={{ fontSize:"12px", color:"#6b7280", fontWeight:"600", display:"flex", alignItems:"center", gap:"4px" }}>
                      <Clock size={12} /> {c.duration}
                    </span>
                  </div>

                  {/* category tag + title */}
                  <div>
                    <span style={{ fontSize:"11px", fontWeight:"700", background: cat.bg, color: cat.color, padding:"2px 8px", borderRadius:"5px", display:"inline-block", marginBottom:"10px" }}>
                      {c.category}
                    </span>
                    <h3 style={{ fontSize:"16.5px", fontWeight:"800", color:"#fff", marginBottom:"8px", lineHeight:1.25 }}>
                      {c.name}
                    </h3>
                    <p style={{ fontSize:"13px", color:"#6b7280", lineHeight:1.5 }}>
                      {c.description ? c.description.slice(0, 90) + "…" : "Hands-on modules, video lectures, and PDF downloads."}
                    </p>
                  </div>

                  {/* modules count + button */}
                  <div>
                    <div style={{ fontSize:"12px", color: cat.color, fontWeight:"700", marginBottom:"12px", display:"flex", alignItems:"center", gap:"5px" }}>
                      <BookOpen size={12} /> {c.total_modules || 0} Modules Published
                    </div>
                    <button
                      className="primary-btn"
                      style={{ width:"100%", justifyContent:"center" }}
                      onClick={() => navigate(`/courses/${c.id}/learn`)}
                    >
                      <PlayCircle size={15} /> {isAdmin ? "View Curriculum" : "View & Enroll Free"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
