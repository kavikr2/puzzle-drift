# Puzzle Drift

## Theme

Calm Daily Minimal

## Core Loop

Solve a short daily puzzle with optional hints and streak tracking.

## Snowflake Analytics Story

Puzzle outcomes and hint usage drive streak retention and solve-time cohorts.

## Primary Events

puzzle_start, hint_used, puzzle_submit, puzzle_solved, puzzle_failed, streak_update, session_end

## Quick Start

1. Install dependencies: npm install
2. Start dev server: npm run dev
3. Open http://localhost:3000
4. Hit game actions and inspect API summary at /api/analytics/summary?gameId=puzzle-drift

## Environment

Copy .env.example to .env.local and set:

- NEXT_PUBLIC_EVENTS_API_URL
- NEXT_PUBLIC_GAME_ID
- NEXT_PUBLIC_GAME_TITLE
- SNOWFLAKE_ACCOUNT
- SNOWFLAKE_USER
- SNOWFLAKE_PASSWORD
- SNOWFLAKE_ROLE (optional, defaults to account role)
- SNOWFLAKE_WAREHOUSE (optional, defaults to SNOW_GAMES_WH)
- SNOWFLAKE_DATABASE (optional, defaults to SNOW_GAMES_DB)
- SNOWFLAKE_SCHEMA (optional, defaults to TELEMETRY)

## Snowflake SQL

Run:

- snowflake/schema.sql
- snowflake/dashboard_queries.sql
