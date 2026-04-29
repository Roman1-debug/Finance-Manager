import { NextResponse } from "next/server";

// Comprehensive list of OpenRouter free models to cycle through
const FREE_MODELS = [
  "meta-llama/llama-3.2-3b-instruct:free",
  "google/gemma-3-4b-it:free",
  "qwen/qwen3-4b:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "google/gemma-3-12b-it:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-2.5-7b-instruct:free",
  "google/gemma-2-9b-it:free",
  "mistralai/mistral-7b-instruct:free",
  "microsoft/phi-3-mini-128k-instruct:free",
  "openchat/openchat-7b:free",
  "liquid/lfm-2.5-1.2b-instruct:free",
  "nvidia/nemotron-nano-9b-v2:free",
  "stepfun/step-3.5-flash:free",
  "arcee-ai/trinity-mini:free",
  "nousresearch/hermes-3-llama-3.1-405b:free"
];

async function tryModel(model, systemPrompt, chatMessages) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Finance Manager",
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: "system", content: systemPrompt },
        ...chatMessages
      ],
      max_tokens: 400,
      temperature: 0.7,
    }),
  });

  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

export async function POST(req) {
  try {
    const { messages, financialData } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    // Context preparation
    let financialContext = "";
    if (financialData && financialData.totalIncome !== undefined) {
      const remaining = financialData.totalIncome - financialData.totalSpent;
      financialContext = `
USER DATA: Income ₹${financialData.totalIncome}, Budget ₹${financialData.totalBudget}, Spent ₹${financialData.totalSpent}, Remaining ₹${remaining}.
Budgets: ${financialData.budgets?.map(b => `${b.name}(₹${b.amount})`).join(', ') || 'None'}
`;
    }

    const systemPrompt = `You are FinAI. provide SHORT financial advice (3-5 bullet points). Keep it under 150 words.
${financialContext}`;

    const chatMessages = messages.slice(-6).map((msg) => ({
      role: msg.sender === "user" ? "user" : "assistant",
      content: msg.text,
    }));

    // Robust Fallback Loop
    let lastError = "No models available";

    // Shuffle the models list slightly so we don't always hit the same 429'd model first
    const shuffledModels = [...FREE_MODELS].sort(() => Math.random() - 0.5);

    for (const model of shuffledModels) {
      console.log(`Trying OpenRouter model: ${model}`);
      try {
        const result = await tryModel(model, systemPrompt, chatMessages);

        if (result.ok && result.data.choices?.[0]?.message?.content) {
          let text = result.data.choices[0].message.content.trim();
          // Minimal cleanup
          text = text.replace(/\$\$/g, '').replace(/[^\x00-\x7F]/g, '');
          return NextResponse.json({ text });
        }

        if (result.status === 429) {
          console.warn(`Model ${model} is rate limited (429).`);
          lastError = "API rate limit reached for this specific model.";
        } else {
          lastError = result.data.error?.message || "Unknown API error";
          console.error(`Model ${model} failed: ${lastError}`);
        }
      } catch (err) {
        console.error(`Error with ${model}:`, err);
        lastError = err.message;
      }
    }

    return NextResponse.json(
      { error: `OpenRouter is currently busy: ${lastError}` },
      { status: 429 }
    );

  } catch (error) {
    console.error("API Route Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}