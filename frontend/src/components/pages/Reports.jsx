import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

function Reports() {
  const [stats, setStats] = useState({ mostBorrowed: [], availabilityRate: 0 });
  const navigate = useNavigate();

  // ✅ Validate JWT token before fetching reports
  const verifyAuth = async () => {
    try {
      await api.get("/auth/me"); // verifies the token
    } catch (err) {
      if (err.response?.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
      }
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

  useEffect(() => {
    verifyAuth();
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const COLORS = ["#10B981", "#EF4444"];

  const availabilityData = [
    { name: "Available", value: stats.availabilityRate },
    { name: "Unavailable", value: 100 - stats.availabilityRate },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <h2>📊 Library Reports</h2>

      <div style={{ marginTop: "30px" }}>
        <h3>Most Borrowed Books</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={stats.mostBorrowed}
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="title" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="borrow_count" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginTop: "40px" }}>
        <h3>Book Availability Rate</h3>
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
        <p style={{ textAlign: "center" }}>
          {stats.availabilityRate}% of books are currently available
        </p>
      </div>
    </div>
  );
}

export default Reports;
