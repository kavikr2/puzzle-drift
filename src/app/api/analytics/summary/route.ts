import { NextResponse } from "next/server";
import { getAnalyticsSummary } from "@/lib/in-memory-store";
import { getGameAnalyticsSummaryFromSnowflake } from "@/lib/snowflake-telemetry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gameId =
    searchParams.get("gameId") ?? process.env.NEXT_PUBLIC_GAME_ID ?? "unknown";

  const snowflakeSummary = await getGameAnalyticsSummaryFromSnowflake(gameId);

  if (snowflakeSummary) {
    return NextResponse.json(snowflakeSummary);
  }

  return NextResponse.json({
    ...getAnalyticsSummary(gameId),
    source: "memory",
  });
}
