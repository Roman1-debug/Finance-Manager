import { db } from "@/utils/dbConfig";
import { Expenses } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { Trash } from "lucide-react";
import React from "react";
import { toast } from "sonner";
import formatNumber from "@/utils";

function ExpenseListTable({ expensesList, refreshData }) {
  const deleteExpense = async (expense) => {
    const confirmed = window.confirm("Are you sure you want to delete this expense?");
    if (!confirmed) return;

    try {
      const result = await db
        .delete(Expenses)
        .where(eq(Expenses.id, expense.id))
        .returning();

      if (result) {
        toast.success("Expense Deleted!");
        refreshData();
      }
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast.error("Failed to delete expense");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="mt-3">
      <h2 className="font-bold text-lg mb-3">Latest Expenses</h2>
      
      {expensesList.length === 0 ? (
        <div className="text-center p-12 bg-slate-50 rounded-lg border-2 border-dashed">
          <p className="text-gray-500">No expenses yet. Add expenses to your budgets to see them here.</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-4 bg-slate-200 p-3 font-bold">
            <h2>Name</h2>
            <h2>Amount</h2>
            <h2>Date</h2>
            <h2>Action</h2>
          </div>
          
          {/* Table Body */}
          {expensesList.map((expense, index) => (
            <div 
              key={expense.id} 
              className={`grid grid-cols-4 p-3 items-center ${
                index % 2 === 0 ? 'bg-white' : 'bg-slate-50'
              } hover:bg-slate-100 transition-colors`}
            >
              <h2 className="font-medium">{expense.name}</h2>
              <h2 className="text-green-600 font-semibold">
                ₹{formatNumber(expense.amount || 0)}
              </h2>
              <h2 className="text-gray-600 text-sm">{formatDate(expense.createdAt)}</h2>
              <button
                onClick={() => deleteExpense(expense)}
                className="flex items-center gap-2 text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition-colors w-fit"
                title="Delete expense"
              >
                <Trash className="w-4 h-4" />
                <span className="text-sm">Delete</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ExpenseListTable;