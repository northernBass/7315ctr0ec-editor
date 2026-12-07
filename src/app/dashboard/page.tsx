"use client";
import dynamic from "next/dynamic";
// Browser-only: Dashboard uses DOMParser/Blob for word counts and exports, so it
// must not be server-rendered. `ssr: false` requires a Client Component as of
// Next.js 15.
const Dashboard = dynamic(() => import("@/components/Dashboard"), { ssr: false });
export default function DashboardPage() {
  return <Dashboard />;
}
