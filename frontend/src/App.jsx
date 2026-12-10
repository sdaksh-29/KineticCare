import React, { useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import AppointmentsPage from "./pages/AppointmentsPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LiveSessionPage from "./pages/LiveSessionPage.jsx";
import ProgressPage from "./pages/ProgressPage.jsx";
import TherapistPage from "./pages/TherapistPage.jsx";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kc_user") || "null");
    } catch {
      return null;
    }
  });
  const navigate = useNavigate();

  function handleLogin(data) {
    localStorage.setItem("kc_token", data.token);
    localStorage.setItem("kc_user", JSON.stringify(data.user));
    setUser(data.user);
    navigate("/dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("kc_token");
    localStorage.removeItem("kc_user");
    setUser(null);
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur px-6 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-sky-400 tracking-tight">
          KineticCare
        </Link>
        {user ? (
          <nav className="flex items-center gap-5 text-sm">
            <Link to="/dashboard" className="hover:text-sky-400">Dashboard</Link>
            <Link to="/session" className="hover:text-sky-400">Live AI Session</Link>
            <Link to="/progress" className="hover:text-sky-400">Progress</Link>
            <Link to="/appointments" className="hover:text-sky-400">Appointments</Link>
            {user.role === "therapist" && (
              <Link to="/therapist" className="hover:text-sky-400">Therapist Portal</Link>
            )}
            <span className="text-slate-400">| {user.fullName} ({user.role})</span>
            <button onClick={handleLogout} className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs">
              Logout
            </button>
          </nav>
        ) : (
          <Link to="/login" className="px-4 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-sm font-medium">
            Sign In
          </Link>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        <Routes>
          <Route path="/login" element={<AuthPage onAuth={handleLogin} />} />
          <Route path="/dashboard" element={user ? <DashboardPage user={user} /> : <Navigate to="/login" />} />
          <Route path="/session" element={user ? <LiveSessionPage /> : <Navigate to="/login" />} />
          <Route path="/progress" element={user ? <ProgressPage /> : <Navigate to="/login" />} />
          <Route path="/appointments" element={user ? <AppointmentsPage user={user} /> : <Navigate to="/login" />} />
          <Route path="/therapist" element={user?.role === "therapist" ? <TherapistPage /> : <Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
        </Routes>
      </main>
    </div>
  );
}
