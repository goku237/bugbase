"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FolderKanban, Users } from "lucide-react";
import useAuthProtection from "@/context/useAuthProtection";
import { getProjects } from "@/api/project.api";
import { getBugs } from "@/api/bug.api";
import Avatar from "@/components/Avatar";
import PageLoader from "@/components/PageLoader";
import EmptyState from "@/components/EmptyState";

export default function ProjectsPage() {
  const { user, loading } = useAuthProtection();
  const [projects, setProjects] = useState([]);
  const [counts, setCounts] = useState({});
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!user) return;
    getProjects({ archived: "false" })
      .then((res) => {
        const list = res.data.projects || [];
        setProjects(list);
        return Promise.all(
          list.map((p) =>
            getBugs({ project: p._id, limit: 1 }).then((r) => [p._id, r.data.totalBugs])
          )
        );
      })
      .then((rows) => setCounts(Object.fromEntries(rows)))
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, [user]);

  if (loading) return <PageLoader />;
  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Projects</h1>
          <p className="mt-1 text-sm text-muted">Organize your work into projects and teams.</p>
        </div>
        {(user.role === "admin" || user.role === "developer") && (
          <Link href="/projects/new" className="btn-primary">
            <Plus size={16} /> New Project
          </Link>
        )}
      </div>

      {loadingData ? (
        <PageLoader label="Loading projects..." />
      ) : projects.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create a project to group related issues and invite teammates."
            action={
              (user.role === "admin" || user.role === "developer") && (
                <Link href="/projects/new" className="btn-primary">
                  <Plus size={16} /> New Project
                </Link>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p._id}
              href={`/projects/${p._id}`}
              className="card group flex flex-col p-5 transition hover:border-edge2 hover:bg-panel2"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-sm font-bold text-accent ring-1 ring-accent/20">
                  {p.key}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-zinc-100 group-hover:text-white">
                    {p.name}
                  </h2>
                  <p className="text-xs text-muted">Owned by {p.owner?.name}</p>
                </div>
              </div>

              <p className="mt-4 line-clamp-2 flex-1 text-sm text-zinc-400">
                {p.description || "No description provided."}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-edge pt-4">
                <span className="flex items-center gap-1.5 text-xs text-muted">
                  <Users size={13} /> {p.members?.length || 1} member{(p.members?.length || 1) === 1 ? "" : "s"}
                </span>
                <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                  {counts[p._id] ?? 0} issues
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
