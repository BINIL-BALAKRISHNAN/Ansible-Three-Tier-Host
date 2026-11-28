import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlayCircle, Trash2, Search, X, CheckCircle, BookOpen } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Enrollments() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchEnrollments = async () => {
    try {
      const { data } = await api.get("/enrollments/");
      setEnrollments(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Remove enrollment?")) return;
    try {
      await api.delete(`/enrollments/${id}`);
      setEnrollments(prev => prev.filter(e => e.id !== id));
    } catch (e) {
      alert("Delete failed.");
    }
  };

  const filtered = enrollments.filter(e =>
    (e.course_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (e.student_name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-heading student-heading">
        <div>
          <h1>{isAdmin ? "Student Course Enrollments" : "My Enrolled Courses"}</h1>
          <p>{isAdmin ? "Monitor all enrolled students and course completion progress." : "Track your course progress and continue watching lessons."}</p>
        </div>
        {!isAdmin && (
          <button className="primary-btn" onClick={() => navigate("/courses")}>
            <BookOpen size={18} /> Browse More Free Courses
          </button>
        )}
      </div>

      <section className="content-card">
        <div className="student-filters">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Search by course or student name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button onClick={() => setSearch("")}><X size={16} /></button>}
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {isAdmin && <th>Student</th>}
                <th>Course Name</th>
                <th>Category</th>
                <th>Enrolled Date</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? "7" : "6"} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                    No enrollments found. Go to Browse Courses to enroll in free courses!
                  </td>
                </tr>
              ) : (
                filtered.map(e => (
                  <tr key={e.id}>
                    {isAdmin && (
                      <td>
                        <strong>{e.student_name || "Student"}</strong>
                        <div style={{ fontSize: "12px", color: "#64748b" }}>{e.student_email}</div>
                      </td>
                    )}
                    <td>
                      <strong>{e.course_name}</strong>
                    </td>
                    <td>
                      <span style={{ fontSize: "12px", background: "#f1f5f9", padding: "3px 8px", borderRadius: "6px" }}>
                        {e.course_category || "Technology"}
                      </span>
                    </td>
                    <td>{e.enrollment_date || "Recent"}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "90px", height: "6px", background: "#e2e8f0", borderRadius: "9999px" }}>
                          <div style={{ width: `${e.progress_percentage || 0}%`, height: "100%", background: "#4f46e5", borderRadius: "9999px" }} />
                        </div>
                        <span style={{ fontSize: "12px", fontWeight: "600" }}>{e.progress_percentage || 0}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`status ${(e.status || "active").toLowerCase()}`}>
                        {e.status || "Active"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="primary-btn"
                          style={{ padding: "6px 12px", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}
                          onClick={() => navigate(`/courses/${e.course_id}/learn`)}
                        >
                          <PlayCircle size={14} /> Continue Study
                        </button>
                        {isAdmin && (
                          <button className="delete-btn" onClick={() => handleDelete(e.id)} title="Delete Enrollment">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Enrollments;
