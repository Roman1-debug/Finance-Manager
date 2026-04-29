<div align="center">

# 💸 FinanSmart — AI Finance Manager

**A full-stack AI-powered personal finance tracker built with Next.js, Clerk, Neon DB, and Google Gemini.**

[![Next.js](https://img.shields.io/badge/-Next.js_14-black?style=for-the-badge&logoColor=white&logo=nextdotjs&color=000000)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/-Tailwind_CSS-black?style=for-the-badge&logoColor=white&logo=tailwindcss&color=06B6D4)](https://tailwindcss.com/)
[![Clerk](https://img.shields.io/badge/-Clerk_Auth-black?style=for-the-badge&logoColor=white&logo=clerk&color=6C47FF)](https://clerk.com/)
[![Neon](https://img.shields.io/badge/-Neon_PostgreSQL-black?style=for-the-badge&logoColor=white&logo=postgresql&color=00E599)](https://neon.tech/)
[![Gemini](https://img.shields.io/badge/-Google_Gemini-black?style=for-the-badge&logoColor=white&logo=google&color=4285F4)](https://aistudio.google.com/)

</div>

---

## ✨ Features

- 📊 **Dashboard** — Visual overview of your income, expenses, and budgets
- 💰 **Budget Management** — Create and track budgets with emoji icons
- 📥 **Expense Tracking** — Log and categorize all your spending
- 🤖 **AI Financial Advisor** — Chat with an AI (powered by Google Gemini) for personalized money advice
- 🔐 **Authentication** — Secure sign-in/sign-up via Clerk
- 🗄️ **Cloud Database** — PostgreSQL on Neon (serverless, always available)
- 📱 **Responsive Design** — Works on desktop and mobile

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| Auth | Clerk |
| Database | Neon PostgreSQL (via Drizzle ORM) |
| AI | Google Gemini API + OpenRouter |
| Charts | Recharts |
| Animations | Framer Motion |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js 18+](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [npm](https://www.npmjs.com/)

---

### 1. Clone the Repository

```bash
git clone https://github.com/Roman1-debug/Finance-Manager.git
cd Finance-Manager
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Set Up Environment Variables

Copy the example env file and fill in your own keys:

```bash
cp .env.example .env.local
```

Then open `.env.local` and fill in each value:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
DATABASE_URL=postgresql://...
GEMINI_API_KEY=...
OPENROUTER_API_KEY=...
```

#### Where to get each key:

| Variable | Where to get it |
|---|---|
| `CLERK_SECRET_KEY` + `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | [Clerk Dashboard](https://dashboard.clerk.com) → Create app → API Keys |
| `DATABASE_URL` | [Neon Console](https://console.neon.tech) → Create project → Connection string |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) → Create API key |
| `OPENROUTER_API_KEY` | [OpenRouter](https://openrouter.ai/keys) → Create key *(optional)* |

---

### 4. Push the Database Schema

This creates all the required tables in your Neon database:

```bash
npm run db:push
```

---

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
├── app/
│   ├── (auth)/          # Sign-in / Sign-up pages (Clerk)
│   ├── (routes)/        # Protected app routes (dashboard, budgets, expenses)
│   ├── _components/     # Shared components (Header, Hero)
│   └── api/             # API routes (AI chat)
├── components/          # shadcn/ui components
├── lib/                 # Utility helpers
├── utils/
│   └── schema.jsx       # Drizzle ORM database schema
├── drizzle/             # Auto-generated DB migration files
├── .env.example         # Environment variable template
└── drizzle.config.js    # Drizzle ORM config
```

---

## 🔑 Clerk Auth Setup (Important)

After creating your Clerk app, go to **Clerk Dashboard → Redirects** and set:

| Setting | Value |
|---|---|
| Sign-in URL | `/sign-in` |
| Sign-up URL | `/sign-up` |
| After sign-in | `/dashboard` |
| After sign-up | `/dashboard` |

---

## 📦 Available Scripts

```bash
npm run dev        # Start development server at localhost:3000
npm run build      # Build for production
npm run start      # Start production server
npm run db:push    # Push schema changes to Neon database
npm run db:studio  # Open Drizzle Studio (visual DB browser)
```

---

## 🤝 Contributing

Pull requests are welcome! Feel free to open an issue or submit a PR.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
