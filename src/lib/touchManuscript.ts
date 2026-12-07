import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Chapters and characters live in their own tables, so writing to them never
// changes the parent manuscript row. The dashboard sorts by
// manuscripts.updated_at, so bump it whenever a manuscript's content changes.
//
// Best-effort: the content write has already succeeded by the time this runs,
// so a failure here is logged and swallowed. It must never turn a successful
// save into an error, or autosave would retry a write that already landed.
export async function touchManuscript(manuscriptId: unknown): Promise<void> {
  if (manuscriptId === null || manuscriptId === undefined) return;
  try {
    const { error } = await supabaseAdmin
      .from("manuscripts")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", manuscriptId);
    if (error) console.error("touchManuscript failed", error);
  } catch (error) {
    console.error("touchManuscript failed", error);
  }
}
