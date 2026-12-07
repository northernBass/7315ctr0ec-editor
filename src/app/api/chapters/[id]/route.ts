import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { requireAuth, pick, dbError } from "@/lib/auth";
import { touchManuscript } from "@/lib/touchManuscript";

const CHAPTER_UPDATE_FIELDS = ["title", "content", "position", "deleted_at"];

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAuth(req); if (denied) return denied;
  const { id } = await params;
  const fields = pick(await req.json(), CHAPTER_UPDATE_FIELDS);
  const { data, error } = await supabaseAdmin
    .from("chapters")
    .update(fields)
    .eq("id", id)
    .select()
    .single();
  if (error) return dbError(error);
  await touchManuscript(data?.manuscript_id);
  return NextResponse.json({ data });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAuth(req); if (denied) return denied;
  const { id } = await params;
  const { data, error } = await supabaseAdmin
    .from("chapters")
    .delete()
    .eq("id", id)
    .select("manuscript_id");
  if (error) return dbError(error);
  await touchManuscript(data?.[0]?.manuscript_id);
  return NextResponse.json({ ok: true });
}
