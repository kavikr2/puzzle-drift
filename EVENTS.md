# Puzzle Drift Event Contract

## Theme
Calm Daily Minimal

## Envelope Fields
- eventId: string
- eventTs: ISO timestamp
- gameId: string
- eventType: string
- playerId: string
- sessionId: string
- runId: string
- deviceType: desktop | tablet | mobile | unknown
- valueNum: number (optional)
- valueStr: string (optional)
- metadata: key-value object (optional)

## Primary Events
puzzle_start, hint_used, puzzle_submit, puzzle_solved, puzzle_failed, streak_update, session_end

## KPI Mapping
streak retention, hint dependency, solve-time cohorts

## Validation
The API route /api/events validates payload shape using Zod before storing and optional forwarding.
