"use client";

import { useMemo, useState } from "react";
import { Participant } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

type Props = {
  order: { id: string; title: string };
  initialParticipants: Participant[];
};

export default function OrderClient({ order, initialParticipants }: Props) {
  const [participants, setParticipants] =
    useState<Participant[]>(initialParticipants);
  const totals = useMemo(() => {
    const sum = participants.reduce(
      (acc, p) => acc + (Number(p.amount) || 0),
      0
    );
    const paid = participants
      .filter((p) => p.paid)
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    return { sum, paid, remaining: sum - paid };
  }, [participants]);

  // Realtime removed for server-only Supabase usage.

  async function togglePaid(id: string, next: boolean) {
    try {
      setParticipants((prev) =>
        prev.map((p) => (p.id === id ? { ...p, paid: next } : p))
      );
      const res = await fetch(`/api/participants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paid: next }),
      });
      if (!res.ok) {
        throw new Error((await res.json()).error || "Failed");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update");
      setParticipants((prev) =>
        prev.map((p) => (p.id === id ? { ...p, paid: !next } : p))
      );
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        {order.title}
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
            {participants.map((p) => (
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
