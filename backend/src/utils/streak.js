/**
 * Compute consecutive daily workout streak (UTC dates) ending on today or yesterday.
 */
export function computeDailyStreak(dates, now = new Date()) {
  if (!dates || dates.length === 0) return 0;
  const uniqueDays = new Set(
    dates
      .map((d) => new Date(d))
      .filter((d) => !Number.isNaN(d.getTime()))
      .map((d) => d.toISOString().slice(0, 10))
  );
  if (uniqueDays.size === 0) return 0;

  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const todayStr = cursor.toISOString().slice(0, 10);
  if (!uniqueDays.has(todayStr)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!uniqueDays.has(cursor.toISOString().slice(0, 10))) {
      return 0;
    }
  }

  let streak = 0;
  while (uniqueDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
