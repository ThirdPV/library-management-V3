// components/pages/BookReports.jsx
import React, { useEffect, useState } from "react";
import api from "../services/api";
import ThemeSwitcher from "../ThemeSwitcher";

function BookReports() {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const fetchBorrows = async () => {
      try {
        const response = await api.get("/borrows/history"); // existing endpoint for student's borrows
        setBorrows(response.data);
      } catch (err) {
        console.error("Error fetching borrow data:", err);
        setError("Failed to load book reports.");
      } finally {
        setLoading(false);
      }
    };

    fetchBorrows();
  }, []);

  if (loading) return <p>Loading your book reports...</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4">📘 Book Reports</h1>
      </div>

      <p className="mb-4">
        Welcome, {user.name}! Here’s your borrowing activity.
      </p>

      {borrows.length === 0 ? (
        <p>You haven’t borrowed or requested any books yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr className="text-center">
                <th>#</th>
                <th>Item Type</th>
                <th>Title</th>
                <th>Status</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
              </tr>
            </thead>
            <tbody>
              {borrows.map((borrow, index) => (
                <tr key={borrow.id} style={{ textAlign: "center" }}>
                  <td>{index + 1}</td>
                  <td>{borrow.item_type}</td>
                  <td>{borrow.item?.title || "N/A"}</td>
                  <td
                    style={{
                      color:
                        borrow.status === "PENDING"
                          ? "orange"
                          : borrow.status === "BORROWED"
                          ? "green"
                          : borrow.status === "RETURNED"
                          ? "gray"
                          : "red",
                    }}
                  >
                    {borrow.status}
                  </td>
                  <td>
                    {borrow.borrowDate
                      ? new Date(borrow.borrowDate).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>
                    {borrow.dueDate
                      ? new Date(borrow.dueDate).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>
                    {borrow.returnDate
                      ? new Date(borrow.returnDate).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default BookReports;
