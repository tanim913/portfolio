# Shadowlatch: temporary rooms for moving text and code between devices

**Problem:** sending a snippet from a work PC to a phone usually means emailing or messaging yourself. Shadowlatch opens a throwaway room that deletes itself.

| | |
|---|---|
| Type | Solo project, Nov 2026 |
| Stack | Static site (vanilla JS, GitHub Pages), Firebase Firestore + anonymous auth, security rules, strict CSP |
| Live | tanim913.github.io/shadowlatch |

## What it does
Open a room, share the 12-character code or link, and paste text or code (code blocks get a copy button). The room disappears **one hour after the last message**, or immediately with **Burn**.

## Security model (the interesting part)
- **The code is the only way in:**
  - 60 random bits from `crypto.getRandomValues`;
  - no list rule, so rooms can't be enumerated;
  - the code lives in the URL fragment, so it's never sent to a server.
- **Expiry is enforced by the database rules, not the browser.** Each message extends the room in the same atomic batch, and reads and writes are refused after expiry.
- **Messages are safe to show:** immutable, size-capped, plain text or code only, always rendered as text, never HTML.
- **Locked-down page:** a strict Content Security Policy (scripts only from the site itself, connections only to Firebase), no referrer, and the Firebase SDK bundled with the site.
- **Honest limits:** the README states the known limits (clock tolerance, cleanup on the free plan) and how to harden further.

**Skills shown:** threat modelling · Firestore security rules · CSP · zero-backend app design
