// components/pages/AdminBorrows.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import ThemeSwitcher from "../ThemeSwitcher";

const AdminBorrows = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    email: "",
    item_type: "",
    status: "",
    sort: "newest", // default sort
  });

  const fetchBorrows = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:8000/api/borrows/all",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setBorrows(response.data);
    } catch (error) {
      console.error("Failed to fetch borrows:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply filters + sorting locally (no API re-fetching)
  const filteredBorrows = useMemo(() => {
    let result = [...borrows];

    if (filters.email.trim()) {
      result = result.filter((b) =>
        b.user?.email?.toLowerCase().includes(filters.email.toLowerCase())
      );
    }

    if (filters.item_type) {
      result = result.filter((b) => b.item_type === filters.item_type);
    }

    if (filters.status) {
      result = result.filter((b) => b.status === filters.status);
    }

    // Sorting
    result.sort((a, b) => {
      switch (filters.sort) {
        case "oldest":
          return new Date(a.borrowDate) - new Date(b.borrowDate);
        case "status":
          return a.status.localeCompare(b.status);
        case "type":
          return a.item_type.localeCompare(b.item_type);
        default: // newest
          return new Date(b.borrowDate) - new Date(a.borrowDate);
      }
    });

    return result;
  }, [borrows, filters]);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>📚 Borrow History (All Students)</h2>
      </div>

      {/* Filters */}
      <div className="row g-2 mb-3">
        <div className="col-md-3">
          <input
            type="text"
            className="form-control"
            placeholder="Filter by user email..."
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
          />
        </div>

        <div className="col-md-2">
          <select
            className="form-select"
            value={filters.item_type}
            onChange={(e) =>
              setFilters({ ...filters, item_type: e.target.value })
            }
          >
            <option value="">All Types</option>
            <option value="book">Books</option>
            <option value="thesis">Theses</option>
          </select>
        </div>

        <div className="col-md-2">
          <select
            className="form-select"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="BORROWED">Borrowed</option>
            <option value="RETURNED">Returned</option>
            <option value="LATE">Late</option>
          </select>
        </div>

        <div className="col-md-2">
          <select
            className="form-select"
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="status">Sort by Status</option>
            <option value="type">Sort by Type</option>
          </select>
        </div>

        <div className="col-md-3 text-end">
          <button className="btn btn-secondary me-2" onClick={fetchBorrows}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <p>Loading borrow history...</p>
      ) : filteredBorrows.length === 0 ? (
        <p>No borrow records found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover table-bordered align-middle">
            <thead className="table-light">
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Item</th>
                <th>Type</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBorrows.map((b) => (
                <tr key={b.id}>
                  <td>{b.user?.name || "Unknown"}</td>
                  <td>{b.user?.email || "—"}</td>
                  <td>{b.borrowable?.title || "N/A"}</td>
                  <td className="text-capitalize">{b.item_type}</td>
                  <td>{b.borrowDate?.slice(0, 10)}</td>
                  <td>{b.dueDate?.slice(0, 10)}</td>
                  <td>{b.returnDate?.slice(0, 10) || "—"}</td>
                  <td
                    className={`fw-semibold ${
                      b.status === "RETURNED"
                        ? "text-success"
                        : b.status === "BORROWED"
                        ? "text-primary"
                        : "text-danger"
                    }`}
                  >
                    {b.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminBorrows;
