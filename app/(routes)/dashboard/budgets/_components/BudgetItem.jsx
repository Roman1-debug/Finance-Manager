import React from 'react'
import Link from "next/link";
import { Button } from "@/components/ui/button"

function BudgetItem({ budget, onDelete }) {
  return (
    <Link href={`/dashboard/expenses/${budget.id}`}>
      <div className="p-4 bg-white shadow rounded-lg hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{budget.icon || "💰"}</span>
              <h2 className="text-lg font-bold">{budget.name}</h2>
            </div>
            <p className="text-sm text-gray-600">Total Spend: ₹{budget.totalSpend || 0}</p>
            <p className="text-sm text-gray-600">{budget.totalItem || 0} Items</p>
          </div>
          
          <div className="text-right">
            <p className="text-xs text-gray-500">Budget</p>
            <p className="text-lg font-bold text-blue-600">₹{budget.amount}</p>
          </div>
        </div>

        {onDelete && (
          <Button 
            variant="destructive" 
            size="sm"
            className="mt-3 w-full"
            onClick={(e) => {
              e.preventDefault(); // Prevent Link navigation
              e.stopPropagation();
              onDelete();
            }}
          >
            Delete
          </Button>
        )}
      </div>
    </Link>
  )
}

export default BudgetItem