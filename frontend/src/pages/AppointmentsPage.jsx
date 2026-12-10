import React, { useEffect, useState } from "react";
import { api } from "../api/client.js";

export default function AppointmentsPage({ user }) {
  const [therapists, setTherapists] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [therapistId, setTherapistId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/therapists").then((r) => setTherapists(r.data.therapists || [])).catch(() => {});
    api.get("/appointments").then((r) => setAppointments(r.data.appointments || [])).catch(() => {});
  }, []);

  async function loadSlots() {
    if (!therapistId || !date) return;
    const { data } = await api.get("/appointments/slots", { params: { therapistId, date } });
    setSlots(data.slots || []);
  }

  async function book(slot) {
    setMsg("");
    try {
      await api.post("/appointments", { therapistId, date, startTime: slot.startTime, endTime: slot.endTime });
      setMsg(`Booked ${date} at ${slot.startTime}`);
      loadSlots();
      const res = await api.get("/appointments");
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setMsg(err.response?.data?.error || "Booking failed");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Appointments</h1>
      {user.role === "patient" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap gap-3">
            <select value={therapistId} onChange={(e) => setTherapistId(e.target.value)} className="px-3 py-2 rounded bg-slate-950 border border-slate-700">
              <option value="">Select Therapist</option>
              {therapists.map((t) => <option key={t._id} value={t._id}>{t.fullName}</option>)}
            </select>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 rounded bg-slate-950 border border-slate-700" />
            <button onClick={loadSlots} className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 text-sm font-medium">Find Slots</button>
          </div>
          {msg && <div className="text-sm text-sky-300">{msg}</div>}
          <div className="flex flex-wrap gap-2">
            {slots.map((s) => (
              <button key={s.startTime} onClick={() => book(s)} className="px-3 py-1.5 rounded bg-slate-800 hover:bg-sky-600 text-xs">
                {s.startTime} – {s.endTime}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-lg font-semibold mb-3">Scheduled Appointments</h2>
        {appointments.length === 0 ? (
          <p className="text-sm text-slate-400">No appointments scheduled.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {appointments.map((a) => (
              <li key={a._id} className="p-3 rounded bg-slate-950 border border-slate-800 flex justify-between">
                <span>{a.date} • {a.startTime}–{a.endTime}</span>
                <span className="uppercase text-xs text-emerald-400">{a.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
