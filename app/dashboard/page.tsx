"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [orders, setOrders] = useState<
    Array<{ id: string; title: string; created_at: string }>
  >([]);
  const [summaries, setSummaries] = useState<
    Record<string, { total: number; paid: number }>
  >({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/orders`);
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load");
        setOrders(json.orders || []);
        setSummaries(json.summaries || {});
      } catch (e: any) {
        setError(e?.message || "Failed to load");
      }
    })();
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Your Orders
      </h1>
      <div className="mt-6 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {(!orders || orders.length === 0) && !error && (
          <div className="space-y-0.5 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800"
              />
            ))}
          </div>
        )}
        {(orders || []).map((o) => {
          const s = summaries[o.id] || { total: 0, paid: 0 };
          return (
            <Link
              key={o.id}
              href={`/order/${o.id}`}
              className="block px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{o.title}</div>
                  <div className="text-sm text-zinc-500">
                    {new Date(o.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="text-sm text-zinc-700 dark:text-zinc-300">
                  {s.paid}/{s.total} paid
                </div>
              </div>
            </Link>
          );
        })}
        {error && <div className="px-4 py-8 text-red-600">{error}</div>}
        {orders && orders.length === 0 && !error && (
          <div className="px-4 py-8 text-zinc-600 dark:text-zinc-400">
            No orders yet.
          </div>
        )}
      </div>
    </div>
  );
}
