import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import ThemeSwitcher from "../ThemeSwitcher";

function Theses() {
  const [theses, setTheses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [query, setQuery] = useState({
    studentAuthor: "",
    company: "",
    department: "",
    developmentTool: "",
    keyword: "",
    year: "",
  });
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({
    title: "",
    studentAuthor: "",
    supervisor: "",
    company: "",
    department: "",
    abstract: "",
    keywords: "",
    year: "",
    developmentTool: "",
  });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data);
        localStorage.setItem("user", JSON.stringify(res.data));
      } catch (err) {
        console.error("Auth check failed:", err);
        if (err.response?.status === 401) {
          alert("Session expired. Please log in again.");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/");
        }
      }
    };
    verifyUser();
  }, [navigate]);

  const fetchTheses = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        // eslint-disable-next-line no-unused-vars
        Object.entries(query).filter(([_, v]) => v !== "")
      );
      const res = await api.get("/theses/search", { params });
      setTheses(res.data.data || res.data);
    } catch (err) {
      console.error("Error fetching theses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTheses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchChange = (e) =>
    setQuery({ ...query, [e.target.name]: e.target.value });
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTheses();
  };

  const handleFileChange = (e) => setFile(e.target.files[0]);
  const handleFormChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpload = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(form).forEach((key) => formData.append(key, form[key]));
    if (file) formData.append("file", file);

    try {
      if (editingId) {
        await api.post(`/theses/${editingId}?_method=PUT`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✅ Thesis updated successfully!");
      } else {
        await api.post("/theses", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✅ Thesis uploaded successfully!");
      }

      setForm({
        title: "",
        studentAuthor: "",
        supervisor: "",
        company: "",
        department: "",
        abstract: "",
        keywords: "",
        year: "",
        developmentTool: "",
      });
      setFile(null);
      setEditingId(null);
      fetchTheses();
    } catch (err) {
      console.error(err);
      alert("⚠️ Upload/update failed.");
    }
  };

  const handleEdit = (t) => {
    setForm({
      title: t.title,
      studentAuthor: t.studentAuthor,
      supervisor: t.supervisor,
      company: t.company,
      department: t.department,
      abstract: t.abstract,
      keywords: t.keywords || "",
      year: t.year,
      developmentTool: t.developmentTool,
    });
    setEditingId(t.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this thesis?")) return;
    try {
      await api.delete(`/theses/${id}`);
      alert("🗑️ Thesis deleted");
      fetchTheses();
    } catch (err) {
      console.error(err);
      alert("⚠️ Error deleting thesis");
    }
  };

  const handleDownload = async (id) => {
    try {
      const res = await api.get(`/theses/${id}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "thesis.pdf");
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      console.error(err);
      alert("⚠️ File not found or access denied.");
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>🎓 Theses</h2>
      </div>

      <form onSubmit={handleSearchSubmit} className="row g-2 mb-3">
        <div className="col-md-3">
          <input
            name="studentAuthor"
            className="form-control"
            placeholder="Author"
            value={query.studentAuthor}
            onChange={handleSearchChange}
          />
        </div>
        <div className="col-md-3">
          <input
            name="company"
            className="form-control"
            placeholder="Company"
            value={query.company}
            onChange={handleSearchChange}
          />
        </div>
        <div className="col-md-3">
          <input
            name="department"
            className="form-control"
            placeholder="Department"
            value={query.department}
            onChange={handleSearchChange}
          />
        </div>
        <div className="col-md-3">
          <input
            name="developmentTool"
            className="form-control"
            placeholder="Tool"
            value={query.developmentTool}
            onChange={handleSearchChange}
          />
        </div>
        <div className="col-md-3">
          <input
            name="keyword"
            className="form-control"
            placeholder="Keyword"
            value={query.keyword}
            onChange={handleSearchChange}
          />
        </div>
        <div className="col-md-2">
          <input
            name="year"
            className="form-control"
            placeholder="Year"
            value={query.year}
            onChange={handleSearchChange}
          />
        </div>
        <div className="col-md-2 d-flex gap-2">
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              setQuery({
                studentAuthor: "",
                company: "",
                department: "",
                developmentTool: "",
                keyword: "",
                year: "",
              });
              fetchTheses();
            }}
          >
            Reset
          </button>
        </div>
      </form>

      {(user?.role === "ADMIN" || user?.role === "LIBRARIAN") && (
        <form onSubmit={handleUpload} className="card mb-3 shadow-sm p-3">
          <h5>{editingId ? "✏️ Edit Thesis" : "📄 Upload New Thesis"}</h5>

          <div className="row g-2">
            {Object.keys(form).map((key) => (
              <div className="col-md-4" key={key}>
                <input
                  name={key}
                  className="form-control"
                  placeholder={key}
                  value={form[key]}
                  onChange={handleFormChange}
                />
              </div>
            ))}
            <div className="col-md-4">
              <input
                type="file"
                className="form-control"
                accept="application/pdf"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div className="mt-3 d-flex justify-content-end gap-2">
            <button className="btn btn-primary">
              {editingId ? "Update Thesis" : "Upload"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    title: "",
                    studentAuthor: "",
                    supervisor: "",
                    company: "",
                    department: "",
                    abstract: "",
                    keywords: "",
                    year: "",
                    developmentTool: "",
                  });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : theses.length === 0 ? (
        <p>No theses found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Supervisor</th>
                <th>Company</th>
                <th>Department</th>
                <th>Year</th>
                <th>Tool</th>
                <th>Keywords</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {theses.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{t.studentAuthor}</td>
                  <td>{t.supervisor}</td>
                  <td>{t.company}</td>
                  <td>{t.department}</td>
                  <td>{t.year}</td>
                  <td>{t.developmentTool}</td>
                  <td>{t.keywords}</td>
                  <td>
                    {t.file_path && (
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => handleDownload(t.id)}
                      >
                        Download
                      </button>
                    )}
                    {(user?.role === "ADMIN" || user?.role === "LIBRARIAN") && (
                      <>
                        <button
                          className="btn btn-sm btn-warning me-1"
                          onClick={() => handleEdit(t)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(t.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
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

export default Theses;
