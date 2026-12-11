"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import useAuthProtection from "@/context/useAuthProtection";
import { createBug } from "@/api/bug.api";
import { getProjects } from "@/api/project.api";
import { getUsers } from "@/api/user.api";
import { useToast } from "@/context/ToastContext";
import { PRIORITIES, TYPES, STATUSES } from "@/lib/format";

export default function CreateIssuePage() {
  const { user, loading } = useAuthProtection();
  const router = useRouter();
  const toast = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "bug",
    priority: "medium",
    status: "todo",
    project: "",
    assignedTo: ""
  });
  const [options, setOptions] = useState({ projects: [], users: [] });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([getProjects(), getUsers()])
      .then(([p, u]) =>
        setOptions({
          projects: p.data.projects || [],
          users: u.data.users || []
        })
      )
      .catch(() => {});
  }, [user]);

  if (loading) return <div className="p-10 text-center text-muted">Loading...</div>;
  if (!user) return null;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        project: form.project || undefined,
        assignedTo: form.assignedTo || undefined
      };
      const res = await createBug(payload);
      toast("Issue created successfully");
      router.push(`/issues/${res.data.bug._id}`);
    } catch (err) {
      setError(err.friendlyMessage || "Failed to create issue");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-fade-in px-4 py-8 sm:px-6">
      <Link href="/issues" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-zinc-200">
        <ArrowLeft size={15} /> Back to issues
      </Link>

      <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Create issue</h1>
      <p className="mt-1 text-sm text-muted">Report a bug, request a feature, or log a task.</p>

      <form onSubmit={onSubmit} className="card mt-6 space-y-5 p-6">
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="label">Title *</label>
          <input
            required
            value={form.title}
            onChange={set("title")}
            placeholder="e.g. Fix login button not working on mobile"
            className="input"
            autoFocus
          />
        </div>

        <div>
          <label className="label">Description *</label>
          <textarea
            required
            value={form.description}
            onChange={set("description")}
            placeholder="Describe the issue, steps to reproduce, and expected behavior..."
            rows={6}
            className="input resize-y"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Type</label>
            <select value={form.type} onChange={set("type")} className="input">
              {TYPES.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select value={form.priority} onChange={set("priority")} className="input">
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select value={form.status} onChange={set("status")} className="input">
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Project</label>
            <select value={form.project} onChange={set("project")} className="input">
              <option value="">No project</option>
              {options.projects.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Assignee</label>
            <select value={form.assignedTo} onChange={set("assignedTo")} className="input">
              <option value="">Unassigned</option>
              {options.users.map((u) => (
                <option key={u._id} value={u._id}>{u.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-edge pt-5">
          <Link href="/issues" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Creating...
              </>
            ) : (
              "Create issue"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
