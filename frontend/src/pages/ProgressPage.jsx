import React, { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api/client.js";

export default function ProgressPage() {
  const [data, setData] = useState({ dailyProgress: [], streakDays: 0, totalReps: 0, averageScore: 0 });

  useEffect(() => {
    api.get("/progress/summary").then((r) => setData(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Recovery Progress &amp; Analytics</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 h-80">
        <h2 className="text-sm font-semibold text-slate-300 mb-4">Daily Average Form Score (0–100)</h2>
        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={data.dailyProgress}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="date" stroke="#94a3b8" />
            <YAxis domain={[0, 100]} stroke="#94a3b8" />
            <Tooltip />
            <Line type="monotone" dataKey="averageScore" stroke="#38bdf8" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
