# Enough (formerly Bluecoins): money tracking with one balance a day

**Problem:** expense apps ask you to log every purchase, and most people give up within a week. Enough asks for one number a day, what you have left, and works everything else out from it.

| | |
|---|---|
| Type | Solo open-source app. Started in 2021 as a first Flutter project and rebuilt into a full product in 2026 |
| Stack | Flutter/Dart, Drift (SQLite), fl_chart, Excel export, **Supabase (Postgres + row-level security) with Google sign-in** for optional sync |
| Size | ~9,300 lines of Dart, 16 test files; the calculation rules have unit tests |
| Code | github.com/tanim913/bluecoins |

## What it does
- **Spending derived from balances:**
  - daily spend = the change in balance, with income left out;
  - skipped days are spread over the gap;
  - **budget cycles follow your payday**, not the calendar month;
  - "safe to spend today", a pace bar, and a projected balance at the end of the cycle.
- **Optional detail:** expense categories, income, bills (reminders that don't count until paid), and a "what-if" sandbox that never saves anything.
- **Insights:** spend per day, cumulative spend against budget, balance over time, savings by cycle, any date range.
- **Data in and out:** export to Excel (history, cycle table, charts) or a JSON backup; import balances pasted as plain text ("26 april, 123720").
- **Optional cloud account:** Google sign-in backs up and syncs several phones through Supabase, with row-level security. Without signing in, everything stays offline.
- **Release hygiene:** signed, obfuscated release builds, a security-audit script, and a smoke test that installs the APK and fails on a crash at startup (code shrinking can break plugins in ways unit tests don't catch).

**Skills shown:** domain modelling with tests · local-first data (Drift) with optional cloud sync · Supabase auth and RLS · data visualisation · Excel export · Android release engineering
