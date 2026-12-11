import { STATUS_META, PRIORITY_META, TYPE_META } from "@/lib/format";

export function StatusBadge({ status, dot = true }) {
  const meta = STATUS_META[status] || STATUS_META.todo;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${meta.bg} ${meta.color} ${meta.border}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />}
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] || PRIORITY_META.medium;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${meta.bg} ${meta.color} ${meta.border}`}
    >
      {meta.label}
    </span>
  );
}

export function TypeBadge({ type }) {
  const meta = TYPE_META[type] || TYPE_META.task;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${meta.bg} ${meta.color} ${meta.border}`}
    >
      {meta.label}
    </span>
  );
}
