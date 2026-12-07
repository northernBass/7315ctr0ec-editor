import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { requireAuth, pick, dbError } from "@/lib/auth";
import { touchManuscript } from "@/lib/touchManuscript";

const CHAPTER_CREATE_FIELDS = ["title", "content", "position", "deleted_at", "manuscript_id"];

// The `select` value is passed straight to PostgREST, whose syntax can embed
// related tables (e.g. "*,manuscripts(*)"). Never forward raw user input —
// add any new projection here explicitly.
const ALLOWED_SELECTS = new Set(["*", "content"]);

export async function GET(req: NextRequest) {
  const denied = await requireAuth(req); if (denied) return denied;
  const { searchParams } = new URL(req.url);
  const manuscriptId = searchParams.get("manuscript_id");
  const activeOnly = searchParams.get("active") === "true";
  const requestedSelect = searchParams.get("select") || "*";
  const selectFields = ALLOWED_SELECTS.has(requestedSelect) ? requestedSelect : "*";

  let query = supabaseAdmin
    .from("chapters")
    .select(selectFields)
    .eq("manuscript_id", manuscriptId)
    .order("position");

  if (activeOnly) query = query.is("deleted_at", null);

  const { data, error } = await query;
  if (error) return dbError(error);
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const denied = await requireAuth(req); if (denied) return denied;
  const fields = pick(await req.json(), CHAPTER_CREATE_FIELDS);
  const { data, error } = await supabaseAdmin
    .from("chapters")
    .insert(fields)
    .select()
    .single();
  if (error) return dbError(error);
  await touchManuscript(data?.manuscript_id);
  return NextResponse.json({ data });
}
