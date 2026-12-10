import React, { useState } from "react";
import { api } from "../api/client.js";

export default function TherapistPage() {
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [saved, setSaved] = useState("");

  async function saveAvailability(e) {
    e.preventDefault();
    const weeklySchedule = [1, 2, 3, 4, 5].map((dayOfWeek) => ({
      dayOfWeek,
      startTime,
      endTime,
      slotDurationMinutes: 30,
    }));
    await api.put("/therapists/availability", { weeklySchedule, exceptions: [] });
    setSaved("Weekday availability saved (Mon–Fri, 30-min slots).");
  }

  return (
    <div className="max-w-lg bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
      <h1 className="text-2xl font-bold">Therapist Availability</h1>
      <form onSubmit={saveAvailability} className="space-y-3">
        <div className="flex gap-3">
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="px-3 py-2 rounded bg-slate-950 border border-slate-700" />
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="px-3 py-2 rounded bg-slate-950 border border-slate-700" />
        </div>
        <button className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 font-medium text-sm">Save Weekly Schedule</button>
      </form>
      {saved && <p className="text-sm text-emerald-400">{saved}</p>}
    </div>
  );
}
