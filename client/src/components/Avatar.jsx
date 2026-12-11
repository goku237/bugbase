import { initials, avatarColor } from "@/lib/format";

export default function Avatar({ user, size = 28, showName = false }) {
  const name = user?.name || user?.email || "?";
  const seed = user?._id || user?.id || name;

  return (
    <span className="inline-flex items-center gap-2">
      <span
        title={name}
        className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-1 ring-white/15 ${avatarColor(seed)}`}
        style={{ width: size, height: size, fontSize: Math.max(size * 0.38, 9) }}
      >
        {initials(name)}
      </span>
      {showName && <span className="text-sm text-zinc-200">{name}</span>}
    </span>
  );
}
