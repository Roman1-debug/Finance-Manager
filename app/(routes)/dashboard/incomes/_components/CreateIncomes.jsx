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

// Main incomes list with create + delete
export default function IncomesList() {
  const { user } = useUser();
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchIncomes = async () => {
    try {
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
  }, [user]);

  const handleDelete = async (incomeId) => {
    try {
      await db.delete(Incomes).where(eq(Incomes.id, incomeId));
      toast("Income deleted");
      fetchIncomes();
    } catch (err) {
      console.error("Delete error:", err);
      toast("Failed to delete income");
    }
  };

  // Create incomes dialog
  const [emojiIcon, setEmojiIcon] = useState("😀");
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");

  const onCreateIncomes = async () => {
    try {
      const result = await db
        .insert(Incomes)
        .values({
          name,
          amount,
          createdBy: user?.primaryEmailAddress?.emailAddress,
          icon: emojiIcon,
        })
        .returning({ insertedId: Incomes.id });

      if (result) {
        toast("New Income Source Created!");
        setName("");
        setAmount("");
        setEmojiIcon("😀");
        fetchIncomes();
      }
    } catch (err) {
      console.error("Create income error:", err);
      toast("Failed to create income");
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">My Income Streams</h2>

      {/* Create income card */}
      <Dialog>
        <DialogTrigger asChild>
          <div className="bg-slate-100 p-10 rounded-2xl items-center flex flex-col border-2 border-dashed cursor-pointer hover:shadow-md">
            <h2 className="text-3xl">+</h2>
            <h2>Create New Income Source</h2>
          </div>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Income Source</DialogTitle>
            <DialogDescription>
              <div className="mt-5">
                <Button
                  variant="outline"
                  className="text-lg"
                  onClick={() => setOpenEmojiPicker(!openEmojiPicker)}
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
                <div className="mt-2">
                  <h2 className="text-black font-medium my-1">Source Name</h2>
                  <Input
                    placeholder="e.g. Youtube"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="mt-2">
                  <h2 className="text-black font-medium my-1">Monthly Amount</h2>
                  <Input
                    type="number"
                    placeholder="e.g. 5000₹"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-start">
            <DialogClose asChild>
              <Button
                disabled={!(name && amount)}
                onClick={() => onCreateIncomes()}
                className="mt-5 w-full rounded-full"
              >
                Create Income Source
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Incomes grid */}
      {loading ? (
        <p className="mt-6">Loading incomes…</p>
      ) : incomes.length === 0 ? (
        <p className="mt-6 text-muted-foreground">No incomes yet. Add one above.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {incomes.map((inc) => (
            <div key={inc.id} className="p-6 border rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-xl">
                  {inc.icon ?? "😀"}
                </div>
                <div>
                  <div className="font-semibold">{inc.name}</div>
                  <div className="text-xs text-muted-foreground">₹{inc.amount}</div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-red-600 hover:bg-red-50"
                onClick={() => handleDelete(inc.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
