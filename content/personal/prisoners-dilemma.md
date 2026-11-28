# Prisoner's Dilemma: a game-theory web app in 25 characters

**Idea:** a playable book about trust and betrayal. Play the repeated prisoner's dilemma against 25 classic strategies, or against a friend online, and learn which character you play like.

| | |
|---|---|
| Type | Solo project, Apr – Oct 2026 |
| Stack | Vanilla JavaScript, HTML/CSS (static site), Supabase (Postgres functions, row-level security), Node tests |
| Play | tanim913.github.io/prisoners_dilemma · code: github.com/tanim913/prisoners_dilemma |

## What it does
- **25 strategies as characters:** Tit for Tat, Grim Trigger, Pavlov, Gradual and the rest. Each has a motto, a rule, a short verse in its own voice, its origin, and a woodcut-style picture drawn live.
- **Solo play:**
  - no sign-in needed;
  - at the end, how every character would have scored against the same opponent;
  - **the gauntlet:** five random opponents, ranked against what all 25 characters would score;
  - **"shaky hands" mode:** 1 move in 20 flips, and you're told about your own slips only.
- **Online play:**
  - invite by code or link, or join a public queue, and chat in the margin while you play;
  - **a hidden match length:** players see only a range, so there is no last round to defect on;
  - a server-counted cooperation reputation shown before each match.
- **Your profile:** your record, cooperation rate, and how likely each character was to make your moves.
- **Ten short chapters on the ideas:** Hobbes, the stag hunt, Kant, Axelrod's tournaments, noise and forgiveness, superrationality.

## Notable engineering
- **Fair play on the server:** both moves of a round are stored in Postgres, and a player can read the other's move only once both are in. Scores, the round counter and the secret length live in database functions, out of the client's reach.
- **Tests:** strategy behaviour, the profile fingerprint, an RLS test that rolls back, and a style check on the writing.

**Skills shown:** game theory · Postgres functions and RLS · real-time multiplayer without a custom server · writing and information design
