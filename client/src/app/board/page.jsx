"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  closestCorners
} from "@dnd-kit/core";
import {
  Plus,
  GripVertical,
  Search,
  Bug,
  UserRound
} from "lucide-react";
import useAuthProtection from "@/context/useAuthProtection";
import { getBugs, updateBug } from "@/api/bug.api";
import { getProjects } from "@/api/project.api";
import { useToast } from "@/context/ToastContext";
import { PriorityBadge, TypeBadge } from "@/components/Badge";
import Avatar from "@/components/Avatar";
import PageLoader from "@/components/PageLoader";
import EmptyState from "@/components/EmptyState";
import { STATUS_META, STATUSES } from "@/lib/format";

function DraggableCard({ bug }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: bug._id
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0) rotate(2deg)`
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group cursor-grab rounded-lg border border-edge bg-panel2 p-3 transition hover:border-edge2 active:cursor-grabbing ${
        isDragging ? "z-50 shadow-2xl shadow-black/50 opacity-90" : "shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug text-zinc-100 group-hover:text-white">
          {bug.title}
        </p>
        <GripVertical size={14} className="mt-0.5 shrink-0 text-zinc-600 group-hover:text-zinc-400" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <TypeBadge type={bug.type} />
        <PriorityBadge priority={bug.priority} />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11px] text-muted">
          {bug.project?.key || "ISSUE"}
        </span>
        {bug.assignedTo ? (
          <Avatar user={bug.assignedTo} size={22} />
        ) : (
          <span
            className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-dashed border-edge2 text-[9px] text-muted"
            title="Unassigned"
          >
            <UserRound size={10} />
          </span>
        )}
      </div>
    </div>
  );
}

function Column({ status, bugs }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = STATUS_META[status];

  return (
    <div className="flex w-full flex-col sm:w-[320px] shrink-0">
      <div className="mb-3 flex items-center gap-2 px-1">
        <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
        <h2 className="text-sm font-semibold text-zinc-200">{meta.label}</h2>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted">
          {bugs.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={`flex min-h-[55vh] flex-col gap-2.5 rounded-xl border p-2.5 transition-colors ${
          isOver
            ? "border-accent bg-accent-soft"
            : "border-edge bg-panel/60"
        }`}
      >
        {bugs.length === 0 ? (
          <div className="flex h-24 flex-col items-center justify-center rounded-lg border border-dashed border-edge2 text-xs text-muted">
            Drop issues here
          </div>
        ) : (
          bugs.map((bug) => <DraggableCard key={bug._id} bug={bug} />)
        )}
      </div>
    </div>
  );
}

export default function BoardPage() {
  const { user, loading } = useAuthProtection();
  const toast = useToast();
  const [bugs, setBugs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectFilter, setProjectFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  const [updating, setUpdating] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const fetchBugs = useCallback(() => {
    setLoadingData(true);
    getBugs({ limit: 200, project: projectFilter || undefined })
      .then((res) => setBugs(res.data.bugs || []))
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, [projectFilter]);

  useEffect(() => {
    if (!user) return;
    const t = setTimeout(fetchBugs, 0);
    return () => clearTimeout(t);
  }, [user, projectFilter, fetchBugs]);

  useEffect(() => {
    if (!user) return;
    getProjects()
      .then((res) => setProjects(res.data.projects || []))
      .catch(() => {});
  }, [user]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bugs;
    return bugs.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
    );
  }, [bugs, search]);

  const byStatus = useMemo(() => {
    const groups = { todo: [], "in-progress": [], done: [] };
    visible.forEach((b) => {
      if (groups[b.status]) groups[b.status].push(b);
    });
    return groups;
  }, [visible]);

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const moving = bugs.find((b) => b._id === active.id);
    if (!moving) return;

    let targetStatus = null;
    if (STATUSES.includes(over.id)) {
      targetStatus = over.id;
    } else {
      const targetBug = bugs.find((b) => b._id === over.id);
      if (targetBug) targetStatus = targetBug.status;
    }

    if (!targetStatus || targetStatus === moving.status) return;

    setBugs((prev) =>
      prev.map((b) =>
        b._id === moving._id ? { ...b, status: targetStatus } : b
      )
    );

    setUpdating(true);
    try {
      await updateBug(moving._id, { status: targetStatus });
      toast(`Moved to ${STATUS_META[targetStatus].label}`);
    } catch (err) {
      setBugs((prev) =>
        prev.map((b) =>
          b._id === moving._id ? { ...b, status: moving.status } : b
        )
      );
      toast(err.friendlyMessage || "Failed to update status", "error");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Board</h1>
          <p className="mt-1 text-sm text-muted">Drag issues between statuses to update them.</p>
        </div>
        <Link href="/issues/new" className="btn-primary">
          <Plus size={16} /> New Issue
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search board..."
            className="input pl-9"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="input w-auto min-w-[180px]"
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        {updating && <span className="text-xs text-muted">Saving…</span>}
      </div>

      {loadingData ? (
        <PageLoader label="Loading board..." />
      ) : visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Bug}
            title="No issues on the board"
            description="Create an issue or adjust your filters."
            action={
              <Link href="/issues/new" className="btn-primary">
                <Plus size={16} /> Create issue
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-6 overflow-x-auto pb-4 sm:flex-row">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
          >
            {STATUSES.map((status) => (
              <Column key={status} status={status} bugs={byStatus[status]} />
            ))}
          </DndContext>
        </div>
      )}
    </div>
  );
}
