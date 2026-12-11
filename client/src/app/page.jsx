"use client";

import { useEffect, useState, useContext } from "react";
import Link from "next/link";
import {
  ListTodo,
  ClipboardList,
  Loader2,
  ArrowUpRight,
  Plus,
  FolderKanban,
  Bug,
  Users
} from "lucide-react";
import useAuthProtection from "@/context/useAuthProtection";
import { AuthContext } from "@/context/AuthContext";
import { getBugStats, getBugs } from "@/api/bug.api";
import { getProjects } from "@/api/project.api";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/Badge";
import Avatar from "@/components/Avatar";
import PageLoader from "@/components/PageLoader";
import EmptyState from "@/components/EmptyState";
import { timeAgo } from "@/lib/format";

export default function Dashboard() {
  const { user, loading } = useAuthProtection();
  const { user: authUser } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getBugStats(), getBugs({ limit: 6 }), getProjects({ archived: "false" })])
      .then(([s, b, p]) => {
        setStats(s.data.stats);
        setRecent(b.data.bugs || []);
        setProjects(p.data.projects || []);
      })
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, [user]);

  if (loading) return <PageLoader />;
  if (!user) return null;

  const statCards = [
    { label: "Total Issues", value: stats?.total ?? 0, icon: ClipboardList, color: "text-sky-300 bg-sky-500/10" },
    { label: "To Do", value: stats?.byStatus?.todo ?? 0, icon: ListTodo, color: "text-zinc-300 bg-white/5" },
    { label: "In Progress", value: stats?.byStatus?.["in-progress"] ?? 0, icon: ListTodo, color: "text-amber-300 bg-amber-500/10" },
    { label: "Done", value: stats?.byStatus?.done ?? 0, icon: ListTodo, color: "text-emerald-300 bg-emerald-500/10" }
  ];

  const priorityData = [
    { key: "critical", label: "Critical", value: stats?.byPriority?.critical ?? 0, bar: "bg-red-500" },
    { key: "high", label: "High", value: stats?.byPriority?.high ?? 0, bar: "bg-orange-500" },
    { key: "medium", label: "Medium", value: stats?.byPriority?.medium ?? 0, bar: "bg-amber-500" },
    { key: "low", label: "Low", value: stats?.byPriority?.low ?? 0, bar: "bg-sky-500" }
  ];
  const priorityTotal = priorityData.reduce((a, p) => a + p.value, 0) || 1;

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Welcome back, {authUser?.name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here&apos;s what&apos;s happening across your workspace.
          </p>
        </div>
        <Link href="/issues/new" className="btn-primary">
          <Plus size={16} /> New Issue
        </Link>
      </div>

      {loadingData ? (
        <PageLoader label="Loading dashboard..." />
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="card animate-fade-in p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted">{c.label}</p>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.color}`}>
                      <Icon size={16} />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-bold text-zinc-100">{c.value}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="card">
                <div className="flex items-center justify-between border-b border-edge px-5 py-4">
                  <h2 className="text-sm font-semibold text-zinc-100">Recent issues</h2>
                  <Link href="/issues" className="flex items-center gap-1 text-sm text-accent hover:underline">
                    View all <ArrowUpRight size={14} />
                  </Link>
                </div>
                {recent.length === 0 ? (
                  <div className="p-5">
                    <EmptyState
                      icon={Bug}
                      title="No issues yet"
                      description="Create your first issue to start tracking work."
                      action={
                        <Link href="/issues/new" className="btn-primary">
                          <Plus size={16} /> Create issue
                        </Link>
                      }
                    />
                  </div>
                ) : (
                  <ul className="divide-y divide-edge">
                    {recent.map((b) => (
                      <li key={b._id}>
                        <Link
                          href={`/issues/${b._id}`}
                          className="group flex items-center gap-4 px-5 py-3.5 transition hover:bg-white/[0.03]"
                        >
                          <span className="w-4 shrink-0 text-xs font-mono text-muted">
                            {b.project?.key ? `${b.project.key}-` : ""}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-zinc-100 group-hover:text-white">
                              {b.title}
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              {b.project?.name || "No project"} · {timeAgo(b.createdAt)}
                            </p>
                          </div>
                          <div className="hidden items-center gap-2 sm:flex">
                            <TypeBadge type={b.type} />
                            <PriorityBadge priority={b.priority} />
                            <StatusBadge status={b.status} />
                          </div>
                          {b.assignedTo ? (
                            <Avatar user={b.assignedTo} size={26} />
                          ) : (
                            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full border border-dashed border-edge2 text-[10px] text-muted">
                              —
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="card p-5">
                <h2 className="text-sm font-semibold text-zinc-100">By priority</h2>
                <div className="mt-4 space-y-3">
                  {priorityData.map((p) => (
                    <div key={p.key}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-zinc-300">{p.label}</span>
                        <span className="text-muted">{p.value}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                        <div
                          className={`h-full rounded-full ${p.bar}`}
                          style={{ width: `${(p.value / priorityTotal) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-100">Projects</h2>
                  <Link href="/projects" className="flex items-center gap-1 text-sm text-accent hover:underline">
                    View all <ArrowUpRight size={14} />
                  </Link>
                </div>
                {projects.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">No projects yet.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {projects.slice(0, 4).map((p) => (
                      <li key={p._id}>
                        <Link
                          href={`/projects/${p._id}`}
                          className="flex items-center gap-3 rounded-lg border border-edge p-3 transition hover:border-edge2 hover:bg-white/[0.03]"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent">
                            {p.key}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-zinc-100">{p.name}</p>
                            <p className="text-xs text-muted">{p.members?.length ?? 0} members</p>
                          </div>
                          <Users size={14} className="text-muted" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
