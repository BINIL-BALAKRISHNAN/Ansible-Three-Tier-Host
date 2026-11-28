
import { Pencil, Trash2, Eye } from "lucide-react";

function StudentTable({ students, onEdit, onDelete, onView }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Student</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Course</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="7">No students found.</td>
            </tr>
          ) : (
            students.map(student => (
              <tr key={student.id}>
                <td>{student.id}</td>

                <td>
                  <strong>{student.name}</strong>
                </td>

                <td>{student.email}</td>
                <td>{student.phone}</td>
                <td>{student.course}</td>

                <td>
                  <span className={`status ${student.status.toLowerCase()}`}>
                    {student.status}
                  </span>
                </td>

                <td>
                  <div className="action-buttons">
                    <button
                      className="view-btn"
                      onClick={() => onView(student)}
                      title="View"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      className="edit-btn"
                      onClick={() => onEdit(student)}
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => onDelete(student.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default StudentTable;
