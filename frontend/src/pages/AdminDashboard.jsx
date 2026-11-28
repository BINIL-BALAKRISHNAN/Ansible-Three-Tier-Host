import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  BookOpen,
  ClipboardList,
  Plus,
  PlayCircle,
  Trash2,
  Pencil,
  FileText,
  Search,
  X,
  ShieldCheck,
  GraduationCap
} from "lucide-react";
import StatCard from "../components/StatCard";
import api from "../services/api";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("courses"); // 'courses', 'students', 'enrollments'
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Course Modal state
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    name: "",
    code: "",
    category: "AWS",
    duration: "6 Weeks",
    description: "",
    status: "Active"
  });

  const loadAllData = async () => {
    try {
      const [cRes, sRes, eRes] = await Promise.all([
        api.get("/courses/"),
        api.get("/students/"),
        api.get("/enrollments/")
      ]);
      setCourses(cRes.data);
      setStudents(sRes.data);
      setEnrollments(eRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse.id}`, courseForm);
      } else {
        await api.post("/courses/", courseForm);
      }
      setShowCourseModal(false);
      setEditingCourse(null);
      loadAllData();
    } catch (err) {
      alert("Failed to save course");
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      await api.delete(`/courses/${id}`);
      loadAllData();
    } catch (e) {
      alert("Delete failed");
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Remove this student account?")) return;
    try {
      await api.delete(`/students/${id}`);
      loadAllData();
    } catch (e) {
      alert("Delete failed");
    }
  };

  return (
    <div>
      {/* Top Admin Header */}
      <div style={{
        background: "linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%)",
        color: "#fff",
        padding: "28px 32px",
        borderRadius: "20px",
        marginBottom: "28px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 10px 25px rgba(185, 28, 28, 0.25)"
      }}>
        <div>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            background: "rgba(255,255,255,0.18)",
            padding: "4px 12px",
            borderRadius: "9999px",
            fontSize: "12px",
            fontWeight: "700",
            marginBottom: "10px"
          }}>
            <ShieldCheck size={14} /> ADMINISTRATOR CONTROL CONSOLE
          </div>
          <h1 style={{ fontSize: "28px", fontWeight: "800", margin: "0 0 6px 0" }}>
            Admin Management Portal
          </h1>
          <p style={{ color: "#fecaca", fontSize: "14px", margin: 0 }}>
            Create and edit courses, add video lessons, manage modules, upload PDF notes, and review student enrollments.
          </p>
        </div>

        <button
          className="primary-btn"
          style={{ background: "#fff", color: "#991b1b", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}
          onClick={() => {
            setEditingCourse(null);
            setCourseForm({ name: "", code: "", category: "AWS", duration: "6 Weeks", description: "", status: "Active" });
            setShowCourseModal(true);
          }}
        >
          <Plus size={18} /> Create New Course
        </button>
      </div>

      {/* Admin Stats */}
      <div className="stats-grid">
        <StatCard title="Total Courses" value={courses.length} icon={<BookOpen size={25} color="#b91c1c" />} description="Active courses in catalog" />
        <StatCard title="Total Students" value={students.length} icon={<Users size={25} color="#b91c1c" />} description="Registered student accounts" />
        <StatCard title="Course Enrollments" value={enrollments.length} icon={<ClipboardList size={25} color="#b91c1c" />} description="Active learner registrations" />
        <StatCard title="Platform Mode" value="Free Access" icon={<GraduationCap size={25} color="#b91c1c" />} description="StudentHub Platform" />
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: "flex", gap: "10px", margin: "24px 0 16px 0", borderBottom: "1px solid #e2e8f0", paddingBottom: "12px" }}>
        <button
          onClick={() => setActiveTab("courses")}
          style={{
            padding: "8px 20px",
            borderRadius: "10px",
            border: "none",
            background: activeTab === "courses" ? "#b91c1c" : "#f1f5f9",
            color: activeTab === "courses" ? "#fff" : "#475569",
            fontWeight: 700,
            cursor: "pointer"
          }}
        >
          📚 Courses & Curriculum ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab("students")}
          style={{
            padding: "8px 20px",
            borderRadius: "10px",
            border: "none",
            background: activeTab === "students" ? "#b91c1c" : "#f1f5f9",
            color: activeTab === "students" ? "#fff" : "#475569",
            fontWeight: 700,
            cursor: "pointer"
          }}
        >
          🎓 Registered Students ({students.length})
        </button>
        <button
          onClick={() => setActiveTab("enrollments")}
          style={{
            padding: "8px 20px",
            borderRadius: "10px",
            border: "none",
            background: activeTab === "enrollments" ? "#b91c1c" : "#f1f5f9",
            color: activeTab === "enrollments" ? "#fff" : "#475569",
            fontWeight: 700,
            cursor: "pointer"
          }}
        >
          📋 Enrollments ({enrollments.length})
        </button>
      </div>

      {/* TAB 1: COURSES MANAGEMENT */}
      {activeTab === "courses" && (
        <section className="content-card">
          <div className="section-heading" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2>Course Curriculum & Modules</h2>
              <p>Click "Manage Curriculum" on any course to add video links, modules, and PDF notes.</p>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Course Name</th>
                  <th>Category</th>
                  <th>Code</th>
                  <th>Duration</th>
                  <th>Modules</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td><span style={{ fontSize: "12px", background: "#f1f5f9", padding: "3px 8px", borderRadius: "6px" }}>{c.category}</span></td>
                    <td><code>{c.code}</code></td>
                    <td>{c.duration}</td>
                    <td><strong>{c.total_modules || 0} Modules</strong></td>
                    <td><span className={`status ${c.status.toLowerCase()}`}>{c.status}</span></td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="primary-btn"
                          style={{ padding: "6px 12px", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}
                          onClick={() => navigate(`/courses/${c.id}/learn`)}
                        >
                          <BookOpen size={14} /> Manage Curriculum
                        </button>
                        <button
                          className="edit-btn"
                          onClick={() => { setEditingCourse(c); setCourseForm({ ...c }); setShowCourseModal(true); }}
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteCourse(c.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: STUDENTS MANAGEMENT */}
      {activeTab === "students" && (
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Student Accounts</h2>
              <p>All registered students learning on StudentHub.</p>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student Name</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td>#{s.id}</td>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.email}</td>
                    <td><span style={{ fontSize: "12px", background: "#dcfce7", color: "#15803d", padding: "3px 8px", borderRadius: "6px", fontWeight: "700" }}>STUDENT</span></td>
                    <td>
                      <button className="delete-btn" onClick={() => handleDeleteStudent(s.id)} title="Remove Account">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: ENROLLMENTS */}
      {activeTab === "enrollments" && (
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Student Learning & Enrollments</h2>
              <p>Active course registrations and progress.</p>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course Enrolled</th>
                  <th>Enrollment Date</th>
                  <th>Progress</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map(e => (
                  <tr key={e.id}>
                    <td>
                      <strong>{e.student_name || "Student"}</strong>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>{e.student_email}</div>
                    </td>
                    <td><strong>{e.course_name}</strong></td>
                    <td>{e.enrollment_date || "Recent"}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "90px", height: "6px", background: "#e2e8f0", borderRadius: "9999px" }}>
                          <div style={{ width: `${e.progress_percentage || 0}%`, height: "100%", background: "#10b981", borderRadius: "9999px" }} />
                        </div>
                        <span style={{ fontSize: "12px", fontWeight: "600" }}>{e.progress_percentage || 0}%</span>
                      </div>
                    </td>
                    <td><span className={`status ${(e.status || "active").toLowerCase()}`}>{e.status || "Active"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add / Edit Course Modal */}
      {showCourseModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 520, width: "100%" }}>
            <button className="modal-close" onClick={() => setShowCourseModal(false)}><X size={20} /></button>
            <h2>{editingCourse ? "Edit Course" : "Create New Course"}</h2>
            
            <form className="student-form" onSubmit={handleSaveCourse} style={{ marginTop: "16px" }}>
              <label>Course Name</label>
              <input
                value={courseForm.name}
                onChange={e => setCourseForm({ ...courseForm, name: e.target.value })}
                required
                placeholder="e.g. Kubernetes Cluster Administration"
              />

              <label>Course Code</label>
              <input
                value={courseForm.code}
                onChange={e => setCourseForm({ ...courseForm, code: e.target.value })}
                required
                placeholder="e.g. K8S-301"
              />

              <label>Category</label>
              <select
                value={courseForm.category}
                onChange={e => setCourseForm({ ...courseForm, category: e.target.value })}
              >
                <option value="AWS">AWS</option>
                <option value="DevOps">DevOps</option>
                <option value="Python">Python</option>
                <option value="Docker">Docker</option>
                <option value="Kubernetes">Kubernetes</option>
                <option value="Java">Java</option>
                <option value="Linux">Linux</option>
                <option value="Web Development">Web Development</option>
              </select>

              <label>Duration</label>
              <input
                value={courseForm.duration}
                onChange={e => setCourseForm({ ...courseForm, duration: e.target.value })}
                placeholder="e.g. 6 Weeks"
              />

              <label>Course Description</label>
              <textarea
                value={courseForm.description}
                onChange={e => setCourseForm({ ...courseForm, description: e.target.value })}
                rows={3}
                placeholder="What will students learn in this free course?"
              />

              <div className="form-actions">
                <button type="submit" className="primary-btn" style={{ background: "#b91c1c" }}>
                  {editingCourse ? "Update Course" : "Create Course"}
                </button>
                <button type="button" className="secondary-btn" onClick={() => setShowCourseModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
