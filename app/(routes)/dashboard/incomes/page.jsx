"use client";
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import EmojiPicker from "emoji-picker-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/utils/dbConfig";
import { Incomes } from "@/utils/schema";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { eq } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import formatNumber from "@/utils";

export default function IncomesPage() {
  const router = useRouter();
  const { user } = useUser();
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create dialog state
  const [emojiIcon, setEmojiIcon] = useState("😀");
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");

  const fetchIncomes = async () => {
    setLoading(true);
    try {
      // fetch incomes for current user
      const rows = await db.select().from(Incomes).where(eq(Incomes.createdBy, user?.primaryEmailAddress?.emailAddress));
      setIncomes(rows);
    } catch (err) {
      console.error("fetchIncomes error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchIncomes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const onCreateIncomes = async () => {
    try {
      await db.insert(Incomes).values({
        name: name.trim(),
        amount: amount,
        createdBy: user?.primaryEmailAddress?.emailAddress,
        icon: emojiIcon,
      });
      toast("New Income Source Created!");
      setName("");
      setAmount("");
      setEmojiIcon("😀");
      await fetchIncomes();
      // revalidate server components (so CardInfo picks it up)
      router.refresh();
    } catch (err) {
      console.error("Create income error:", err);
      toast("Failed to create income");
    }
  };

  const handleDelete = async (incomeId) => {
    // small confirm
    const ok = window.confirm("Delete this income source? This cannot be undone.");
    if (!ok) return;

    try {
      await db.delete(Incomes).where(eq(Incomes.id, incomeId));
      toast("Income deleted");
      await fetchIncomes();
      // revalidate server components (so CardInfo picks it up)
      router.refresh();
    } catch (err) {
      console.error("Delete error:", err);
      toast("Failed to delete income");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">My Income Streams</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Create card (dialog trigger) */}
        <Dialog>
          <DialogTrigger asChild>
            <div
              className="h-36 rounded-2xl border-2 border-dashed flex items-center justify-center flex-col cursor-pointer bg-slate-50"
              role="button"
            >
              <h3 className="text-3xl">+</h3>
              <div>Create New Income Source</div>
            </div>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Income Source</DialogTitle>
              <DialogDescription>
                <div className="mt-5 space-y-4">
                  <Button
                    variant="outline"
                    className="text-lg"
                    onClick={() => setOpenEmojiPicker((s) => !s)}
                  >
                    {emojiIcon}
                  </Button>

                  {openEmojiPicker && (
                    <div className="absolute z-20">
                      <EmojiPicker
                        open={openEmojiPicker}
                        onEmojiClick={(e) => {
                          setEmojiIcon(e.emoji);
                          setOpenEmojiPicker(false);
                        }}
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium">Source Name</label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Youtube" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium">Monthly Amount</label>
                    <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 5000" type="number" />
                  </div>
                </div>
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="sm:justify-start">
              <DialogClose asChild>
                <Button disabled={!(name && amount)} onClick={onCreateIncomes} className="w-full">
                  Create Income Source
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* incomes grid */}
      <div className="mt-8">
        {loading ? (
          <div>Loading incomes...</div>
        ) : incomes.length === 0 ? (
          <div className="text-muted-foreground">No incomes yet. Add one above.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {incomes.map((inc) => (
              <div key={inc.id} className="relative p-6 border rounded-2xl bg-white">
                {/* DELETE button top-right */}
                <button
                  onClick={() => handleDelete(inc.id)}
                  className="absolute top-3 right-3 bg-white border text-red-600 hover:bg-red-50 rounded-full p-1"
                  title="Delete income"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-xl">
                    {inc.icon ?? "😀"}
                  </div>

                  <div className="flex-1">
                    <div className="font-semibold text-lg">{inc.name}</div>
                    <div className="text-xs text-muted-foreground"></div>
                  </div>

                  <div className="font-bold text-lg text-violet-600">₹{formatNumber(extractDisplayAmount(inc))}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* small helper to get a safe numeric display amount from the row */
function extractDisplayAmount(row) {
  if (!row) return 0;
  const v = row.totalAmount ?? row.amount ?? 0;
  const cleaned = String(v).replace(/[^0-9.\-]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}
