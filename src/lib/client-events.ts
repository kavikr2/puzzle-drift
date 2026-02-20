import type { GameEvent } from "@/lib/game-events";

const PLAYER_KEY = "snow-game-player-id";
const SESSION_KEY = "snow-game-session-id";
const QUEUE_KEY = "snow-game-event-queue";
const MAX_QUEUE_SIZE = 2000;

let flushInFlight = false;
let listenerAttached = false;

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function getStoredOrCreate(key: string, prefix: string): string {
  if (typeof window === "undefined") {
    return `${prefix}-server`;
  }

  const existingValue = window.localStorage.getItem(key);
  if (existingValue) {
    return existingValue;
  }

  const value = createId(prefix);
  window.localStorage.setItem(key, value);
  return value;
}

function detectDeviceType(): GameEvent["deviceType"] {
  if (typeof window === "undefined") {
    return "unknown";
  }

  if (window.innerWidth < 768) {
    return "mobile";
  }

  if (window.innerWidth < 1180) {
    return "tablet";
  }

  return "desktop";
}

function readQueue(): GameEvent[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(QUEUE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed as GameEvent[];
  } catch {
    return [];
  }
}

function writeQueue(events: GameEvent[]): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    QUEUE_KEY,
    JSON.stringify(events.slice(-MAX_QUEUE_SIZE)),
  );
}

async function postEvents(events: GameEvent[]): Promise<boolean> {
  if (events.length === 0) {
    return true;
  }

  const apiUrl = process.env.NEXT_PUBLIC_EVENTS_API_URL ?? "/api";

  try {
    const response = await fetch(`${apiUrl}/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ events }),
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
}

function enqueueEvents(events: GameEvent[]): void {
  const queued = readQueue();
  writeQueue([...queued, ...events]);
}

function ensureOnlineListener(): void {
  if (typeof window === "undefined" || listenerAttached) {
    return;
  }

  listenerAttached = true;

  window.addEventListener("online", () => {
    void flushQueuedEvents();
  });

  window.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      void flushQueuedEvents();
    }
  });
}

export function createEventPayload(input: {
  gameId: string;
  eventType: string;
  runId: string;
  valueNum?: number;
  valueStr?: string;
  metadata?: GameEvent["metadata"];
}): GameEvent {
  return {
    eventId: createId("evt"),
    eventTs: new Date().toISOString(),
    gameId: input.gameId,
    eventType: input.eventType,
    playerId: getStoredOrCreate(PLAYER_KEY, "player"),
    sessionId: getStoredOrCreate(SESSION_KEY, "session"),
    runId: input.runId,
    deviceType: detectDeviceType(),
    valueNum: input.valueNum,
    valueStr: input.valueStr,
    metadata: input.metadata,
  };
}

export function getQueuedEventCount(): number {
  return readQueue().length;
}

export async function flushQueuedEvents(): Promise<boolean> {
  if (flushInFlight) {
    return false;
  }

  const queued = readQueue();
  if (queued.length === 0) {
    return true;
  }

  flushInFlight = true;

  try {
    const batchSize = 150;
    let index = 0;

    while (index < queued.length) {
      const batch = queued.slice(index, index + batchSize);
      const ok = await postEvents(batch);

      if (!ok) {
        writeQueue(queued.slice(index));
        return false;
      }

      index += batchSize;
    }

    writeQueue([]);
    return true;
  } finally {
    flushInFlight = false;
  }
}

export async function sendGameEvents(events: GameEvent[]): Promise<boolean> {
  ensureOnlineListener();

  const ok = await postEvents(events);

  if (!ok) {
    enqueueEvents(events);
    return false;
  }

  void flushQueuedEvents();
  return true;
}

export async function sendSingleEvent(input: {
  gameId: string;
  eventType: string;
  runId: string;
  valueNum?: number;
  valueStr?: string;
  metadata?: GameEvent["metadata"];
}): Promise<boolean> {
  const eventPayload = createEventPayload(input);
  return sendGameEvents([eventPayload]);
}
