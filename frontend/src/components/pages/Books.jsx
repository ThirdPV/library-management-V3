// components/pages/Books.jsx
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import api from "../services/api";
import ThemeSwitcher from "../ThemeSwitcher";

function Books() {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    year: "",
    isAvailable: true,
  });
  const [editingId, setEditingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchBooks = async () => {
    try {
      const params = searchTerm ? { q: searchTerm } : {};
      const res = await api.get("/books", { params });
      setBooks(res.data.data || res.data);
    } catch (err) {
      console.error("Error fetching books:", err.response?.data || err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, form);
        alert("✅ Book updated successfully");
      } else {
        await api.post("/books", form);
        alert("✅ Book added successfully");
      }
      setForm({
        title: "",
        author: "",
        category: "",
        year: "",
        isAvailable: true,
      });
      setEditingId(null);
      fetchBooks();
    } catch (err) {
      console.error(err.response?.data);
      alert("⚠️ Error saving book");
    }
  };

  const handleEdit = (book) => {
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      year: book.year,
      isAvailable: book.isAvailable,
    });
    setEditingId(book.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;
    try {
      await api.delete(`/books/${id}`);
      fetchBooks();
      alert("🗑️ Book deleted");
    } catch (err) {
      console.error(err.response?.data);
      alert("⚠️ Error deleting book");
    }
  };

  const handleBorrowRequest = async (bookId) => {
    try {
      await api.post("/borrows/request", {
        item_type: "book",
        item_id: bookId,
      });
      alert("✅ Borrow request submitted for approval");
      fetchBooks();
    } catch (err) {
      console.error(err.response?.data);
      alert("⚠️ " + (err.response?.data?.message || "Error requesting book"));
    }
  };

  const toggleAvailability = async (bookId, currentStatus) => {
    try {
      await api.put(`/books/${bookId}/availability`, {
        isAvailable: !currentStatus,
      });
      alert("✅ Availability updated");
      fetchBooks();
    } catch (err) {
      console.error(err.response?.data);
      alert("⚠️ Error updating availability");
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBooks();
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>📚 Books</h2>
      </div>

      <form onSubmit={handleSearch} className="d-flex gap-2 mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Search books by title, author, or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ maxWidth: 400 }}
        />
        <div>
          <button className="btn btn-outline-primary me-2" type="submit">
            Search
          </button>
          {searchTerm && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setSearchTerm("");
                fetchBooks();
              }}
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {(user.role === "ADMIN" || user.role === "LIBRARIAN") && (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <h5 className="card-title">
              {editingId ? "Edit Book" : "Add New Book"}
            </h5>
            <form onSubmit={handleSubmit} className="row g-2">
              <div className="col-md-3">
                <input
                  className="form-control"
                  placeholder="Title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  className="form-control"
                  placeholder="Author"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                />
              </div>
              <div className="col-md-2">
                <input
                  className="form-control"
                  placeholder="Category"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                />
              </div>
              <div className="col-md-1">
                <input
                  className="form-control"
                  placeholder="Year"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                />
              </div>
              <div className="col-md-2 d-flex align-items-center">
                <div className="form-check">
                  <input
                    id="availableCheck"
                    className="form-check-input"
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) =>
                      setForm({ ...form, isAvailable: e.target.checked })
                    }
                  />
                  <label className="form-check-label" htmlFor="availableCheck">
                    Available
                  </label>
                </div>
              </div>
              <div className="col-md-2 d-flex gap-2">
                <button className="btn btn-primary" type="submit">
                  {editingId ? "Update Book" : "Add Book"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setForm({
                        title: "",
                        author: "",
                        category: "",
                        year: "",
                        isAvailable: true,
                      });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>Year</th>
              <th>Available</th>
              <th style={{ minWidth: 220 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.length > 0 ? (
              books.map((b) => (
                <tr key={b.id}>
                  <td>{b.title}</td>
                  <td>{b.author}</td>
                  <td>{b.category}</td>
                  <td>{b.year}</td>
                  <td className="text-center">{b.isAvailable ? "✅" : "❌"}</td>
                  <td>
                    <div className="d-flex gap-2">
                      {user.role === "STUDENT" && b.isAvailable && (
                        <button
                          onClick={() => handleBorrowRequest(b.id)}
                          className="btn btn-outline-primary btn-sm"
                        >
                          Request Borrow
                        </button>
                      )}

                      {(user.role === "ADMIN" || user.role === "LIBRARIAN") && (
                        <>
                          <button
                            className="btn btn-warning btn-sm"
                            onClick={() => handleEdit(b)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(b.id)}
                          >
                            Delete
                          </button>
                          <button
                            onClick={() =>
                              toggleAvailability(b.id, b.isAvailable)
                            }
                            className={`btn btn-sm ${
                              b.isAvailable
                                ? "btn-outline-danger"
                                : "btn-success"
                            }`}
                          >
                            {b.isAvailable
                              ? "Mark Unavailable"
                              : "Mark Available"}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No books found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Books;
