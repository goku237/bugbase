"use client";

import { useContext, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  ListTodo,
  FolderKanban,
  Users,
  ScrollText,
  LogOut,
  Bug,
  ChevronDown,
  Menu,
  X
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import Avatar from "./Avatar";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/board", label: "Board", icon: Kanban },
    { href: "/issues", label: "Issues", icon: ListTodo },
    { href: "/projects", label: "Projects", icon: FolderKanban }
  ];

  if (user.role === "admin") {
    links.push({ href: "/users", label: "Users", icon: Users });
    links.push({ href: "/audit", label: "Audit", icon: ScrollText });
  }

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-edge bg-base/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <Bug size={17} />
            </span>
            <span className="text-base font-bold tracking-tight text-zinc-100">
              BugBase
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const Icon = l.icon;
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                  }`}
                >
                  <Icon size={15} />
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/issues/new" className="btn-primary hidden sm:inline-flex">
            <span className="text-lg leading-none">+</span> New Issue
          </Link>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-white/5"
            >
              <Avatar user={user} size={30} />
              <ChevronDown size={14} className="text-zinc-400" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-50 mt-2 w-56 animate-pop-in rounded-xl border border-edge bg-panel p-1.5 shadow-2xl shadow-black/50">
                  <div className="border-b border-edge px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-zinc-100">
                      {user.name}
                    </p>
                    <p className="truncate text-xs capitalize text-muted">
                      {user.role}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                  >
                    <LogOut size={15} />
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            className="rounded-md p-2 text-zinc-300 hover:bg-white/5 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-edge bg-panel px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => {
              const Icon = l.icon;
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-zinc-300 hover:bg-white/5"
                  }`}
                >
                  <Icon size={16} />
                  {l.label}
                </Link>
              );
            })}
            <Link
              href="/issues/new"
              onClick={() => setOpen(false)}
              className="btn-primary mt-2"
            >
              + New Issue
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
