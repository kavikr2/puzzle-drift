import { NextResponse } from "next/server";
import { eventsIngestSchema } from "@/lib/game-events";
import { ingestEvents } from "@/lib/in-memory-store";
import { insertRawTelemetryEvents } from "@/lib/snowflake-telemetry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const parseResult = eventsIngestSchema.safeParse(body);

  if (!parseResult.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Payload validation failed.",
        details: parseResult.error.flatten(),
      },
      { status: 400 },
    );
  }

  const { events } = parseResult.data;
  const ingestResult = ingestEvents(events);
  const snowflakeResult = await insertRawTelemetryEvents(events);

  return NextResponse.json(
    {
      ok: true,
      accepted: ingestResult.accepted,
      totalStored: ingestResult.totalStored,
      ingest: ingestResult,
      snowflake: snowflakeResult,
    },
    { status: snowflakeResult.error ? 207 : 202 },
  );
}
