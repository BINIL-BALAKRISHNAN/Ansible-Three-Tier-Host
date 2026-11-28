import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AddStudent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    date_of_birth: "",
    address: "",
    status: "Active",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/students/", form);
      alert("Student added successfully!");
      navigate("/students");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add student.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="content-card">
      <div className="page-heading">
        <h1>Add New Student</h1>
        <p>Enter the student's details below.</p>
      </div>

      {error && (
        <div style={{ color: "#dc2626", background: "#fee2e2", padding: "10px", borderRadius: "6px", marginBottom: "15px" }}>
          {error}
        </div>
      )}

      <form className="student-form" onSubmit={handleSubmit}>
        <label>Full Name</label>
        <input name="name" value={form.name} onChange={handleChange} required placeholder="Enter full name" />

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="Enter email" />

        <label>Phone</label>
        <input name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit phone number" />

        <label>Gender</label>
        <select name="gender" value={form.gender} onChange={handleChange}>
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <label>Date of Birth</label>
        <input name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} />

        <label>Address</label>
        <textarea name="address" value={form.address} onChange={handleChange} placeholder="Enter address" rows={3} />

        <label>Status</label>
        <select name="status" value={form.status} onChange={handleChange}>
          <option>Active</option>
          <option>Inactive</option>
        </select>

        <div className="form-actions">
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Saving..." : "Save Student"}
          </button>
          <button type="button" className="secondary-btn" onClick={() => navigate("/students")}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default AddStudent;
