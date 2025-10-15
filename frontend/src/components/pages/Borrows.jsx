// components/pages/Borrows.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import ThemeSwitcher from "../ThemeSwitcher";

function Borrows({ readonly = false }) {
  const [borrows, setBorrows] = useState([]);
  const navigate = useNavigate();

  const fetchBorrows = async () => {
    try {
      const res = await api.get("/borrows/history");
      setBorrows(res.data);
    } catch (err) {
      console.error(err.response?.data);
      if (err.response?.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
      }
    }
  };

  const returnItem = async (id) => {
    try {
      await api.put(`/borrows/${id}/return`);
      fetchBorrows();
    } catch (err) {
      console.error(err.response?.data);
      alert("⚠️ Error returning item");
    }
  };

  useEffect(() => {
    fetchBorrows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "—";

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>📚 My Borrow History</h2>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Status</th>
              {!readonly && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {borrows.length > 0 ? (
              borrows.map((b) => (
                <tr key={b.id}>
                  <td>{b.borrowable?.title || "—"}</td>
                  <td>{b.item_type === "book" ? "Book" : "Thesis"}</td>
                  <td>{formatDate(b.borrowDate)}</td>
                  <td>{formatDate(b.dueDate)}</td>
                  <td>{formatDate(b.returnDate)}</td>
                  <td
                    style={{
                      color:
                        b.status?.toUpperCase() === "BORROWED"
                          ? "green"
                          : b.status?.toUpperCase() === "PENDING"
                          ? "orange"
                          : b.status?.toUpperCase() === "RETURNED"
                          ? "gray"
                          : "red",
                    }}
                  >
                    {b.status}
                  </td>

                  {/* Return button only if status is BORROWED and not readonly */}
                  {!readonly && (
                    <td>
                      {["BORROWED", "APPROVED"].includes(
                        b.status?.toUpperCase()
                      ) && (
                        <button
                          onClick={() => returnItem(b.id)}
                          className="btn btn-primary btn-sm"
                        >
                          Return
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={readonly ? "6" : "7"}>No borrow records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Borrows;
