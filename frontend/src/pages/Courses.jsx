import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Search, X, BookOpen, PlayCircle, Clock, Sparkles } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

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

function Courses() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState({
    name: "",
    code: "",
    category: "AWS",
    duration: "6 Weeks",
    fee: "0",
    description: "",
    status: "Active"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchCourses = async () => {
    try {
      const { data } = await api.get("/courses/");
      setCourses(data);
    } catch (e) {
      console.error("Failed to fetch courses:", e);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const categories = ["All", "AWS", "DevOps", "Python", "Docker", "Java", "Kubernetes", "Linux", "Web Development"];

  const filtered = courses.filter(c => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === "All" || c.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const openAdd = () => {
    setEditingCourse(null);
    setForm({
      name: "",
      code: "",
      category: "AWS",
      duration: "6 Weeks",
      fee: "0",
      description: "",
      status: "Active"
    });
    setError("");
    setShowModal(true);
  };

  const openEdit = (course) => {
    setEditingCourse(course);
    setForm({ ...course });
    setError("");
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course and its modules?")) return;
    try {
      await api.delete(`/courses/${id}`);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse.id}`, form);
      } else {
        await api.post("/courses/", form);
      }
      setShowModal(false);
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save course.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
      {/* Page Heading */}
      <div className="page-heading student-heading" style={{ marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "900", color: "#fff", marginBottom: "6px" }}>
            {isAdmin ? "Manage Tech Courses" : "Explore Free Courses"}
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "14px" }}>
            Master AWS, DevOps, Python, Docker, Kubernetes & more with free video lessons and certificates.
          </p>
        </div>
        {isAdmin && (
          <button className="primary-btn" onClick={openAdd} style={{ padding: "11px 20px" }}>
            <Plus size={18} /> Add New Course
          </button>
        )}
      </div>

      {/* Filter Chips & Search Bar */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "16px",
        marginBottom: "28px"
      }}>
        {/* Category Pills */}
        <div style={{
          display: "flex",
          gap: "8px",
          overflowX: "auto",
          paddingBottom: "4px",
          scrollbarWidth: "none"
        }}>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: "8px 18px",
                  borderRadius: "9999px",
                  border: isSelected ? "1px solid #7c6ef7" : "1px solid rgba(255, 255, 255, 0.08)",
                  background: isSelected ? "linear-gradient(135deg, #6d60f0, #7c6ef7)" : "rgba(255, 255, 255, 0.04)",
                  color: isSelected ? "#fff" : "#94a3b8",
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "all 0.18s ease",
                  boxShadow: isSelected ? "0 4px 14px rgba(109, 96, 240, 0.35)" : "none"
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search Input Bar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: "#131620",
          border: "1px solid rgba(255, 255, 255, 0.09)",
          borderRadius: "12px",
          padding: "9px 16px",
          width: "100%",
          maxWidth: "340px",
          transition: "border-color 0.2s"
        }}>
          <Search size={16} color="#7c6ef7" />
          <input
            placeholder="Search courses by name or code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              background: "transparent",
              border: "none",
              color: "#fff",
              outline: "none",
              fontSize: "13.5px",
              width: "100%"
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", display: "flex" }}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Course Cards Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: "22px"
      }}>
        {filtered.length === 0 ? (
          <div style={{
            padding: "60px 20px",
            gridColumn: "1/-1",
            textAlign: "center",
            background: "#131620",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "20px",
            color: "#94a3b8"
          }}>
            <BookOpen size={40} color="#7c6ef7" style={{ margin: "0 auto 12px", opacity: 0.6 }} />
            <h3 style={{ color: "#fff", fontSize: "18px", marginBottom: "6px" }}>No courses found</h3>
            <p style={{ fontSize: "14px", color: "#64748b" }}>Try searching for a different keyword or selecting "All".</p>
          </div>
        ) : (
          filtered.map(c => {
            const cat = getCat(c.category);
            return (
              <div
                key={c.id}
                style={{
                  background: "#131620",
                  borderRadius: "20px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
                  transition: "all 0.22s ease",
                  position: "relative"
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = cat.dot + "66";
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = `0 16px 40px rgba(0,0,0,0.5), 0 0 0 1px ${cat.dot}33`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.35)";
                }}
              >
                <div>
                  {/* Top Badges */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{
                        fontSize: "11px",
                        fontWeight: "800",
                        background: "rgba(74, 222, 128, 0.12)",
                        color: "#4ade80",
                        border: "1px solid rgba(74, 222, 128, 0.25)",
                        padding: "3px 9px",
                        borderRadius: "6px",
                        letterSpacing: "0.5px"
                      }}>
                        100% FREE
                      </span>
                      <span style={{
                        fontSize: "11px",
                        fontWeight: "700",
                        background: cat.bg,
                        color: cat.color,
                        padding: "3px 8px",
                        borderRadius: "6px"
                      }}>
                        {c.category}
                      </span>
                    </div>

                    <span style={{ fontSize: "12px", fontWeight: "600", color: "#6b7280", display: "flex", alignItems: "center", gap: "4px" }}>
                      <Clock size={12} /> {c.duration || "Self-Paced"}
                    </span>
                  </div>

                  {/* Course Title */}
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#fff", marginBottom: "8px", lineHeight: 1.3 }}>
                    {c.name}
                  </h3>

                  {/* Course Description */}
                  <p style={{ fontSize: "13.5px", color: "#94a3b8", lineHeight: "1.5", marginBottom: "16px" }}>
                    {c.description ? (c.description.length > 95 ? c.description.slice(0, 95) + "..." : c.description) : "Comprehensive video lessons, hands-on labs, and certification."}
                  </p>

                  {/* Modules count */}
                  <div style={{ fontSize: "12px", color: cat.color, fontWeight: "700", marginBottom: "20px", display: "flex", alignItems: "center", gap: "5px" }}>
                    <BookOpen size={13} /> {c.total_modules || 0} Modules Published
                  </div>
                </div>

                {/* Actions */}
                <div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      className="primary-btn"
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        padding: "11px"
                      }}
                      onClick={() => navigate(`/courses/${c.id}/learn`)}
                    >
                      <PlayCircle size={16} />
                      {isAdmin ? "Manage Curriculum" : "View & Study Free"}
                    </button>

                    {isAdmin && (
                      <>
                        <button
                          className="secondary-btn"
                          onClick={() => openEdit(c)}
                          title="Edit Info"
                          style={{ padding: "8px 12px" }}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="secondary-btn"
                          onClick={() => handleDelete(c.id)}
                          title="Delete Course"
                          style={{ padding: "8px 12px", color: "#f87171" }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Admin Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 520, width: "100%" }}>
            <button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            <h2>{editingCourse ? "Edit Course" : "Create Free Course"}</h2>
            {error && (
              <div style={{ color: "#f87171", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.3)", padding: "10px", borderRadius: "8px", marginBottom: "12px", fontSize: "13px" }}>
                {error}
              </div>
            )}

            <form className="student-form" onSubmit={handleSubmit}>
              <label>Course Name</label>
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
                placeholder="e.g. AWS Cloud Architecture"
              />

              <label>Course Code</label>
              <input
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value })}
                required
                placeholder="e.g. AWS-202"
              />

              <label>Technology / Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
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

              <label>Estimated Duration</label>
              <input
                value={form.duration}
                onChange={e => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 6 Weeks"
              />

              <label>Course Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={3}
                placeholder="What will students learn in this free course?"
              />

              <div className="form-actions">
                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? "Saving..." : editingCourse ? "Save Changes" : "Publish Course"}
                </button>
                <button type="button" className="secondary-btn" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Courses;
