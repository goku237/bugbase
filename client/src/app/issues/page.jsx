"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Bug,
  ArrowUpDown,
  FilterX
} from "lucide-react";
import useAuthProtection from "@/context/useAuthProtection";
import { getBugs } from "@/api/bug.api";
import { getProjects } from "@/api/project.api";
import { getUsers } from "@/api/user.api";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/Badge";
import Avatar from "@/components/Avatar";
import PageLoader from "@/components/PageLoader";
import EmptyState from "@/components/EmptyState";
import { STATUSES, PRIORITIES, TYPES, timeAgo } from "@/lib/format";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "priority", label: "Priority" },
  { value: "title", label: "Title A–Z" },
  { value: "updated", label: "Recently updated" }
];

const DEFAULT_FILTERS = {
  search: "",
  status: "",
  priority: "",
  type: "",
  project: "",
  assignedTo: "",
  sort: "newest"
};

export default function IssuesPage() {
  const { user, loading } = useAuthProtection();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [data, setData] = useState({ bugs: [], totalBugs: 0, totalPages: 1, page: 1 });
  const [options, setOptions] = useState({ projects: [], users: [] });
  const [loadingData, setLoadingData] = useState(true);
  const searchTimer = useRef(null);

  const query = useMemo(
    () => ({
      search: filters.search || undefined,
      status: filters.status || undefined,
      priority: filters.priority || undefined,
      type: filters.type || undefined,
      project: filters.project || undefined,
      assignedTo: filters.assignedTo || undefined,
      sort: filters.sort || undefined,
      page: data.page,
      limit: 10
    }),
    [filters, data.page]
  );

  const fetchBugs = useCallback(() => {
    setLoadingData(true);
    getBugs(query)
      .then((res) => {
        setData({
          bugs: res.data.bugs || [],
          totalBugs: res.data.totalBugs || 0,
          totalPages: res.data.totalPages || 1,
          page: res.data.page || 1
        });
      })
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, [query]);

  useEffect(() => {
    if (!user) return;
    const t = setTimeout(fetchBugs, 0);
    return () => clearTimeout(t);
  }, [user, fetchBugs]);

  useEffect(() => {
    if (!user) return;
    Promise.all([getProjects(), getUsers()])
      .then(([p, u]) => {
        setOptions({
          projects: p.data.projects || [],
          users: u.data.users || []
        });
      })
      .catch(() => {});
  }, [user]);

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setData((d) => ({ ...d, page: 1 }));
  };

  const onSearch = (value) => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setFilter("search", value), 450);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setData((d) => ({ ...d, page: 1 }));
  };

  if (loading) return <PageLoader />;
  if (!user) return null;

  const hasActiveFilters = Object.entries(filters).some(
    ([k, v]) => k !== "search" && k !== "sort" && v
  );

  const selectClass = "input w-auto min-w-[120px]";

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Issues</h1>
          <p className="mt-1 text-sm text-muted">
            {data.totalBugs} issue{data.totalBugs === 1 ? "" : "s"}
          </p>
        </div>
        <Link href="/issues/new" className="btn-primary">
          <Plus size={16} /> New Issue
        </Link>
      </div>

      <div className="card mt-6 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              defaultValue={filters.search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search by title or description..."
              className="input pl-9"
            />
          </div>
          <select
            className={selectClass}
            value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace("-", " ")}</option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.priority}
            onChange={(e) => setFilter("priority", e.target.value)}
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.type}
            onChange={(e) => setFilter("type", e.target.value)}
          >
            <option value="">All types</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.project}
            onChange={(e) => setFilter("project", e.target.value)}
          >
            <option value="">All projects</option>
            {options.projects.map((p) => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.assignedTo}
            onChange={(e) => setFilter("assignedTo", e.target.value)}
          >
            <option value="">Any assignee</option>
            {options.users.map((u) => (
              <option key={u._id} value={u._id}>{u.name}</option>
            ))}
          </select>
          <select
            className={selectClass}
            value={filters.sort}
            onChange={(e) => setFilter("sort", e.target.value)}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {hasActiveFilters && (
            <button onClick={resetFilters} className="btn-ghost px-3 py-2" title="Clear filters">
              <FilterX size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="card mt-4 overflow-hidden">
        {loadingData ? (
          <PageLoader label="Loading issues..." />
        ) : data.bugs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Bug}
              title="No issues found"
              description={
                hasActiveFilters
                  ? "Try adjusting your filters or search terms."
                  : "Create your first issue to get started."
              }
              action={
                !hasActiveFilters && (
                  <Link href="/issues/new" className="btn-primary">
                    <Plus size={16} /> Create issue
                  </Link>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-edge text-xs uppercase tracking-wider text-muted">
                    <th className="px-5 py-3 font-medium">Issue</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Assignee</th>
                    <th className="px-4 py-3 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <ArrowUpDown size={12} /> Updated
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-edge">
                  {data.bugs.map((b) => (
                    <tr
                      key={b._id}
                      className="cursor-pointer transition hover:bg-white/[0.03]"
                      onClick={() => (window.location.href = `/issues/${b._id}`)}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-zinc-100">{b.title}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {b.project?.key || "ISSUE"} · {b.project?.name || "No project"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5"><TypeBadge type={b.type} /></td>
                      <td className="px-4 py-3.5"><PriorityBadge priority={b.priority} /></td>
                      <td className="px-4 py-3.5"><StatusBadge status={b.status} /></td>
                      <td className="px-4 py-3.5">
                        {b.assignedTo ? (
                          <Avatar user={b.assignedTo} size={26} showName />
                        ) : (
                          <span className="text-xs text-muted">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted">{timeAgo(b.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-edge md:hidden">
              {data.bugs.map((b) => (
                <li key={b._id}>
                  <Link href={`/issues/${b._id}`} className="block px-5 py-4 transition hover:bg-white/[0.03]">
                    <p className="font-medium text-zinc-100">{b.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <TypeBadge type={b.type} />
                      <PriorityBadge priority={b.priority} />
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="mt-2 text-xs text-muted">
                      {b.assignedTo ? `Assigned to ${b.assignedTo.name}` : "Unassigned"} · {timeAgo(b.updatedAt)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-muted">
            Page {data.page} of {data.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              disabled={data.page <= 1}
              onClick={() => setData((d) => ({ ...d, page: d.page - 1 }))}
              className="btn-secondary px-3 py-2"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              disabled={data.page >= data.totalPages}
              onClick={() => setData((d) => ({ ...d, page: d.page + 1 }))}
              className="btn-secondary px-3 py-2"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
