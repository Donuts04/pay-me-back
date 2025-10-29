"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type ParticipantRow = { id: string; name: string; amount: string };

export default function Home() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [participants, setParticipants] = useState<ParticipantRow[]>([
    { id: crypto.randomUUID(), name: "", amount: "" },
  ]);
  const [submitting, setSubmitting] = useState(false);

  function addRow() {
    setParticipants((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: "", amount: "" },
    ]);
  }

  function removeRow(id: string) {
    setParticipants((prev) =>
      prev.length > 1 ? prev.filter((p) => p.id !== id) : prev
    );
  }

  function updateRow(id: string, field: "name" | "amount", value: string) {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  }

  async function onCreate() {
    try {
      setSubmitting(true);
      const body = {
        title: title.trim(),
        participants: participants
          .map((p) => ({ name: p.name.trim(), amount: Number(p.amount) }))
          .filter((p) => p.name && !Number.isNaN(p.amount) && p.amount > 0),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to create order");
      }
      toast.success("Order created");
      router.push(`/order/${json.id}`);
    } catch (err: any) {
      toast.error(err?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          PayMeBack — Create Order
        </h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          Track shared food orders among coworkers.
        </p>

        <div className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Order title
            </label>
            <Input
              placeholder="Lunch – Shawarma Palace"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Participants
              </label>
              <Button type="button" variant="secondary" onClick={addRow}>
                Add participant
              </Button>
            </div>
            <div className="space-y-3">
              {participants.map((row) => (
                <div key={row.id} className="grid grid-cols-12 gap-2">
                  <div className="col-span-7">
                    <Input
                      placeholder="Name"
                      value={row.name}
                      onChange={(e) =>
                        updateRow(row.id, "name", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-span-4">
                    <Input
                      placeholder="Amount"
                      inputMode="decimal"
                      value={row.amount}
                      onChange={(e) =>
                        updateRow(row.id, "amount", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => removeRow(row.id)}
                    >
                      ✕
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <Button type="button" onClick={onCreate} disabled={submitting}>
              {submitting ? "Creating..." : "Create order"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
