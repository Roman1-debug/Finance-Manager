"use client";
import React, { useState, useRef, useEffect } from "react";
import { Plus, MessageSquare, Trash2, Send, Menu, X, Bot, User, RotateCcw, Zap } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { db } from "@/utils/dbConfig";
import { Budgets, Expenses, Incomes } from "@/utils/schema";
import { desc, eq, getTableColumns, sql } from "drizzle-orm";

// UI Components
const Button = ({ children, onClick, className = "", variant = "default", size = "default", type = "button", disabled = false }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  let variantClasses = "";
  switch (variant) {
    case "outline":
      variantClasses = "border border-gray-700 bg-transparent hover:bg-gray-700 text-white";
      break;
    case "ghost":
      variantClasses = "hover:bg-gray-100 text-gray-700";
      break;
    case "icon":
      variantClasses = "h-10 w-10 text-gray-500 hover:text-gray-900";
      break;
    default:
      variantClasses = "bg-blue-600 text-white hover:bg-blue-700 shadow-md";
      break;
  }
  let sizeClasses = "";
  switch (size) {
    case "sm":
      sizeClasses = "h-8 px-3";
      break;
    case "icon":
      sizeClasses = "h-10 w-10 p-2";
      break;
    default:
      sizeClasses = "h-10 py-2 px-4";
      break;
  }
  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}
      type={type}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

const Input = ({ value, onChange, placeholder, disabled, className = "", onKeyDown }) => (
  <input
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    disabled={disabled}
    className={`flex h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    onKeyDown={onKeyDown}
  />
);

export default function ChatPage() {
  const initialAiMessage = "Hello! I'm FinAI, your financial assistant. I can see your financial data and provide personalized advice. How can I help you today?";

  // Clerk user
  const { user } = useUser();

  // Financial data state
  const [financialData, setFinancialData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  // Chat state
  const [conversations, setConversations] = useState([
    {
      id: 1,
      title: "New Chat",
      messages: [
        {
          sender: "ai",
          text: initialAiMessage,
        },
      ],
    },
  ]);
  const [activeConvId, setActiveConvId] = useState(1);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(typeof window !== 'undefined' ? window.innerWidth >= 768 : true);
  const messagesEndRef = useRef(null);
  const [conversationsLoaded, setConversationsLoaded] = useState(false);

  const activeConversation = conversations.find((c) => c.id === activeConvId);

  // Load conversations from localStorage on mount
  useEffect(() => {
    const savedConversations = localStorage.getItem('finai-conversations');
    const savedActiveId = localStorage.getItem('finai-active-id');
    
    if (savedConversations) {
      try {
        const parsed = JSON.parse(savedConversations);
        if (parsed && parsed.length > 0) {
          setConversations(parsed);
          if (savedActiveId) {
            setActiveConvId(parseInt(savedActiveId));
          }
        }
      } catch (error) {
        console.error('Error loading conversations:', error);
      }
    }
    setConversationsLoaded(true);
  }, []);

  // Save conversations to localStorage whenever they change
  useEffect(() => {
    if (conversationsLoaded && conversations.length > 0) {
      localStorage.setItem('finai-conversations', JSON.stringify(conversations));
      localStorage.setItem('finai-active-id', activeConvId.toString());
    }
  }, [conversations, activeConvId, conversationsLoaded]);

  // Fetch financial data when user is available
  useEffect(() => {
    if (user) {
      fetchFinancialData();
    }
  }, [user]);

  const fetchFinancialData = async () => {
    try {
      setLoadingData(true);
      
      const budgetList = await db
        .select({
          ...getTableColumns(Budgets),
          totalSpend: sql`sum(${Expenses.amount})`.mapWith(Number),
          totalItem: sql`count(${Expenses.id})`.mapWith(Number),
        })
        .from(Budgets)
        .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(eq(Budgets.createdBy, user?.primaryEmailAddress?.emailAddress))
        .groupBy(Budgets.id);

      const incomeList = await db
        .select()
        .from(Incomes)
        .where(eq(Incomes.createdBy, user?.primaryEmailAddress?.emailAddress));

      const expensesList = await db
        .select()
        .from(Expenses)
        .orderBy(desc(Expenses.id));

      const totalIncome = incomeList.reduce((sum, income) => sum + Number(income.amount), 0);
      const totalBudget = budgetList.reduce((sum, budget) => sum + Number(budget.amount), 0);
      const totalSpent = budgetList.reduce((sum, budget) => sum + (budget.totalSpend || 0), 0);

      setFinancialData({
        budgets: budgetList,
        incomes: incomeList,
        expenses: expensesList,
        totalIncome,
        totalBudget,
        totalSpent,
      });
      setLoadingData(false);
    } catch (error) {
      console.error("Error fetching financial data:", error);
      setLoadingData(false);
    }
  };

  // Utility Functions
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const clearActiveChat = () => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConvId
          ? {
              ...conv,
              messages: [{ sender: "ai", text: initialAiMessage }],
              title: "New Chat",
            }
          : conv
      )
    );
  };

  // Effects
  useEffect(() => {
    scrollToBottom();
  }, [activeConversation?.messages]);

  useEffect(() => {
    const handleResize = () => {
      setSidebarOpen(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // State Mutators
  const createNewChat = () => {
    const newId = Math.max(...conversations.map((c) => c.id)) + 1;
    const newConv = {
      id: newId,
      title: "New Chat",
      messages: [
        {
          sender: "ai",
          text: initialAiMessage,
        },
      ],
    };
    setConversations([newConv, ...conversations]);
    setActiveConvId(newId);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const deleteChat = (id) => {
    if (conversations.length === 1) return;
    const filtered = conversations.filter((c) => c.id !== id);
    setConversations(filtered);
    if (activeConvId === id) {
      setActiveConvId(filtered[0].id);
    }
  };

  const handleSelectChat = (id) => {
    setActiveConvId(id);
    if (window.innerWidth < 768) setSidebarOpen(false);
  }

  // Real AI Integration with Financial Data
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { sender: "user", text: input.trim() };
    const userPrompt = input.trim();

    // Update conversation with user message
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConvId
          ? {
              ...conv,
              title:
                conv.messages.length === 1
                  ? userPrompt.slice(0, 30) + (userPrompt.length > 30 ? "..." : "")
                  : conv.title,
              messages: [...conv.messages, userMessage],
            }
          : conv
      )
    );

    setLoading(true);
    setInput("");

    try {
      const currentConversation = conversations.find(c => c.id === activeConvId);
      const conversationHistory = [...currentConversation.messages, userMessage];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: conversationHistory,
          financialData: financialData
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConvId
            ? {
                ...conv,
                messages: [...conv.messages, { sender: "ai", text: data.text || data.response || "I'm sorry, I couldn't generate a response." }],
              }
            : conv
        )
      );

    } catch (error) {
      console.error('Chat error:', error);
      
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConvId
            ? {
                ...conv,
                messages: [
                  ...conv.messages,
                  { sender: "ai", text: "I apologize, but I'm having trouble connecting to the AI service. Please try again." },
                ],
              }
            : conv
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // Components
  const Sidebar = () => (
    <div
      className={`${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } fixed md:static inset-y-0 left-0 w-64 bg-gray-900 text-white shadow-xl md:shadow-none transition-transform duration-300 ease-in-out flex flex-col z-20`}
    >
      <div className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h2 className="text-xl font-bold text-blue-400">FinAI Chat</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(false)}
          className="md:hidden text-white hover:bg-gray-700"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {financialData && (
        <div className="p-4 border-b border-gray-800 bg-gray-800/50">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Your Finances</div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Income:</span>
              <span className="text-green-400 font-semibold">₹{financialData.totalIncome}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Budget:</span>
              <span className="text-blue-400 font-semibold">₹{financialData.totalBudget}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Spent:</span>
              <span className="text-red-400 font-semibold">₹{financialData.totalSpent}</span>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 border-b border-gray-800">
        <Button
          onClick={createNewChat}
          className="w-full bg-blue-600 hover:bg-blue-700 shadow-lg"
        >
          <Plus className="mr-2 h-4 w-4" />
          Start New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
        <div className="text-xs text-gray-400 uppercase tracking-wider px-2 pt-2 pb-1">History</div>
        {conversations.map((conv) => (
          <div
            key={conv.id}
            onClick={() => handleSelectChat(conv.id)}
            className={`group flex items-center justify-between p-3 mb-1 rounded-xl cursor-pointer transition-colors ${
              activeConvId === conv.id
                ? "bg-gray-700 text-blue-400 font-semibold"
                : "hover:bg-gray-800 text-gray-200"
            }`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <MessageSquare className="h-4 w-4 flex-shrink-0" />
              <span className="text-sm truncate">{conv.title}</span>
            </div>
            {conversations.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteChat(conv.id);
                }}
                title="Delete Chat"
                className="opacity-0 group-hover:opacity-100 p-1 ml-2 text-gray-400 hover:text-red-400 transition-colors rounded-full"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-800 text-xs text-gray-500 text-center">
        <p>Powered by AI</p>
        <p className="mt-1">Financial Assistant - v1.0</p>
      </div>
    </div>
  );

  const MessageBubble = ({ msg }) => {
    const isUser = msg.sender === "user";
    const Icon = isUser ? User : Bot;

    return (
      <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
        <div className={`flex items-start max-w-[80%] gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
          <div className={`p-2 rounded-full ${isUser ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}>
            <Icon className="h-4 w-4" />
          </div>
          
          <div
            className={`p-4 rounded-3xl shadow-lg transition-all ${
              isUser
                ? "bg-blue-600 text-white rounded-tr-none"
                : "bg-white border border-gray-200 rounded-tl-none"
            }`}
          >
            <p className="whitespace-pre-wrap leading-relaxed text-sm">{msg.text}</p>
          </div>
        </div>
      </div>
    );
  };

  const MobileOverlay = () => (
    <div 
      className={`fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden transition-opacity duration-300 ${sidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
      onClick={() => setSidebarOpen(false)}
    ></div>
  );

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading your financial data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      
      <MobileOverlay />
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        
        <div className="bg-white border-b shadow-sm p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-900"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
            <h1 className="text-xl font-bold text-gray-800 hidden sm:block">FinAI Assistant</h1>
            <h2 className="text-md font-semibold text-gray-600 truncate max-w-[200px] sm:max-w-none">{activeConversation?.title}</h2>
          </div>
          
          <Button
            variant="ghost" 
            size="sm"
            onClick={clearActiveChat}
            disabled={activeConversation?.messages.length === 1 && activeConversation?.messages[0].text === initialAiMessage}
            className="text-gray-700 hover:bg-red-100 hover:text-red-700"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Clear Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-50">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {activeConversation?.messages.length === 1 && (
                <div className="text-center p-8 bg-white border border-dashed border-gray-200 rounded-xl max-w-lg mx-auto mt-10 shadow-sm">
                    <Zap className="h-6 w-6 text-blue-500 mx-auto mb-3"/>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">How Can I Assist You?</h3>
                    <p className="text-sm text-gray-500 mb-4">I have access to your financial data and can provide personalized advice. Try asking:</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <span 
                          className="text-xs bg-gray-100 text-gray-700 py-1 px-3 rounded-full cursor-pointer hover:bg-gray-200 transition-colors"
                          onClick={() => setInput("How am I doing financially?")}
                        >
                          How am I doing financially?
                        </span>
                        <span 
                          className="text-xs bg-gray-100 text-gray-700 py-1 px-3 rounded-full cursor-pointer hover:bg-gray-200 transition-colors"
                          onClick={() => setInput("Where am I overspending?")}
                        >
                          Where am I overspending?
                        </span>
                        <span 
                          className="text-xs bg-gray-100 text-gray-700 py-1 px-3 rounded-full cursor-pointer hover:bg-gray-200 transition-colors"
                          onClick={() => setInput("What's my savings rate?")}
                        >
                          What's my savings rate?
                        </span>
                    </div>
                </div>
            )}

            {activeConversation?.messages.map((msg, index) => (
              <MessageBubble key={index} msg={msg} />
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 bg-white border border-gray-200 p-4 rounded-3xl rounded-tl-none shadow-sm">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0s' }} />
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <span className="text-sm text-gray-500 ml-1">FinAI is thinking...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="bg-white border-t shadow-inner p-4 sticky bottom-0">
          <form onSubmit={sendMessage} className="max-w-4xl mx-auto">
            <div className="flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
                placeholder="Ask about your finances, budget, or get personalized advice..."
                disabled={loading}
                className="flex-1 resize-none h-12"
              />
              <Button type="submit" disabled={loading || !input.trim()} className="h-12 w-12 flex-shrink-0">
                <Send className="h-5 w-5" />
              </Button>
            </div>
            <p className="text-xs text-gray-400 text-center mt-2">
                Tip: Press Enter to send. I can see your income, budgets, and expenses.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}