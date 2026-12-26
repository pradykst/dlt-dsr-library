import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true, service: "knowledge-library", timestamp: new Date().toISOString() });
}

