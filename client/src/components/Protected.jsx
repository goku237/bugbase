"use client";

import useAuthProtection from "@/context/useAuthProtection";
import PageLoader from "./PageLoader";

export default function Protected({ children, adminOnly = false }) {
  const { user, loading } = useAuthProtection();

  if (loading) return <PageLoader />;
  if (!user) return null;

  if (adminOnly && user.role !== "admin") {
    return (
      <div className="p-10 text-center text-muted">
        You don&apos;t have permission to view this page.
      </div>
    );
  }

  return children;
}
