# Octanoia: a transparent cognitive-function personality test

**Problem:** popular personality tests give a type with no explanation. Octanoia shows exactly which answers produced each score, and presents type as a ranked fit on a spectrum, not a box.

| | |
|---|---|
| Type | Solo project, Nov 2026 |
| Stack | React + TypeScript (Vite), Zustand, three.js (3D constellation, with a 2D fallback), Supabase (Postgres, Google sign-in, RLS, rate limit) |
| Code | github.com/tanim913/octanoia |

## What it does
- Questions are short everyday scenes. A quick mode has 64 items, and a deep mode has 160.
- **A pure scoring engine:** correction for "agree with everything" bias, scores for the eight cognitive functions, a clarity measure, an answer ledger behind every score, and a ranked type fit.
- Results, a library of type and function profiles, and a 3D constellation view of your results.
- Works with no account: results stay in the browser. Google sign-in, if configured, saves them to an account. Account deletion is supported.

## Notable engineering
- **Research first:** digests of four source books, an item-writing style guide and the scoring model are kept as documents. The source books themselves are deliberately kept out of git.
- **Tests:** the engine, a lint check on the item bank, and **simulations for all 16 types** to confirm the scoring can reach each one.
- **Security:** row-level security, a rate limit, account deletion and an RLS test, documented in a backend security note.

**Skills shown:** psychometric scoring design · React/TypeScript · three.js · simulation testing · Supabase security
