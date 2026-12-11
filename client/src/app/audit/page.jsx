"use client";

import { useEffect, useState } from "react";
import { ScrollText, Loader2 } from "lucide-react";
import Protected from "@/components/Protected";
import { getAuditLogs } from "@/api/user.api";
import Avatar from "@/components/Avatar";
import PageLoader from "@/components/PageLoader";
import EmptyState from "@/components/EmptyState";
import { timeAgo } from "@/lib/format";

const ACTION_COLORS = {
  CREATE_BUG: "text-emerald-300 border-emerald-500/30",
  UPDATE_BUG: "text-amber-300 border-amber-500/30",
  DELETE_BUG: "text-red-300 border-red-500/30",
  ADD_COMMENT: "text-sky-300 border-sky-500/30",
  ADD_ATTACHMENT: "text-violet-300 border-violet-500/30",
  CREATE_PROJECT: "text-emerald-300 border-emerald-500/30",
  UPDATE_PROJECT: "text-amber-300 border-amber-500/30",
  DELETE_PROJECT: "text-red-300 border-red-500/30",
  ADD_PROJECT_MEMBER: "text-sky-300 border-sky-500/30",
  REMOVE_PROJECT_MEMBER: "text-orange-300 border-orange-500/30"
};

export default function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    getAuditLogs()
      .then((res) => setLogs(res.data.logs || []))
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, []);

  return (
    <Protected adminOnly>
      <div className="mx-auto max-w-5xl animate-fade-in px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Audit log</h1>
          <p className="mt-1 text-sm text-muted">A trail of every action taken across the workspace.</p>
        </div>

        <div className="card mt-6">
          {loadingData ? (
            <PageLoader label="Loading audit log..." />
          ) : logs.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={ScrollText} title="No activity yet" description="Actions you and your team take will show up here." />
            </div>
          ) : (
            <ul className="divide-y divide-edge">
              {logs.map((log) => (
                <li key={log._id} className="flex items-center gap-4 px-5 py-3.5">
                  <Avatar user={log.performedBy} size={30} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-zinc-200">
                      <span className="font-semibold text-zinc-100">{log.performedBy?.name || "Unknown"}</span>{" "}
                      performed{" "}
                      <span
                        className={`mx-1 inline-block rounded border px-1.5 py-0.5 text-xs font-medium ${
                          ACTION_COLORS[log.action] || "border-edge2 text-zinc-300"
                        }`}
                      >
                        {log.action.replace(/_/g, " ")}
                      </span>
                      on {log.entity}
                    </p>
                    {log.meta && Object.keys(log.meta).length > 0 && (
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {JSON.stringify(log.meta)}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(log.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Protected>
  );
}
