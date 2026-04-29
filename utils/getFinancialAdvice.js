// utils/getFinancialAdvice.js
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Gemini AI client
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);

const getFinancialAdvice = async (totalBudget, totalIncome, totalSpend) => {
  // Convert all values to numbers to prevent string concatenation
  const budget = Number(totalBudget) || 0;
  const income = Number(totalIncome) || 0;
  const spend = Number(totalSpend) || 0;
  
  console.log("Original values:", { totalBudget, totalIncome, totalSpend });
  console.log("Converted values:", { budget, income, spend });
  
  try {
    const userPrompt = `
      Based on the following financial data:
      - Total Budget: ₹${budget.toFixed(2)} INR 
      - Expenses: ₹${spend.toFixed(2)} INR 
      - Incomes: ₹${income.toFixed(2)} INR
      Provide detailed financial advice in 2 sentences to help the user manage their finances more effectively.
    `;

    // Get the generative model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Generate content using Gemini API
    const result = await model.generateContent(userPrompt);
    const response = await result.response;
    const advice = response.text();

    console.log("Financial advice:", advice);
    return advice;
  } catch (error) {
    console.error("Error fetching financial advice:", error);
    return "Sorry, I couldn't fetch the financial advice at this moment. Please try again later.";
  }
};

export default getFinancialAdvice;