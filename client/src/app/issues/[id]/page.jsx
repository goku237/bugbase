"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Send,
  Paperclip,
  Pencil,
  Trash2,
  Check,
  X,
  MessageSquare,
  CalendarClock,
  UserRound,
  AlertTriangle
} from "lucide-react";
import Link from "next/link";
import useAuthProtection from "@/context/useAuthProtection";
import { getBugById, updateBug, deleteBug } from "@/api/bug.api";
import { getCommentsByBug, addComment } from "@/api/comment.api";
import { getAttachmentsByBug, uploadAttachment } from "@/api/attachment.api";
import { getUsers } from "@/api/user.api";
import { getProjects } from "@/api/project.api";
import { useToast } from "@/context/ToastContext";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/Badge";
import Avatar from "@/components/Avatar";
import Modal from "@/components/Modal";
import PageLoader from "@/components/PageLoader";
import { STATUSES, PRIORITIES, TYPES, STATUS_META, timeAgo } from "@/lib/format";

export default function IssueDetailPage() {
  const { user, loading } = useAuthProtection();
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();

  const [bug, setBug] = useState(null);
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [changing, setChanging] = useState(null);

  const load = useCallback(() => {
    return Promise.all([
      getBugById(id),
      getCommentsByBug(id),
      getAttachmentsByBug(id)
    ])
      .then(([b, c, a]) => {
        setBug(b.data.bug);
        setComments(c.data.comments || []);
        setAttachments(a.data.attachments || []);
      })
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    if (!user) return;
    const t = setTimeout(() => load(), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, id]);

  useEffect(() => {
    if (!user) return;
    getUsers()
      .then((res) => setUsers(res.data.users || []))
      .catch(() => {});
    getProjects()
      .then((res) => setProjects(res.data.projects || []))
      .catch(() => {});
  }, [user, id]);

  if (loading) return <PageLoader />;
  if (!user) return null;

  const canManage =
    user.role === "admin" || user.role === "developer" || bug?.createdBy?._id === user._id;

  const changeField = async (key, value) => {
    if (value === bug[key]) return;
    setChanging(key);
    const prev = bug[key];
    setBug((b) => ({ ...b, [key]: value }));
    try {
      await updateBug(id, { [key]: value });
      toast("Issue updated");
    } catch (err) {
      setBug((b) => ({ ...b, [key]: prev }));
      toast(err.friendlyMessage || "Update failed", "error");
    } finally {
      setChanging(null);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPosting(true);
    try {
      await addComment(id, commentText);
      setCommentText("");
      const res = await getCommentsByBug(id);
      setComments(res.data.comments || []);
      toast("Comment added");
    } catch (err) {
      toast(err.friendlyMessage || "Failed to add comment", "error");
    } finally {
      setPosting(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await uploadAttachment(id, fd);
      const res = await getAttachmentsByBug(id);
      setAttachments(res.data.attachments || []);
      toast("Attachment uploaded");
    } catch (err) {
      toast(err.friendlyMessage || "Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateBug(id, draft);
      setBug((b) => ({ ...b, title: draft.title, description: draft.description }));
      setEditing(false);
      toast("Issue updated");
    } catch (err) {
      toast(err.friendlyMessage || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteBug(id);
      toast("Issue deleted");
      router.push("/issues");
    } catch (err) {
      toast(err.friendlyMessage || "Delete failed", "error");
      setDeleting(false);
    }
  };

  const attUrl = (a) =>
    a.fileUrl.startsWith("http")
      ? a.fileUrl
      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"}`.replace(/\/api$/, "") + a.fileUrl;

  return (
    <div className="mx-auto max-w-5xl animate-fade-in px-4 py-8 sm:px-6">
      <Link href="/issues" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-zinc-200">
        <ArrowLeft size={15} /> Back to issues
      </Link>

      <div className="card overflow-hidden">
        <div className="border-b border-edge px-6 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-muted">
              {bug?.project?.key || "ISSUE"}
            </span>
            <TypeBadge type={bug?.type} />
            <PriorityBadge priority={bug?.priority} />
            <StatusBadge status={bug?.status} />
          </div>

          <div className="mt-3 flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              {editing ? (
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="input text-lg font-semibold"
                  autoFocus
                />
              ) : (
                <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
                  {bug?.title}
                </h1>
              )}
            </div>
            <div className="flex shrink-0 gap-1.5">
              {canManage && !editing && (
                <button
                  onClick={() => {
                    setDraft({ title: bug.title, description: bug.description });
                    setEditing(true);
                  }}
                  className="btn-secondary px-3 py-2"
                  title="Edit"
                >
                  <Pencil size={15} />
                </button>
              )}
              {canManage && (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="btn-danger px-3 py-2"
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>

          {editing && (
            <div className="mt-3">
              <textarea
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                rows={5}
                className="input resize-y"
              />
              <div className="mt-3 flex justify-end gap-2">
                <button onClick={() => setEditing(false)} className="btn-secondary">
                  <X size={15} /> Cancel
                </button>
                <button onClick={handleSave} disabled={saving} className="btn-primary">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Save
                </button>
              </div>
            </div>
          )}

          {!editing && bug?.description && (
            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
              {bug.description}
            </p>
          )}
        </div>

        <div className="grid gap-px bg-edge sm:grid-cols-4">
          {[
            {
              label: "Assignee",
              value: (
                <select
                  value={bug?.assignedTo?._id || ""}
                  onChange={(e) => changeField("assignedTo", e.target.value || null)}
                  disabled={!canManage || changing === "assignedTo"}
                  className="input !border-0 bg-transparent !p-0 !shadow-none"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>{u.name}</option>
                  ))}
                </select>
              )
            },
            {
              label: "Status",
              value: (
                <select
                  value={bug?.status}
                  onChange={(e) => changeField("status", e.target.value)}
                  disabled={!canManage || changing === "status"}
                  className="input !border-0 bg-transparent !p-0 !shadow-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_META[s].label}</option>
                  ))}
                </select>
              )
            },
            {
              label: "Priority",
              value: (
                <select
                  value={bug?.priority}
                  onChange={(e) => changeField("priority", e.target.value)}
                  disabled={!canManage || changing === "priority"}
                  className="input !border-0 bg-transparent !p-0 !shadow-none"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
                </select>
              )
            },
            {
              label: "Project",
              value: (
                <select
                  value={bug?.project?._id || ""}
                  onChange={(e) => changeField("project", e.target.value || null)}
                  disabled={!canManage || changing === "project"}
                  className="input !border-0 bg-transparent !p-0 !shadow-none"
                >
                  <option value="">No project</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              )
            }
          ].map((f) => (
            <div key={f.label} className="bg-panel px-5 py-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted">{f.label}</p>
              <div className="mt-1.5">{f.value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-edge px-6 py-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <UserRound size={13} />
            Reported by {bug?.createdBy?.name || "Unknown"}
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarClock size={13} />
            Created {timeAgo(bug?.createdAt)}
          </span>
          <span className="flex items-center gap-1.5">
            Updated {timeAgo(bug?.updatedAt)}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="card">
            <div className="flex items-center gap-2 border-b border-edge px-5 py-4">
              <MessageSquare size={16} className="text-accent" />
              <h2 className="text-sm font-semibold text-zinc-100">Comments</h2>
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted">{comments.length}</span>
            </div>

            <form onSubmit={handleComment} className="flex gap-2 border-b border-edge p-4">
              <div className="flex-1">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  rows={2}
                  className="input resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={posting || !commentText.trim()}
                className="btn-primary self-end px-3 py-2"
                title="Post comment"
              >
                {posting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              </button>
            </form>

            <ul className="divide-y divide-edge">
              {comments.length === 0 ? (
                <li className="px-5 py-8 text-center text-sm text-muted">
                  No comments yet. Start the conversation.
                </li>
              ) : (
                comments.map((c) => (
                  <li key={c._id} className="flex gap-3 px-5 py-4">
                    <Avatar user={c.user} size={32} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-zinc-100">{c.user?.name}</span>
                        <span className="text-xs text-muted">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-300">{c.message}</p>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center gap-2 border-b border-edge px-5 py-4">
              <Paperclip size={16} className="text-accent" />
              <h2 className="text-sm font-semibold text-zinc-100">Attachments</h2>
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted">{attachments.length}</span>
            </div>

            <div className="p-4">
              <label
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-edge2 px-4 py-6 text-center transition hover:border-accent hover:bg-accent-soft ${
                  uploading ? "pointer-events-none opacity-60" : ""
                }`}
              >
                <input type="file" onChange={handleUpload} className="hidden" disabled={uploading} />
                {uploading ? (
                  <Loader2 size={18} className="animate-spin text-accent" />
                ) : (
                  <Paperclip size={18} className="text-accent" />
                )}
                <p className="mt-2 text-xs text-muted">
                  {uploading ? "Uploading..." : "Click to upload a screenshot or PDF (max 5MB)"}
                </p>
              </label>

              <ul className="mt-3 space-y-2">
                {attachments.length === 0 ? (
                  <li className="py-4 text-center text-xs text-muted">No attachments yet.</li>
                ) : (
                  attachments.map((a) => (
                    <li key={a._id}>
                      <a
                        href={attUrl(a)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg border border-edge p-2.5 text-sm text-zinc-300 transition hover:border-edge2 hover:bg-white/[0.03]"
                      >
                        <Paperclip size={14} className="shrink-0 text-accent" />
                        <span className="min-w-0 flex-1 truncate">{a.filename}</span>
                        <span className="text-xs text-muted">{a.fileType}</span>
                      </a>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete issue?"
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
            This will permanently delete <span className="font-semibold text-zinc-100">&ldquo;{bug?.title}&rdquo;</span>{" "}
            along with its comments and attachments. This action cannot be undone.
          </p>
        </div>
      </Modal>
    </div>
  );
}
