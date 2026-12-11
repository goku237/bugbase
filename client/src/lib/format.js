export const STATUS_META = {
  todo: { label: "To Do", color: "text-sky-300", bg: "bg-sky-500/10", border: "border-sky-500/30", dot: "bg-sky-400" },
  "in-progress": { label: "In Progress", color: "text-amber-300", bg: "bg-amber-500/10", border: "border-amber-500/30", dot: "bg-amber-400" },
  done: { label: "Done", color: "text-emerald-300", bg: "bg-emerald-500/10", border: "border-emerald-500/30", dot: "bg-emerald-400" }
};

export const PRIORITY_META = {
  low: { label: "Low", color: "text-sky-300", bg: "bg-sky-500/10", border: "border-sky-500/30" },
  medium: { label: "Medium", color: "text-amber-300", bg: "bg-amber-500/10", border: "border-amber-500/30" },
  high: { label: "High", color: "text-orange-300", bg: "bg-orange-500/10", border: "border-orange-500/30" },
  critical: { label: "Critical", color: "text-red-300", bg: "bg-red-500/10", border: "border-red-500/30" }
};

export const TYPE_META = {
  bug: { label: "Bug", color: "text-red-300", bg: "bg-red-500/10", border: "border-red-500/30" },
  feature: { label: "Feature", color: "text-violet-300", bg: "bg-violet-500/10", border: "border-violet-500/30" },
  task: { label: "Task", color: "text-sky-300", bg: "bg-sky-500/10", border: "border-sky-500/30" }
};

export const STATUSES = Object.keys(STATUS_META);
export const PRIORITIES = Object.keys(PRIORITY_META);
export const TYPES = Object.keys(TYPE_META);

export const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export function formatDate(date) {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function formatDateTime(date) {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export function timeAgo(date) {
  if (!date) return "—";
  const diff = Date.now() - new Date(date).getTime();
  if (Number.isNaN(diff)) return "—";
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return formatDate(date);
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";
}

const AVATAR_COLORS = [
  "bg-indigo-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-sky-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-teal-500",
  "bg-fuchsia-500"
];

export function avatarColor(seed = "") {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function keyFor(project, index = 0) {
  const k = project?.key || "ISSUE";
  return `${k}-${String(index + 1).padStart(3, "0")}`;
}

export function getErrorMessage(err, fallback = "Something went wrong") {
  return err?.friendlyMessage || err?.response?.data?.message || fallback;
}
