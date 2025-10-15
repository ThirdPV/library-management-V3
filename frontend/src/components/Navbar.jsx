// components/Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import ThemeSwitcher from "./ThemeSwitcher";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (!user) return null;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">
          📚 Library System
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {user.role === "STUDENT" ? (
              <li className="nav-item">
                <Link className="nav-link" to="/book-reports">
                  Book Reports
                </Link>
              </li>
            ) : (
              <li className="nav-item">
                <Link className="nav-link" to="/dashboard">
                  Dashboard
                </Link>
              </li>
            )}

            <li className="nav-item">
              <Link className="nav-link" to="/books">
                Books
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/theses">
                Theses
              </Link>
            </li>

            {user.role === "STUDENT" && (
              <li className="nav-item">
                <Link className="nav-link" to="/borrows">
                  My Borrows
                </Link>
              </li>
            )}

            {(user.role === "ADMIN" || user.role === "LIBRARIAN") && (
              <li className="nav-item">
                <Link className="nav-link" to="/all-borrows">
                  All Borrows
                </Link>
              </li>
            )}

            {user.role === "ADMIN" && (
              <li className="nav-item">
                <Link className="nav-link" to="/admin">
                  Admin Panel
                </Link>
              </li>
            )}

            {user.role === "LIBRARIAN" && (
              <li className="nav-item">
                <Link className="nav-link" to="/librarian-tools">
                  Librarian Tools
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            <ThemeSwitcher className="me-2" />
            <span className="text-light me-2">👤 {user.name}</span>
            <button className="btn btn-danger btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
