import React, { useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";
import { EXERCISES } from "../utils/poseMath.js";

export default function LiveSessionPage() {
  const [exerciseId, setExerciseId] = useState("bicep_curl");
  const [status, setStatus] = useState("");
  const iframeRef = useRef(null);

  useEffect(() => {
    async function onMessage(event) {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== "session_result") return;
      if (event.data.error) {
        setStatus(`Notice: ${event.data.error}`);
        return;
      }
      try {
        await api.post("/sessions/save", event.data.payload);
        setStatus(
          `Saved! ${event.data.payload.repsCompleted} reps • Avg ROM ${event.data.payload.averageRom}° • Score ${event.data.payload.averageScore}/100`
        );
      } catch (err) {
        setStatus(err.response?.data?.error || "Could not save session");
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  function completeSession() {
    iframeRef.current?.contentWindow?.postMessage({ type: "finish" }, window.location.origin);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Live AI Exercise Session</h1>
          <p className="text-sm text-slate-400">MediaPipe Pose + Three.js joint overlay — video never leaves your device.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={exerciseId}
            onChange={(e) => setExerciseId(e.target.value)}
            className="px-3 py-2 rounded bg-slate-900 border border-slate-700 text-sm"
          >
            {Object.values(EXERCISES).map((ex) => (
              <option key={ex.id} value={ex.id}>{ex.name}</option>
            ))}
          </select>
          <button onClick={completeSession} className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm">
            Complete Session
          </button>
        </div>
      </div>

      {status && <div className="p-3 rounded bg-slate-900 border border-sky-700 text-sky-200 text-sm">{status}</div>}

      <div className="rounded-xl overflow-hidden border border-slate-800 h-[540px] bg-black">
        <iframe
          ref={iframeRef}
          key={exerciseId}
          title="KineticCare Live Tracker"
          src={`/exercise.html?exercise=${exerciseId}`}
          allow="camera"
          className="w-full h-full border-0"
        />
      </div>
    </div>
  );
}
