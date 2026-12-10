import React, { useState } from "react";
import { api } from "../api/client.js";

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "", fullName: "", role: "patient" });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { identifier: form.username || form.email, password: form.password }
          : form;
      const { data } = await api.post(endpoint, payload);
      onAuth(data);
    } catch (err) {
      setError(err.response?.data?.error || "Authentication failed");
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12 bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h1 className="text-2xl font-bold text-white mb-1">
        {mode === "login" ? "Sign in to KineticCare" : "Create Account"}
      </h1>
      <p className="text-sm text-slate-400 mb-6">Privacy-first in-browser AI physiotherapy</p>

      {error && <div className="mb-4 p-3 rounded bg-red-950/70 border border-red-700 text-red-200 text-sm">{error}</div>}

      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && (
          <>
            <input
              placeholder="Full Name"
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-700"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-700"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <select
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-700"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="patient">Patient</option>
              <option value="therapist">Therapist</option>
            </select>
          </>
        )}
        <input
          placeholder={mode === "login" ? "Username or Email" : "Username"}
          className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-700"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-700"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="w-full py-2.5 rounded bg-sky-600 hover:bg-sky-500 font-semibold">
          {mode === "login" ? "Sign In" : "Register"}
        </button>
      </form>

      <button
        onClick={() => setMode(mode === "login" ? "register" : "login")}
        className="mt-4 text-sm text-sky-400 hover:underline"
      >
        {mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
