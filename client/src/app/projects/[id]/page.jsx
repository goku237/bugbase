"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserPlus,
  Loader2,
  X,
  Bug,
  FolderKanban,
  Users,
  Trash2,
  AlertTriangle
} from "lucide-react";
import Link from "next/link";
import useAuthProtection from "@/context/useAuthProtection";
import {
  getProjectById,
  addMember,
  removeMember,
  deleteProject
} from "@/api/project.api";
import { getBugs } from "@/api/bug.api";
import { useToast } from "@/context/ToastContext";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/Badge";
import Avatar from "@/components/Avatar";
import PageLoader from "@/components/PageLoader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { timeAgo } from "@/lib/format";

export default function ProjectDetailPage() {
  const { user, loading } = useAuthProtection();
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [bugs, setBugs] = useState([]);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProjectById(id)
      .then((res) => setProject(res.data.project))
      .catch(() => {});
    getBugs({ project: id, limit: 50 })
      .then((res) => setBugs(res.data.bugs || []))
      .catch(() => {});
  }, [user, id]);

  if (loading) return <PageLoader />;
  if (!user) return null;
  if (!project) return <PageLoader label="Loading project..." />;

  const canManage =
    user.role === "admin" ||
    project.owner?._id === user._id ||
    (user.role === "developer" && project.members?.some((m) => m._id === user._id));

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setAdding(true);
    try {
      const res = await addMember(id, email);
      setProject(res.data.project);
      setEmail("");
      toast("Member added");
    } catch (err) {
      toast(err.friendlyMessage || "Failed to add member", "error");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (userId) => {
    setRemoving(true);
    try {
      const res = await removeMember(id, userId);
      setProject(res.data.project);
      toast("Member removed");
    } catch (err) {
      toast(err.friendlyMessage || "Failed to remove member", "error");
    } finally {
      setRemoving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProject(id);
      toast("Project deleted");
      router.push("/projects");
    } catch (err) {
      toast(err.friendlyMessage || "Delete failed", "error");
      setDeleting(false);
    }
  };

  const members = project.members || [];

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-8 sm:px-6">
      <Link href="/projects" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-zinc-200">
        <ArrowLeft size={15} /> Back to projects
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-lg font-bold text-accent ring-1 ring-accent/20">
              {project.key}
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-100">{project.name}</h1>
              <p className="mt-1 max-w-xl text-sm text-zinc-400">
                {project.description || "No description provided."}
              </p>
              <p className="mt-2 text-xs text-muted">
                Created {timeAgo(project.createdAt)} by {project.owner?.name}
              </p>
            </div>
          </div>
          {canManage && (
            <button onClick={() => setConfirmDelete(true)} className="btn-danger">
              <Trash2 size={15} /> Delete project
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="card border-edge bg-panel2 p-5 lg:col-span-1">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                <Users size={15} className="text-accent" /> Members
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted">{members.length}</span>
              </h2>
            </div>

            {canManage && (
              <form onSubmit={handleAdd} className="mt-4 flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  className="input"
                />
                <button type="submit" disabled={adding} className="btn-primary shrink-0 px-3 py-2" title="Add member">
                  {adding ? <Loader2 size={15} className="animate-spin" /> : <UserPlus size={15} />}
                </button>
              </form>
            )}

            <ul className="mt-4 space-y-2.5">
              {members.map((m) => {
                const isOwner = m._id === project.owner?._id;
                return (
                  <li key={m._id} className="flex items-center gap-2.5">
                    <Avatar user={m} size={30} showName />
                    {isOwner && (
                      <span className="rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                        Owner
                      </span>
                    )}
                    {canManage && !isOwner && (
                      <button
                        onClick={() => handleRemove(m._id)}
                        disabled={removing}
                        className="ml-auto rounded p-1 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                        title="Remove member"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-edge px-5 py-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                  <Bug size={15} className="text-accent" /> Issues
                </h2>
                <Link href={`/issues/new`} className="btn-secondary px-3 py-1.5 text-xs">
                  + New Issue
                </Link>
              </div>
              {bugs.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={FolderKanban}
                    title="No issues in this project"
                    description="Create an issue and assign it to this project."
                  />
                </div>
              ) : (
                <ul className="divide-y divide-edge">
                  {bugs.map((b) => (
                    <li key={b._id}>
                      <Link
                        href={`/issues/${b._id}`}
                        className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-white/[0.03]"
                      >
                        <span className="text-xs font-mono text-muted">{project.key}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-100">{b.title}</p>
                          <p className="mt-0.5 text-xs text-muted">{timeAgo(b.createdAt)}</p>
                        </div>
                        <div className="hidden items-center gap-2 sm:flex">
                          <TypeBadge type={b.type} />
                          <PriorityBadge priority={b.priority} />
                          <StatusBadge status={b.status} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete project?"
        footer={
          <>
            <button onClick={() => setConfirmDelete(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} disabled={deleting} className="btn-danger">
              {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              Delete
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-400" />
          <p className="text-sm text-zinc-300">
            This will permanently delete <span className="font-semibold text-zinc-100">{project.name}</span>. Its{" "}
            {bugs.length} issue{bugs.length === 1 ? "" : "s"} will remain but become unassigned.
          </p>
        </div>
      </Modal>
    </div>
  );
}
