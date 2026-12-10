import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";

export default function DashboardPage({ user }) {
  const [summary, setSummary] = useState({ totalSessions: 0, totalReps: 0, averageScore: 0, streakDays: 0 });
  const [programs, setPrograms] = useState([]);

  useEffect(() => {
    api.get("/progress/summary").then((r) => setSummary(r.data)).catch(() => {});
    api.get("/programs").then((r) => setPrograms(r.data.programs || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user.fullName}</h1>
          <p className="text-sm text-slate-400">All webcam AI tracking runs locally in your browser.</p>
        </div>
        <Link to="/session" className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 font-semibold text-sm">
          Start Live AI Session
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ["Sessions", summary.totalSessions],
          ["Total Reps", summary.totalReps],
          ["Avg Form Score", `${summary.averageScore}/100`],
          ["Daily Streak", `${summary.streakDays} days`],
        ].map(([label, val]) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs uppercase text-slate-400">{label}</div>
            <div className="text-2xl font-bold text-sky-400 mt-1">{val}</div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-lg font-semibold mb-3">Assigned Rehab Programs</h2>
        {programs.length === 0 ? (
          <p className="text-sm text-slate-400">No rehab programs assigned yet. Start any exercise in Live AI Session.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {programs.map((p) => (
              <li key={p._id} className="p-3 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span className="font-medium">{p.title}</span>
                <span className="text-slate-400">{p.exercises.length} exercise(s)</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
