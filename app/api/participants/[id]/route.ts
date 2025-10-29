import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { paid } = await request.json();
    const { id } = await context.params;
    const supabase = createSupabaseServerClient();
    const { error } = await supabase
      .from("participants")
      .update({ paid: !!paid, paid_at: paid ? new Date().toISOString() : null })
      .eq("id", id);
    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Unexpected error" },
      { status: 500 }
    );
  }
}
