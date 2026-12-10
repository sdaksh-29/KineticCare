function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(totalMinutes) {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const m = String(totalMinutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/**
 * Compute free appointment slots for a therapist on a given YYYY-MM-DD date.
 */
export function computeAvailableSlots({ weeklySchedule = [], exceptions = [] }, dateStr, bookedStartTimes = []) {
  if (exceptions.includes(dateStr)) {
    return [];
  }
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return [];
  }
  const dow = parsed.getUTCDay();
  const booked = new Set(bookedStartTimes);
  const slots = [];

  for (const block of weeklySchedule) {
    if (block.dayOfWeek !== dow) continue;
    const start = toMinutes(block.startTime);
    const end = toMinutes(block.endTime);
    const step = Number(block.slotDurationMinutes || 30);
    if (step <= 0 || start >= end) continue;
    for (let t = start; t + step <= end; t += step) {
      const startTime = toHHMM(t);
      if (!booked.has(startTime)) {
        slots.push({ startTime, endTime: toHHMM(t + step) });
      }
    }
  }
  return slots;
}
