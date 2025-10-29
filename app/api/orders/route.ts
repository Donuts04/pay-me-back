import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const participants = Array.isArray(body.participants)
      ? body.participants
      : [];
    if (!title)
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    if (participants.length === 0) {
      return NextResponse.json(
        { error: "At least one participant is required" },
        { status: 400 }
      );
    }

    const supabase = createSupabaseServerClient();
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({ title })
      .select("id")
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: orderError?.message || "Failed to create order" },
        { status: 500 }
      );
    }

    const rows = participants.map((p: any) => ({
      order_id: order.id,
      name: String(p.name || "").trim(),
      amount: Number(p.amount),
    }));
    const { error: participantsError } = await supabase
      .from("participants")
      .insert(rows);
    if (participantsError) {
      return NextResponse.json(
        { error: participantsError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: order.id });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Unexpected error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, title, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  const ids = (orders || []).map((o) => o.id);
  let summaries: Record<string, { total: number; paid: number }> = {};
  if (ids.length) {
    const { data: participants } = await supabase
      .from("participants")
      .select("order_id, paid")
      .in("order_id", ids);
    for (const p of participants || []) {
      const s = summaries[p.order_id] || { total: 0, paid: 0 };
      s.total += 1;
      if (p.paid) s.paid += 1;
      summaries[p.order_id] = s;
    }
  }
  return NextResponse.json({ orders: orders || [], summaries });
}
