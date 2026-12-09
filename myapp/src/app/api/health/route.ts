import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/mongodb";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    database: isDatabaseConfigured() ? "mongodb" : "fallback",
    authSecretConfigured: Boolean(process.env.NEXTAUTH_SECRET),
    timestamp: new Date().toISOString(),
  });
}
