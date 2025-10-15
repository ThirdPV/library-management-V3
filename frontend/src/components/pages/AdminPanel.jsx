// components/pages/AdminPanel.jsx
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import ThemeSwitcher from "../ThemeSwitcher";

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    registration_id: "",
  });
  const [loading, setLoading] = useState(false);

  // Modal states
  const [selectedUser, setSelectedUser] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    id: null,
    name: "",
    email: "",
    password: "",
    role: "",
  });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data.data || res.data);
    } catch (err) {
      console.error(err?.response?.data || err);
      if (err?.response?.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
      } else {
        alert("⚠️ Error fetching users.");
      }
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateRole = async (id, role) => {
    if (user.role !== "ADMIN") {
      alert("❌ Only the admin can modify roles.");
      return;
    }
    try {
      await api.put(`/users/${id}/role`, { role });
      await fetchUsers();
      alert("✅ Role updated successfully!");
    } catch (err) {
      console.error(err?.response?.data || err);
      alert("⚠️ Error updating role.");
    }
  };

  const deleteUser = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this user? This action cannot be undone."
      )
    ) {
      return;
    }

    if (user.role !== "ADMIN") {
      alert("❌ Only the admin can delete users.");
      return;
    }

    try {
      await api.delete(`/users/${id}`);
      await fetchUsers();
      alert("✅ User deleted successfully!");
    } catch (err) {
      console.error(err?.response?.data || err);
      alert("⚠️ " + (err?.response?.data?.message || "Error deleting user."));
    }
  };

  // Create student
  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/users/create-student", form);
      alert("✅ Student account created successfully!");
      setForm({ name: "", email: "", password: "", registration_id: "" });
      await fetchUsers();
    } catch (err) {
      console.error(err?.response?.data || err);
      alert("⚠️ Error creating student account.");
    } finally {
      setLoading(false);
    }
  };

  // View modal
  const openViewModal = async (id) => {
    try {
      const res = await api.get(`/users/${id}`);
      setSelectedUser(res.data);
      setIsViewModalOpen(true);
    } catch (err) {
      console.error(err?.response?.data || err);
      alert("⚠️ Error fetching user details.");
    }
  };

  // Edit modal
  const openEditModal = async (id) => {
    try {
      const res = await api.get(`/users/${id}`);
      const u = res.data;
      setEditData({
        id: u.id,
        name: u.name || "",
        email: u.email || "",
        password: "",
        role: u.role || "STUDENT",
      });
      setIsEditModalOpen(true);
    } catch (err) {
      console.error(err?.response?.data || err);
      alert("⚠️ Error loading user data for editing.");
    }
  };

  const saveEdit = async () => {
    const { id, name, email, password, role } = editData;
    if (!id) return alert("No user selected.");

    const payload = {};
    if (name) payload.name = name;
    if (email) payload.email = email;
    if (role) payload.role = role;
    if (password) payload.password = password;

    try {
      await api.put(`/users/${id}`, payload);
      alert("✅ User updated successfully!");
      setIsEditModalOpen(false);
      setEditData({ id: null, name: "", email: "", password: "", role: "" });
      await fetchUsers();
    } catch (err) {
      console.error(err?.response?.data || err);
      const message =
        err?.response?.data?.message || "Error updating user details.";
      alert("⚠️ " + message);
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>⚙️ User Management</h2>
      </div>

      {/* Create Student */}
      {(user.role === "ADMIN" || user.role === "LIBRARIAN") && (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <h5 className="card-title">🧑‍🎓 Create Student Account</h5>
            <form onSubmit={handleCreateStudent} className="row g-2">
              <div className="col-md-3">
                <input
                  className="form-control"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-3">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  type="password"
                  className="form-control"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  className="form-control"
                  placeholder="Registration ID"
                  value={form.registration_id}
                  onChange={(e) =>
                    setForm({ ...form, registration_id: e.target.value })
                  }
                  required
                />
              </div>
              <div className="col-md-2 d-flex align-items-center">
                <button
                  type="submit"
                  className="btn btn-dark"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Users */}
      {user.role === "ADMIN" && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title">👥 Manage Users</h5>

            <div className="table-responsive">
              <table className="table table-striped table-hover table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Change Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length > 0 ? (
                    users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                        <td>
                          {u.id === user.id ? (
                            <span>—</span>
                          ) : (
                            <select
                              className="form-select form-select-sm"
                              onChange={(e) => updateRole(u.id, e.target.value)}
                              defaultValue={u.role}
                            >
                              <option value="STUDENT">Student</option>
                              <option value="LIBRARIAN">Librarian</option>
                              <option value="ADMIN">Admin</option>
                            </select>
                          )}
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              onClick={() => openViewModal(u.id)}
                              className="btn btn-primary btn-sm"
                            >
                              View
                            </button>
                            <button
                              onClick={() => openEditModal(u.id)}
                              className="btn btn-warning btn-sm"
                            >
                              Edit
                            </button>
                            {u.id !== user.id && (
                              <button
                                onClick={() => deleteUser(u.id)}
                                className="btn btn-danger btn-sm"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5">No users found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {isViewModalOpen && selectedUser && (
        <>
          <div className="modal show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">👤 User Details</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setIsViewModalOpen(false)}
                  />
                </div>
                <div className="modal-body">
                  <p>
                    <strong>Name:</strong> {selectedUser.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {selectedUser.email}
                  </p>
                  <p>
                    <strong>Role:</strong> {selectedUser.role}
                  </p>
                  <p>
                    <strong>Created:</strong>{" "}
                    {new Date(selectedUser.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setIsViewModalOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" />
        </>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <>
          <div className="modal show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">✏️ Edit User</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setIsEditModalOpen(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Name"
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <input
                      type="email"
                      className="form-control"
                      placeholder="Email"
                      value={editData.email}
                      onChange={(e) =>
                        setEditData({ ...editData, email: e.target.value })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <input
                      type="password"
                      className="form-control"
                      placeholder="New Password (optional)"
                      value={editData.password}
                      onChange={(e) =>
                        setEditData({ ...editData, password: e.target.value })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <select
                      className="form-select"
                      value={editData.role}
                      onChange={(e) =>
                        setEditData({ ...editData, role: e.target.value })
                      }
                    >
                      <option value="STUDENT">Student</option>
                      <option value="LIBRARIAN">Librarian</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-success" onClick={saveEdit}>
                    Save
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => setIsEditModalOpen(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" />
        </>
      )}

      {/* ✅ Only Download Backup Section */}
      {(user.role === "ADMIN" || user.role === "LIBRARIAN") && (
        <div className="card shadow-sm">
          <div className="card-body">
            <h5 className="card-title">💾 Database Management</h5>
            <button
              onClick={async () => {
                try {
                  const token = localStorage.getItem("token");
                  const response = await fetch(
                    "http://localhost:8000/api/database/backup",
                    {
                      headers: { Authorization: `Bearer ${token}` },
                    }
                  );
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "database_backup.sql";
                  a.click();
                } catch (err) {
                  alert("⚠️ Error downloading backup");
                  console.error(err);
                }
              }}
              className="btn btn-success"
            >
              📥 Download Backup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
