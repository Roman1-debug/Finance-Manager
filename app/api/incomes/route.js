// app/api/incomes/route.js
import { NextResponse } from "next/server";
import { db } from "@/utils/dbConfig";
import { Incomes } from "@/utils/schema";

export async function GET() {
  try {
    const rows = await db.select().from(Incomes);
    return NextResponse.json({ incomes: rows });
  } catch (err) {
    console.error("GET /api/incomes error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
