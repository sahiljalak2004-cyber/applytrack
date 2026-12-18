const TERMINAL_STATUSES = new Set(["Offer", "Rejected"]);

function toUtcMidnightMs(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * Classifies an application's follow-up date relative to `now`.
 * Terminal statuses (Offer, Rejected) never trigger overdue alerts.
 * Returns: "none" | "overdue" | "today" | "upcoming"
 */
export function classifyFollowUp(followUpDate, status, now = new Date()) {
  if (!followUpDate || TERMINAL_STATUSES.has(status)) {
    return "none";
  }

  const targetMs = toUtcMidnightMs(followUpDate);
  const todayMs = toUtcMidnightMs(now);
  if (targetMs === null || todayMs === null) {
    return "none";
  }

  if (targetMs < todayMs) return "overdue";
  if (targetMs === todayMs) return "today";
  return "upcoming";
}

/**
 * Returns the start and end UTC bounds of `today` for MongoDB queries.
 */
export function getTodayUtcBounds(now = new Date()) {
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const end = new Date(start.getTime() + 86400000);
  return { start, end };
}

/**
 * Computes positive response/progress rate:
 * (Assessment + Interview + Offer) / (All non-Saved applications) * 100
 */
export function calculateProgressRate(statusCounts) {
  const applied = statusCounts.Applied || 0;
  const assessment = statusCounts.Assessment || 0;
  const interview = statusCounts.Interview || 0;
  const offer = statusCounts.Offer || 0;
  const rejected = statusCounts.Rejected || 0;

  const submitted = applied + assessment + interview + offer + rejected;
  if (submitted === 0) return 0;

  const progressed = assessment + interview + offer;
  return Math.round((progressed / submitted) * 100);
}
