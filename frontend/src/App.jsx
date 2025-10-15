import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Login from "./components/pages/Login.jsx";
import Register from "./components/pages/Register.jsx";
import Dashboard from "./components/pages/Dashboard.jsx";
import Books from "./components/pages/Books.jsx";
import Theses from "./components/pages/Theses.jsx";
import Borrows from "./components/pages/Borrows.jsx";
import AdminPanel from "./components/pages/AdminPanel.jsx";
import NotFound from "./components/pages/NotFound.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Navbar from "./components/Navbar.jsx";
import AdminBorrows from "./components/pages/AdminBorrows.jsx";
import GuestRoute from "./components/GuestRoute.jsx";
import BookReports from "./components/pages/BookReports.jsx";
import Reports from "./components/pages/Reports.jsx";

function Layout({ children }) {
  const location = useLocation();
  const noNavbarRoutes = ["/", "/register"];
  const showNavbar = !noNavbarRoutes.includes(location.pathname);

  return (
    <>
      {showNavbar && <Navbar />}
      <div className="container-fluid p-4">{children}</div>
    </>
  );
}

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Guest routes */}
          <Route
            path="/"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            }
          />

          {/* Admin & Librarian Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["LIBRARIAN", "ADMIN"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Student Book Reports */}
          <Route
            path="/book-reports"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <BookReports />
              </ProtectedRoute>
            }
          />

          {/* Common pages */}
          <Route
            path="/books"
            element={
              <ProtectedRoute allowedRoles={["STUDENT", "LIBRARIAN", "ADMIN"]}>
                <Books />
              </ProtectedRoute>
            }
          />
          <Route
            path="/theses"
            element={
              <ProtectedRoute allowedRoles={["STUDENT", "LIBRARIAN", "ADMIN"]}>
                <Theses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/borrows"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <Borrows />
              </ProtectedRoute>
            }
          />

          {/* Admin & Librarian tools */}
          <Route
            path="/all-borrows"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "LIBRARIAN"]}>
                <AdminBorrows />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminPanel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/librarian-tools"
            element={
              <ProtectedRoute allowedRoles={["LIBRARIAN"]}>
                <AdminPanel />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/borrows"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminBorrows />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "LIBRARIAN"]}>
                <Reports />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
