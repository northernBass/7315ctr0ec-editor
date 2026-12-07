import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { requireAuth, pick, dbError } from "@/lib/auth";

const MANUSCRIPT_FIELDS = ["title", "author", "series", "series_number", "cover_url", "status", "deleted_at"];

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAuth(req); if (denied) return denied;
  const { id } = await params;
  const { data, error } = await supabaseAdmin
    .from("manuscripts")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return dbError(error);
  return NextResponse.json({ data });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAuth(req); if (denied) return denied;
  const { id } = await params;
  const fields = { ...pick(await req.json(), MANUSCRIPT_FIELDS), updated_at: new Date().toISOString() };
  const { data, error } = await supabaseAdmin
    .from("manuscripts")
    .update(fields)
    .eq("id", id)
    .select()
    .single();
  if (error) return dbError(error);
  return NextResponse.json({ data });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAuth(req); if (denied) return denied;
  const { id } = await params;
  const { error } = await supabaseAdmin
    .from("manuscripts")
    .delete()
    .eq("id", id);
  if (error) return dbError(error);
  return NextResponse.json({ ok: true });
}
