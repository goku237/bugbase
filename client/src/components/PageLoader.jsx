"use client";

import { Loader2 } from "lucide-react";

export default function PageLoader({ label = "Loading..." }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted">
      <Loader2 size={28} className="animate-spin text-accent" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
