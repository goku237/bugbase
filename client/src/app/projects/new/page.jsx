"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Protected from "@/components/Protected";
import { createProject } from "@/api/project.api";
import { useToast } from "@/context/ToastContext";

export default function NewProjectPage() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", key: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[A-Za-z0-9]+$/.test(form.key.trim())) {
      setError("Project key can only contain letters and numbers (e.g. WEB)");
      return;
    }
    setSubmitting(true);
    try {
      const res = await createProject({
        name: form.name,
        key: form.key,
        description: form.description
      });
      toast("Project created");
      router.push(`/projects/${res.data.project._id}`);
    } catch (err) {
      setError(err.friendlyMessage || "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Protected>
      <div className="mx-auto max-w-2xl animate-fade-in px-4 py-8 sm:px-6">
        <Link href="/projects" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-zinc-200">
          <ArrowLeft size={15} /> Back to projects
        </Link>

        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Create project</h1>
        <p className="mt-1 text-sm text-muted">Projects group related issues under a single key.</p>

        <form onSubmit={onSubmit} className="card mt-6 space-y-5 p-6">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="label">Project name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Website Revamp"
              className="input"
              autoFocus
            />
          </div>

          <div>
            <label className="label">Project key *</label>
            <input
              required
              value={form.key}
              onChange={(e) => setForm({ ...form, key: e.target.value.toUpperCase() })}
              placeholder="e.g. WEB"
              className="input uppercase"
            />
            <p className="mt-1.5 text-xs text-muted">
              Short code used in issue keys like WEB-001. Letters and numbers only.
            </p>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What is this project about?"
              rows={4}
              className="input resize-y"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-edge pt-5">
            <Link href="/projects" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Creating...
                </>
              ) : (
                "Create project"
              )}
            </button>
          </div>
        </form>
      </div>
    </Protected>
  );
}
