"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { type Order, type Participant } from "@/lib/supabase";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

export default function OrderPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [data, setData] = useState<{
    order: Order;
    participants: Participant[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await fetch(`/api/orders/${id}`);
        if (!res.ok) throw new Error("Order not found");
        const json = (await res.json()) as {
          order: Order;
          participants: Participant[];
        };
        setData(json);
      } catch (e: any) {
        setError(e?.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-xl font-semibold text-red-600">{error}</h1>
      </div>
    );
  }

  const totals = useMemo(() => {
    const sum = (data?.participants || []).reduce(
      (acc, p) => acc + (Number(p.amount) || 0),
      0
    );
    const paid = (data?.participants || [])
      .filter((p) => p.paid)
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    return { sum, paid, remaining: sum - paid };
  }, [data]);

  async function togglePaid(participantId: string, next: boolean) {
    try {
      setData((prev) =>
        prev
          ? {
              ...prev,
              participants: prev.participants.map((p) =>
                p.id === participantId ? { ...p, paid: next } : p
              ),
            }
          : prev
      );
      const res = await fetch(`/api/participants/${participantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paid: next }),
      });
      if (!res.ok) {
        throw new Error((await res.json()).error || "Failed");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update");
      setData((prev) =>
        prev
          ? {
              ...prev,
              participants: prev.participants.map((p) =>
                p.id === participantId ? { ...p, paid: !next } : p
              ),
            }
          : prev
      );
    }
  }

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="h-7 w-64 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-1 h-4 w-80 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-6 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
          <div className="h-10 w-full bg-zinc-50 dark:bg-zinc-900/50" />
          <div className="space-y-0.5 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-8 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800"
              />
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-center gap-6 text-sm">
          <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        {data.order.title}
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Share this link with your coworkers.
      </p>

      <div className="mt-6 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900/50">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Paid</th>
            </tr>
          </thead>
          <tbody>
            {data.participants.map((p) => (
              <tr
                key={p.id}
                className="border-t border-zinc-200 dark:border-zinc-800"
              >
                <td className="px-4 py-3">{p.name}</td>
                <td className="px-4 py-3">${Number(p.amount).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={p.paid}
                      onCheckedChange={(v) => togglePaid(p.id, Boolean(v))}
                    />
                    {p.paid && (
                      <span className="text-xs text-green-600">Paid</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-6 text-sm">
        <div>
          <span className="text-zinc-500">Total</span>:{" "}
          <span className="font-medium">${totals.sum.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-zinc-500">Paid</span>:{" "}
          <span className="font-medium">${totals.paid.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-zinc-500">Remaining</span>:{" "}
          <span className="font-medium">${totals.remaining.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
