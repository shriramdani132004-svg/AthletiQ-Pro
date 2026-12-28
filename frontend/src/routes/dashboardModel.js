export const STAT_KEYS = ["totalApplications", "pendingEvaluation", "evaluated", "selected", "accepted", "declined"];

export function summarize(events, stats) {
  const complete = events.every(event => stats[event.id] != null);
  const counts = Object.fromEntries(STAT_KEYS.map(key => [
    key, complete ? events.reduce((sum, event) => sum + Number(stats[event.id][key] ?? 0), 0) : null
  ]));
  return { ...counts, activeEvents: events.filter(e => e.status === "APPLICATIONS_OPEN").length, complete };
}

export function filterEvents(events, query, status) {
  const needle = query.trim().toLowerCase();
  return events.filter(e => (status === "all" || e.status === status) &&
    [e.name, e.sport, e.location].some(value => String(value ?? "").toLowerCase().includes(needle)));
}

export function recentApplications(entries, limit = 6) {
  return entries.flat().sort((a,b) => new Date(b.applicationDate || 0) - new Date(a.applicationDate || 0)).slice(0, limit);
}
