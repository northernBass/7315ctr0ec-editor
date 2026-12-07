"use client";
import { use } from "react";
import dynamic from "next/dynamic";
const App = dynamic(() => import("@/components/App"), { ssr: false });
export default function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  // `params` is a Promise as of Next.js 15; this is a Client Component, so it
  // is unwrapped with use() rather than await.
  const { id } = use(params);
  return <App manuscriptId={Number(id)} />;
}
