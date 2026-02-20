import { z } from "zod";

export const metadataScalarSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
]);

export const deviceTypeSchema = z.enum([
  "desktop",
  "tablet",
  "mobile",
  "unknown",
]);

export const gameEventSchema = z.object({
  eventId: z.string().min(1),
  eventTs: z.string().datetime(),
  gameId: z.string().min(1),
  eventType: z.string().min(1),
  playerId: z.string().min(1),
  sessionId: z.string().min(1),
  runId: z.string().min(1),
  deviceType: deviceTypeSchema,
  valueNum: z.number().optional(),
  valueStr: z.string().optional(),
  metadata: z.record(z.string(), metadataScalarSchema).optional(),
});

export const eventsIngestSchema = z.object({
  events: z.array(gameEventSchema).min(1).max(500),
});

export type GameEvent = z.infer<typeof gameEventSchema>;

export type AnalyticsSummary = {
  gameId: string;
  totalEvents: number;
  totalSessions: number;
  totalPlayers: number;
  totalsByType: Record<string, number>;
  latestEventTs: string | null;
  totalRuns?: number;
  topFailureBucket?: string | null;
  kpis?: {
    eventsLast5m: number;
    activePlayers2m: number;
    avgValue30m: number;
    maxValue30m: number;
  };
  timeline?: Array<{
    timeBucket: string;
    eventCount: number;
  }>;
  leaderboard?: Array<{
    playerId: string;
    totalValue: number;
    eventCount: number;
  }>;
  source?: "snowflake" | "memory";
};
