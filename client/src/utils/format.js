export const APPLICATION_STATUSES = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
];

export const WORK_MODES = ["Remote", "Hybrid", "Onsite"];

export const PRIORITIES = ["Low", "Medium", "High"];

export function formatDate(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function toDateInputValue(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function getStatusClass(status) {
  const map = {
    Saved: "status-saved",
    Applied: "status-applied",
    Assessment: "status-assessment",
    Interview: "status-interview",
    Offer: "status-offer",
    Rejected: "status-rejected",
  };
  return map[status] || "status-saved";
}

export function getPriorityClass(priority) {
  const map = {
    High: "priority-high",
    Medium: "priority-medium",
    Low: "priority-low",
  };
  return map[priority] || "priority-medium";
}

export function getCompanyInitials(company) {
  if (!company) return "?";
  const words = company.trim().split(/\s+/);
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

export function isSafeHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const STAGE_COLORS = {
  Saved: "#64748b",
  Applied: "#3b82f6",
  Assessment: "#8b5cf6",
  Interview: "#f59e0b",
  Offer: "#10b981",
  Rejected: "#ef4444",
};

export const PROGRESS_STAGES = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
];

export function getStageIndex(status) {
  return PROGRESS_STAGES.indexOf(status);
}

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)",
  "linear-gradient(135deg, #059669 0%, #10b981 100%)",
  "linear-gradient(135deg, #db2777 0%, #f43f5e 100%)",
  "linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)",
  "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
  "linear-gradient(135deg, #0d9488 0%, #0891b2 100%)",
  "linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)",
];

export function getCompanyAvatarGradient(company) {
  if (!company) return AVATAR_GRADIENTS[0];
  let hash = 0;
  for (let i = 0; i < company.length; i += 1) {
    hash = (hash * 31 + company.charCodeAt(i)) % 100000;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export function getRelativeDateLabel(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const diffDays = Math.floor((now - d) / 86400000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays}d ago`;
  const months = Math.floor(diffDays / 30);
  return `${months}mo ago`;
}
