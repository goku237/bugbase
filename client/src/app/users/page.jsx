"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Trash2,
  Shield,
  AlertTriangle
} from "lucide-react";
import Protected from "@/components/Protected";
import { getUsers, updateUserRole, deleteUser } from "@/api/user.api";
import { useToast } from "@/context/ToastContext";
import Avatar from "@/components/Avatar";
import PageLoader from "@/components/PageLoader";
import Modal from "@/components/Modal";
import { formatDate } from "@/lib/format";
import useAuthProtection from "@/context/useAuthProtection";

const ROLES = ["admin", "developer", "reporter"];

const ROLE_STYLES = {
  admin: "bg-red-500/10 text-red-300 border-red-500/30",
  developer: "bg-violet-500/10 text-violet-300 border-violet-500/30",
  reporter: "bg-sky-500/10 text-sky-300 border-sky-500/30"
};

export default function UsersPage() {
  const { user } = useAuthProtection();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [changingRole, setChangingRole] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getUsers()
      .then((res) => setUsers(res.data.users || []))
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, []);

  const handleRole = async (userId, role) => {
    setChangingRole(userId);
    try {
      await updateUserRole(userId, role);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role } : u))
      );
      toast("Role updated");
    } catch (err) {
      toast(err.friendlyMessage || "Failed to update role", "error");
    } finally {
      setChangingRole(null);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteUser(toDelete._id);
      setUsers((prev) => prev.filter((u) => u._id !== toDelete._id));
      setToDelete(null);
      toast("User deleted");
    } catch (err) {
      toast(err.friendlyMessage || "Failed to delete user", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Protected adminOnly>
      <div className="mx-auto max-w-5xl animate-fade-in px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Users</h1>
          <p className="mt-1 text-sm text-muted">Manage team members and their roles.</p>
        </div>

        <div className="card mt-6 overflow-hidden">
          {loadingData ? (
            <PageLoader label="Loading users..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-edge text-xs uppercase tracking-wider text-muted">
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-edge">
                  {users.map((u) => (
                    <tr key={u._id} className="transition hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar user={u} size={32} />
                          <div>
                            <p className="font-medium text-zinc-100">{u.name}</p>
                            <p className="text-xs text-muted">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${ROLE_STYLES[u.role]}`}
                        >
                          <Shield size={12} />
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={u.role}
                            onChange={(e) => handleRole(u._id, e.target.value)}
                            disabled={changingRole === u._id}
                            className="input w-auto !py-1.5 text-xs"
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => setToDelete(u)}
                            disabled={u._id === user?._id}
                            className="rounded-md p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
                            title="Delete user"
                          >
                            {changingRole === u._id ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete user?"
        footer={
          <>
            <button onClick={() => setToDelete(null)} className="btn-secondary">Cancel</button>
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
            Delete <span className="font-semibold text-zinc-100">{toDelete?.name}</span>? They will lose access to all
            projects immediately.
          </p>
        </div>
      </Modal>
    </Protected>
  );
}
