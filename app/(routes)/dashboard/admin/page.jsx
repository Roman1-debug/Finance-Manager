"use client";
import { useEffect, useState } from "react";
import { db } from "@/utils/dbConfig";
import { Budgets, Incomes, Expenses } from "@/utils/schema";

export default function AdminPage() {
  const [budgets, setBudgets] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const budgetData = await db.select().from(Budgets);
    const incomeData = await db.select().from(Incomes);
    const expenseData = await db.select().from(Expenses);
    
    setBudgets(budgetData);
    setIncomes(incomeData);
    setExpenses(expenseData);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Database View</h1>

      {/* Budgets Table */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Budgets ({budgets.length})</h2>
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Icon</th>
                <th className="px-4 py-2">Created By</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map((b) => (
                <tr key={b.id} className="border-b">
                  <td className="px-4 py-2">{b.id}</td>
                  <td className="px-4 py-2">{b.name}</td>
                  <td className="px-4 py-2">₹{b.amount}</td>
                  <td className="px-4 py-2">{b.icon}</td>
                  <td className="px-4 py-2 text-sm">{b.createdBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incomes Table */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Incomes ({incomes.length})</h2>
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Icon</th>
                <th className="px-4 py-2">Created By</th>
              </tr>
            </thead>
            <tbody>
              {incomes.map((i) => (
                <tr key={i.id} className="border-b">
                  <td className="px-4 py-2">{i.id}</td>
                  <td className="px-4 py-2">{i.name}</td>
                  <td className="px-4 py-2">₹{i.amount}</td>
                  <td className="px-4 py-2">{i.icon}</td>
                  <td className="px-4 py-2 text-sm">{i.createdBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Expenses ({expenses.length})</h2>
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Budget ID</th>
                <th className="px-4 py-2">Created At</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id} className="border-b">
                  <td className="px-4 py-2">{e.id}</td>
                  <td className="px-4 py-2">{e.name}</td>
                  <td className="px-4 py-2">₹{e.amount}</td>
                  <td className="px-4 py-2">{e.budgetId}</td>
                  <td className="px-4 py-2 text-sm">{e.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}