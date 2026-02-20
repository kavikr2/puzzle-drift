"use client";

import { ArrowLeft, BarChart3, RefreshCw, Snowflake } from "lucide-react";
import Link from "next/link";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getQueuedEventCount } from "@/lib/client-events";
import type { AnalyticsSummary } from "@/lib/game-events";

const GAME_ID = process.env.NEXT_PUBLIC_GAME_ID ?? "puzzle-drift";
const GAME_TITLE = process.env.NEXT_PUBLIC_GAME_TITLE ?? "Puzzle Drift";
const API_URL = process.env.NEXT_PUBLIC_EVENTS_API_URL ?? "/api";
export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [queued, setQueued] = useState(0);

  const themeStyle: CSSProperties = {
    "--bg": "#f3f7ff",
    "--fg": "#182133",
    "--panel": "#ffffff",
    "--muted": "#5e6f8f",
    "--accent": "#7c9bff",
    "--accent-2": "#7ddbd0",
  } as CSSProperties;

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const url = `${API_URL}/analytics/summary?gameId=${encodeURIComponent(GAME_ID)}`;
      const response = await fetch(url, {
        cache: "no-store",
      });

      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as AnalyticsSummary;
      setSummary(data);
    } finally {
      setQueued(getQueuedEventCount());
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();

    const interval = window.setInterval(() => {
      setQueued(getQueuedEventCount());
    }, 1500);

    return () => {
      window.clearInterval(interval);
    };
  }, [refresh]);

  const eventRows = useMemo(
    () =>
      Object.entries(summary?.totalsByType ?? {}).sort((a, b) => b[1] - a[1]),
    [summary],
  );

  return (
    <main style={themeStyle}>
      <div className="game-shell space-y-5">
        <header className="game-card p-5 md:p-6">
          <p className="muted text-xs font-black uppercase tracking-[0.24em]">
            Snowflake Analytics
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="flex items-center gap-2 text-3xl font-black uppercase tracking-[0.08em] md:text-4xl">
              <Snowflake className="size-8" /> {GAME_TITLE}
            </h1>
            <div className="flex flex-wrap gap-2">
              <button onClick={refresh} className="game-button" type="button">
                <RefreshCw className="mr-1 inline size-4" /> Refresh
              </button>
              <Link href="/" className="game-button">
                <ArrowLeft className="mr-1 inline size-4" /> Back To Game
              </Link>
            </div>
          </div>
          <p className="muted mt-2 text-sm font-semibold">
            Next.js-native analytics view with Snowflake-ready event telemetry.
          </p>
        </header>

        <section className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="game-card p-5 md:p-6">
            <h2 className="flex items-center gap-2 text-xl font-black uppercase tracking-[0.08em]">
              <BarChart3 className="size-5" /> Summary
            </h2>

            <div className="stat-grid mt-4">
              <div className="stat-tile">
                <p className="muted text-xs font-black uppercase">
                  Total Events
                </p>
                <p className="text-3xl font-black">
                  {loading
                    ? "..."
                    : (summary?.totalEvents ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="stat-tile">
                <p className="muted text-xs font-black uppercase">Sessions</p>
                <p className="text-3xl font-black">
                  {loading ? "..." : (summary?.totalSessions ?? 0)}
                </p>
              </div>
              <div className="stat-tile">
                <p className="muted text-xs font-black uppercase">Players</p>
                <p className="text-3xl font-black">
                  {loading ? "..." : (summary?.totalPlayers ?? 0)}
                </p>
              </div>
              <div className="stat-tile">
                <p className="muted text-xs font-black uppercase">Queued</p>
                <p className="text-3xl font-black">{queued}</p>
              </div>
            </div>

            <div
              className="mt-4 rounded-xl border-2 p-3"
              style={{ borderColor: "var(--accent)" }}
            >
              <p className="text-xs font-black uppercase tracking-[0.16em]">
                Latest Event
              </p>
              <p className="muted mt-1 text-sm">
                {summary?.latestEventTs ?? "none"}
              </p>
            </div>
          </div>

          <aside className="game-card p-5 md:p-6">
            <h2 className="text-xl font-black uppercase tracking-[0.08em]">
              Event Mix
            </h2>
            <div className="mt-4 space-y-2">
              {eventRows.length > 0 ? (
                eventRows.map(([eventType, count]) => (
                  <div
                    key={eventType}
                    className="stat-tile flex items-center justify-between text-sm font-semibold"
                  >
                    <span className="font-black uppercase tracking-[0.08em]">
                      {eventType}
                    </span>
                    <span className="font-black">{count}</span>
                  </div>
                ))
              ) : (
                <div className="stat-tile text-sm font-semibold">
                  No events yet.
                </div>
              )}
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
