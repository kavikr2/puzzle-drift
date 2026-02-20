import { NextResponse } from "next/server";
import { getRuntimeHealth } from "@/lib/in-memory-store";

export async function GET() {
  return NextResponse.json(getRuntimeHealth());
}
