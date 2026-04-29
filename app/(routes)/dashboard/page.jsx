"use client";
import React, { useEffect, useState } from "react";
// Reverting to original Clerk imports
import { UserButton, useUser } from "@clerk/nextjs";
// Reverting to original Drizzle imports and logic
import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { Budgets, Expenses, Incomes } from "@/utils/schema";
import { db } from "@/utils/dbConfig";

// Icons used for UI accents (assuming lucide-react is available)
import { Zap, TrendingUp, DollarSign, Loader2, User } from "lucide-react"; 

// --- Dashboard Components (Original Imports) ---
import CardInfo from "./_components/CardInfo";
import BarChartDashboard from "./_components/BarChartDashboard";
import BudgetItem from "./budgets/_components/BudgetItem";
import ExpenseListTable from "./expenses/_components/ExpenseListTable";
import ChatBot from "./_components/ChatBot";

function Dashboard() {
  const { user } = useUser();

  const [budgetList, setBudgetList] = useState([]);
  const [incomeList, setIncomeList] = useState([]);
  const [expensesList, setExpensesList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // Reverted to original data fetching function
      fetchAllData();
    }
  }, [user]);

  /**
   * Fetch all data in parallel for better performance
   */
  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        getBudgetList(),
        getIncomeList(),
        getAllExpenses()
      ]);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetches all budgets with aggregated total spend (Original Logic)
   */
  const getBudgetList = async () => {
    try {
      const result = await db
        .select({
          ...getTableColumns(Budgets),
          totalSpend: sql`COALESCE(sum(${Expenses.amount}), 0)`.mapWith(Number),
          totalItem: sql`count(${Expenses.id})`.mapWith(Number),
        })
        .from(Budgets)
        .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(eq(Budgets.createdBy, user?.primaryEmailAddress?.emailAddress))
        .groupBy(Budgets.id)
        .orderBy(desc(Budgets.id));

      setBudgetList(result);
    } catch (error) {
      console.error("Error fetching budget list:", error);
    }
  };

  /**
   * Fetches the user's income stream list (Original Logic)
   */
  const getIncomeList = async () => {
    try {
      const result = await db
        .select()
        .from(Incomes)
        .where(eq(Incomes.createdBy, user?.primaryEmailAddress?.emailAddress))
        .orderBy(desc(Incomes.id));

      setIncomeList(result);
    } catch (error) {
      console.error("Error fetching income list:", error);
    }
  };

  /**
   * Fetches all individual expenses belonging to the user (Original Logic)
   */
  const getAllExpenses = async () => {
    try {
      const result = await db
        .select({
          id: Expenses.id,
          name: Expenses.name,
          amount: Expenses.amount,
          createdAt: Expenses.createdAt,
        })
        .from(Budgets)
        .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(eq(Budgets.createdBy, user?.primaryEmailAddress?.emailAddress))
        .orderBy(desc(Expenses.id));
        
      setExpensesList(result);
    } catch (error) {
      console.error("Error fetching expenses:", error);
    }
  };

  if (!user) {
    return (
      <div className="p-10 flex items-center justify-center min-h-screen bg-gray-50">
        {/* Improved loading spinner */}
        <Loader2 className="w-8 h-8 animate-spin text-blue-500 mr-2" />
        <p className="text-gray-600">Loading user data...</p>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-8 bg-gray-50 min-h-screen">
      
      {/* --- HEADER (IMPROVED UI) --- */}
      <div className="mb-8 border-b border-gray-200 pb-4 flex justify-between items-center">
        <div>
          <h2 className="font-extrabold text-4xl text-gray-900 tracking-tight">
            Welcome Back, <span className="text-blue-600">{user?.firstName || 'User'}</span> 👋
          </h2>
          <p className="text-gray-500 mt-2 text-lg">
            A quick glance at your financial snapshot. Let's manage your wealth.
          </p>
        </div>
        <div className="hidden sm:block">
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>

      {/* --- CARD INFO (Total Stats) --- */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-xl shadow-md p-4 flex items-center justify-center">
              <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : (
        <CardInfo budgetList={budgetList} incomeList={incomeList} />
      )}
      
      {/* --- MAIN CONTENT GRID (2/3 + 1/3 layout) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 mt-8 gap-6">
        
        {/* === LEFT COLUMN (Charts and Tables) === */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* --- BAR CHART (IMPROVED UI CARD) --- */}
          {loading ? (
            <div className="h-80 bg-white rounded-2xl shadow-lg animate-pulse" />
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <h3 className="font-semibold text-xl text-gray-800 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-blue-500" /> Expense Allocation
              </h3>
              <BarChartDashboard budgetList={budgetList} />
            </div>
          )}
          
          {/* --- EXPENSE LIST TABLE (IMPROVED UI CARD) --- */}
          {loading ? (
            <div className="h-96 bg-white rounded-2xl shadow-lg animate-pulse" />
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                <h3 className="font-semibold text-xl text-gray-800 mb-4 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-red-500" /> Recent Transactions
              </h3>
              <ExpenseListTable
                expensesList={expensesList}
                refreshData={fetchAllData}
              />
            </div>
          )}
        </div>
        
        {/* === RIGHT COLUMN (Budgets and ChatBot) === */}
        <div className="grid gap-6 content-start">
            
          {/* --- CHATBOT INTEGRATION (FEATURE HIGHLIGHT UI) --- *}
          <div className="p-6 rounded-2xl shadow-xl bg-white border-2 border-blue-200/50 transition-all hover:shadow-2xl">
            <h2 className="font-extrabold text-xl mb-4 text-center text-blue-600 flex items-center justify-center">
              <Zap className="w-5 h-5 mr-2" />
              FinAI Assistant <span className="text-sm font-light ml-2 text-gray-500">(Beta)</span>
            </h2>
            <ChatBot 
              budgetData={budgetList} 
              incomeData={incomeList} 
              expenseData={expensesList} 
            />
          </div>

          {/* --- LATEST BUDGETS (IMPROVED UI CARD) --- */}
          <div className="space-y-4 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
            <h2 className="font-bold text-xl text-gray-800">Your Current Budgets</h2>
            {loading ? (
              [1, 2].map((item, index) => (
                <div
                  key={index}
                  className="h-36 w-full bg-gray-100 rounded-xl p-4 animate-pulse"
                />
              ))
            ) : budgetList?.length > 0 ? (
              budgetList.slice(0, 4).map((budget, index) => (
                <BudgetItem budget={budget} key={index} />
              ))
            ) : (
              <div className="text-center p-6 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                <p className="text-gray-500 text-sm">No active budgets. Set one up to start tracking!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
