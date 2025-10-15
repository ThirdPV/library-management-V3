import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import ThemeSwitcher from "../ThemeSwitcher";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    registration_id: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) navigate("/dashboard");
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/register", form);
      const token = res.data.access_token || res.data.token;
      const user = res.data.user;

      if (token && user) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        navigate("/dashboard");
      } else {
        alert("✅ Registration successful! You can now log in.");
        navigate("/");
      }
    } catch (err) {
      console.error(err.response?.data || err);
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 480, marginTop: 40 }}>
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="mb-0">Student Registration</h3>
            <ThemeSwitcher />
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
            <input
              placeholder="Full Name"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="form-control"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Confirm Password"
              className="form-control"
              value={form.password_confirmation}
              onChange={(e) =>
                setForm({ ...form, password_confirmation: e.target.value })
              }
              required
            />
            <input
              type="text"
              placeholder="Registration ID"
              className="form-control"
              value={form.registration_id}
              onChange={(e) =>
                setForm({ ...form, registration_id: e.target.value })
              }
              required
            />

            <button type="submit" disabled={loading} className="btn btn-dark">
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          <p className="mt-3 mb-0">
            Already have an account?{" "}
            <span
              style={{ color: "#0d6efd", cursor: "pointer" }}
              onClick={() => navigate("/")}
            >
              Login here
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
