export function formatDate(d) {
  const dt = new Date(d);
  return dt.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatWeekKey(weekKey) {
  return String(weekKey || "").replace("W", " W");
}

