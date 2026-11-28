import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, X, Pencil, Trash2, Eye, UserPlus } from "lucide-react";
import api from "../services/api";

function Students() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    date_of_birth: "",
    address: "",
    status: "Active"
  });
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const pageSize = 5;

  const fetchStudents = async () => {
    try {
      const { data } = await api.get("/students/");
      setStudents(data);
    } catch (e) {
      console.error("Failed to fetch students:", e);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = useMemo(() =>
    students.filter(s => {
      const matchSearch =
        (s.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (s.email || "").toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "All" || (s.status || "Active") === statusFilter;
      return matchSearch && matchStatus;
    }),
    [students, search, statusFilter]
  );

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);

  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student account?")) return;
    try {
      await api.delete(`/students/${id}`);
      setStudents(prev => prev.filter(s => s.id !== id));
      if (selectedStudent?.id === id) setSelectedStudent(null);
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed.");
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError("");
    try {
      await api.post("/students/", addForm);
      setShowAddModal(false);
      setAddForm({
        name: "",
        email: "",
        phone: "",
        gender: "",
        date_of_birth: "",
        address: "",
        status: "Active"
      });
      fetchStudents();
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to add student.");
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div>
      <div className="page-heading student-heading">
        <div>
          <h1>Student Accounts</h1>
          <p>Manage, monitor, and register student accounts on StudentHub.</p>
        </div>
        <button
          className="primary-btn"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
          onClick={() => { setModalError(""); setShowAddModal(true); }}
        >
          <UserPlus size={18} /> Add New Student
        </button>
      </div>

      <div className="stats-grid student-stats">
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Registered Students</p>
            <h2>{students.length}</h2>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <p>Active Students</p>
            <h2>{students.filter(s => (s.status || "Active") === "Active").length}</h2>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <p>Inactive Accounts</p>
            <h2>{students.filter(s => s.status === "Inactive").length}</h2>
          </div>
        </div>
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Student Directory</h2>
            <p>All active learners enrolled in StudentHub platform</p>
          </div>
        </div>

        <div className="student-filters">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Search by student name or email..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
            {search && <button onClick={() => setSearch("")}><X size={16} /></button>}
          </div>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {current.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                    No student accounts found. Click "Add New Student" to create one.
                  </td>
                </tr>
              ) : current.map(s => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.email}</td>
                  <td>{s.phone || "—"}</td>
                  <td>
                    <span className={`status ${(s.status || "active").toLowerCase()}`}>
                      {s.status || "Active"}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="view-btn"
                        onClick={() => setSelectedStudent(s)}
                        title="View Profile"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        className="edit-btn"
                        onClick={() => navigate(`/students/edit/${s.id}`, { state: { student: s } })}
                        title="Edit Student"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => deleteStudent(s.id)}
                        title="Delete Student"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>
            Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1} - {Math.min(page * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div>
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
            <span> {page} / {totalPages} </span>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      </section>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 500, width: "100%" }}>
            <button className="modal-close" onClick={() => setShowAddModal(false)}><X size={20} /></button>
            <h2>Add New Student</h2>
            <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "16px" }}>Create a student account with full login access.</p>

            {modalError && (
              <div style={{ color: "#dc2626", background: "#fee2e2", padding: "10px", borderRadius: "8px", marginBottom: "14px", fontSize: "14px" }}>
                {modalError}
              </div>
            )}

            <form className="student-form" onSubmit={handleCreateStudent}>
              <label>Full Name</label>
              <input
                value={addForm.name}
                onChange={e => setAddForm({ ...addForm, name: e.target.value })}
                required
                placeholder="e.g. John Doe"
              />

              <label>Email Address (Login Username)</label>
              <input
                type="email"
                value={addForm.email}
                onChange={e => setAddForm({ ...addForm, email: e.target.value })}
                required
                placeholder="e.g. john@example.com"
              />

              <label>Phone Number</label>
              <input
                value={addForm.phone}
                onChange={e => setAddForm({ ...addForm, phone: e.target.value })}
                placeholder="e.g. 9876543210"
              />

              <label>Gender</label>
              <select
                value={addForm.gender}
                onChange={e => setAddForm({ ...addForm, gender: e.target.value })}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <label>Date of Birth</label>
              <input
                type="date"
                value={addForm.date_of_birth}
                onChange={e => setAddForm({ ...addForm, date_of_birth: e.target.value })}
              />

              <label>Address</label>
              <textarea
                value={addForm.address}
                onChange={e => setAddForm({ ...addForm, address: e.target.value })}
                placeholder="Residential or college address..."
                rows={2}
              />

              <label>Account Status</label>
              <select
                value={addForm.status}
                onChange={e => setAddForm({ ...addForm, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="form-actions">
                <button type="submit" className="primary-btn" disabled={modalLoading}>
                  {modalLoading ? "Creating..." : "Create Student Account"}
                </button>
                <button type="button" className="secondary-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Detail Modal */}
      {selectedStudent && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 440 }}>
            <button className="modal-close" onClick={() => setSelectedStudent(null)}><X size={20} /></button>
            <h2 style={{ marginBottom: "16px" }}>Student Details</h2>
            <div style={{ display: "grid", gap: "10px", fontSize: "14px" }}>
              <p><strong>Name:</strong> {selectedStudent.name}</p>
              <p><strong>Email:</strong> {selectedStudent.email}</p>
              <p><strong>Phone:</strong> {selectedStudent.phone || "—"}</p>
              <p><strong>Gender:</strong> {selectedStudent.gender || "—"}</p>
              <p><strong>Date of Birth:</strong> {selectedStudent.date_of_birth || "—"}</p>
              <p><strong>Address:</strong> {selectedStudent.address || "—"}</p>
              <p><strong>Status:</strong> <span className={`status ${(selectedStudent.status || "active").toLowerCase()}`}>{selectedStudent.status || "Active"}</span></p>
              <p><strong>Account Role:</strong> Learner / Student</p>
            </div>
            <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button
                className="primary-btn"
                onClick={() => {
                  const s = selectedStudent;
                  setSelectedStudent(null);
                  navigate(`/students/edit/${s.id}`, { state: { student: s } });
                }}
              >
                Edit Student
              </button>
              <button className="secondary-btn" onClick={() => setSelectedStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;
