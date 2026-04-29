"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/utils/dbConfig";
import { Budgets, Expenses } from "@/utils/schema";
import { Loader } from "lucide-react";
import moment from "moment";
import React, { useState } from "react";
import { toast } from "sonner";

function AddExpense({ budgetId, user, refreshData }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  /**
   * Used to Add New Expense
   */
  const addNewExpense = async () => {
    if (!name || !amount) {
      toast.error("Please fill in all fields");
      return;
    }

    if (Number(amount) <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    setLoading(true);
    try {
      const result = await db
        .insert(Expenses)
        .values({
          name: name.trim(),
          amount: amount,
          budgetId: budgetId,
          createdAt: moment().format("DD/MM/YYYY"),
        })
        .returning({ insertedId: Budgets.id });

      if (result) {
        setAmount("");
        setName("");
        toast.success("New Expense Added!");
        refreshData();
      }
    } catch (error) {
      console.error("Error adding expense:", error);
      toast.error("Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border p-5 rounded-2xl">
      <h2 className="font-bold text-lg">Add Expense</h2>
      
      <div className="mt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Expense Name <span className="text-red-500">*</span>
          </label>
          <Input
            placeholder="e.g. Bedroom Decor"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Expense Amount (₹) <span className="text-red-500">*</span>
          </label>
          <Input
            type="number"
            placeholder="e.g. 1000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0"
            step="0.01"
          />
        </div>

        <Button
          disabled={!(name && amount) || loading}
          onClick={() => addNewExpense()}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader className="animate-spin mr-2" /> Adding...
            </>
          ) : (
            "Add New Expense"
          )}
        </Button>
      </div>
    </div>
  );
}

export default AddExpense;