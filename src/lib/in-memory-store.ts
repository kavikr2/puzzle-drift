import type { AnalyticsSummary, GameEvent } from "@/lib/game-events";

const MAX_EVENTS = 30_000;
const eventStore: GameEvent[] = [];

export function ingestEvents(events: GameEvent[]) {
  eventStore.push(...events);

  if (eventStore.length > MAX_EVENTS) {
    eventStore.splice(0, eventStore.length - MAX_EVENTS);
  }

  return {
    accepted: events.length,
    totalStored: eventStore.length,
  };
}

export function getAnalyticsSummary(gameId: string): AnalyticsSummary {
  const filteredEvents = eventStore.filter((event) => event.gameId === gameId);
  const totalsByType: Record<string, number> = {};
  const sessions = new Set<string>();
  const players = new Set<string>();
  let latestEventTs: string | null = null;

  for (const event of filteredEvents) {
    totalsByType[event.eventType] = (totalsByType[event.eventType] ?? 0) + 1;
    sessions.add(event.sessionId);
    players.add(event.playerId);

    if (!latestEventTs || event.eventTs > latestEventTs) {
      latestEventTs = event.eventTs;
    }
  }

  return {
    gameId,
    totalEvents: filteredEvents.length,
    totalSessions: sessions.size,
    totalPlayers: players.size,
    totalsByType,
    latestEventTs,
  };
}

export function getRuntimeHealth() {
  return {
    ok: true,
    storedEvents: eventStore.length,
  };
}
