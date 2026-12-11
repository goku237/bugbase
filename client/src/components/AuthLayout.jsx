"use client";

import { Bug, CheckCircle2 } from "lucide-react";

const FEATURES = [
  "Kanban board with drag & drop",
  "Priority & status tracking",
  "Real-time team collaboration"
];

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden p-10 lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 via-violet-600/20 to-emerald-600/10" />
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
            <Bug size={22} />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            BugBase
          </span>
        </div>

        <div className="relative">
          <h1 className="max-w-md text-4xl font-bold leading-tight tracking-tight text-white">
            Ship better software with a tracker your team will love.
          </h1>
          <ul className="mt-8 space-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3 text-white/85">
                <CheckCircle2 size={18} className="text-emerald-400" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/50">
          Built with the MERN stack · React, Node.js, Express & MongoDB
        </p>
      </div>

      <div className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="mb-8 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
              <Bug size={22} />
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100">
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
