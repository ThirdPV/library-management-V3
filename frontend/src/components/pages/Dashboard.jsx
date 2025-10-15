// components/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import api from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import ThemeSwitcher from "../ThemeSwitcher";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ mostBorrowed: [], availabilityRate: 0 });
  const [pendingRequests, setPendingRequests] = useState([]);
  const navigate = useNavigate();

  const fetchUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
    } catch (err) {
      console.error(err.response?.data);
      if (err.response?.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get("/books/stats");
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const fetchPendingRequests = async () => {
    if (user?.role === "ADMIN" || user?.role === "LIBRARIAN") {
      try {
        const res = await api.get("/borrows/pending");
        setPendingRequests(res.data);
      } catch (err) {
        console.error("Error fetching pending requests:", err);
      }
    }
  };

  const handleApproveRequest = async (requestId) => {
    try {
      await api.put(`/borrows/${requestId}/approve`);
      alert("✅ Request approved");
      fetchPendingRequests();
      fetchStats();
    } catch (err) {
      console.error(err.response?.data);
      alert("⚠️ Error approving request");
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await api.put(`/borrows/${requestId}/reject`);
      alert("❌ Request rejected");
      fetchPendingRequests();
    } catch (err) {
      console.error(err.response?.data);
      alert("⚠️ Error rejecting request");
    }
  };

  useEffect(() => {
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchPendingRequests();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading) return <p>Loading dashboard...</p>;

  const COLORS = ["#10B981", "#EF4444"];
  const availabilityData = [
    { name: "Available", value: stats.availabilityRate },
    { name: "Unavailable", value: 100 - stats.availabilityRate },
  ];

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>👋 Welcome, {user?.name}</h2>
      </div>

      {(user?.role === "ADMIN" || user?.role === "LIBRARIAN") && (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <h5 className="card-title">
              ⏳ Pending Borrow Requests ({pendingRequests.length})
            </h5>
            {pendingRequests.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-bordered">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Item</th>
                      <th>Type</th>
                      <th>Request Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRequests.map((request) => (
                      <tr key={request.id}>
                        <td>{request.user?.name}</td>
                        <td>{request.borrowable?.title}</td>
                        <td>{request.item_type}</td>
                        <td>
                          {new Date(request.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              onClick={() => handleApproveRequest(request.id)}
                              className="btn btn-success btn-sm"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectRequest(request.id)}
                              className="btn btn-danger btn-sm"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No pending requests</p>
            )}
          </div>
        </div>
      )}

      <div className="row gx-3">
        <div className="col-lg-6 mb-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">📊 Most Borrowed Books</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.mostBorrowed}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="title"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="borrow_count" fill="#0d6efd" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-6 mb-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">📈 Book Availability</h5>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={availabilityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {availabilityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <p className="text-center mt-2">
                {stats.availabilityRate}% of books are currently available
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
