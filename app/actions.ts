"use server";

import { revalidatePath } from "next/cache";
import {
  createSupabaseServerClient,
  type Order,
  type Participant,
} from "@/lib/supabase";

export async function actionCreateOrder(input: {
  title: string;
  participants: Array<{ name: string; amount: number }>;
}): Promise<{ id: string } | { error: string }> {
  const supabase = createSupabaseServerClient();
  const title = input.title?.trim();
  if (!title) return { error: "Title is required" };
  if (!Array.isArray(input.participants) || input.participants.length === 0) {
    return { error: "At least one participant is required" };
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({ title })
    .select("id")
    .single();

  if (orderError || !order) {
    return { error: orderError?.message || "Failed to create order" };
  }

  const rows = input.participants.map((p) => ({
    order_id: order.id,
    name: p.name.trim(),
    amount: Number(p.amount),
  }));

  const { error: participantsError } = await supabase
    .from("participants")
    .insert(rows);
  if (participantsError) {
    return { error: participantsError.message };
  }

  revalidatePath(`/order/${order.id}`);
  return { id: order.id };
}

export async function actionTogglePaid(input: {
  participantId: string;
  paid: boolean;
}): Promise<{ ok: true } | { error: string }> {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("participants")
    .update({
      paid: input.paid,
      paid_at: input.paid ? new Date().toISOString() : null,
    })
    .eq("id", input.participantId);

  if (error) return { error: error.message };
  return { ok: true };
}
