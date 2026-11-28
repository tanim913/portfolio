# Fairsix: online Ludo with dice nobody can rig

**Problem:** in online Ludo, players can't know whether the server or another player is cheating the dice. Fairsix makes every roll provably fair with no trusted server.

| | |
|---|---|
| Type | Solo project, Nov 2026; web game plus an Android app |
| Stack | Vanilla JavaScript (ES modules, no build step), Firebase Realtime Database with anonymous sign-in, Web Audio API, Android WebView wrapper |
| Play | tanim913.github.io/fairsix · code: github.com/tanim913/fairsix |

## How it works
- **Provably fair dice (commit–reveal with hash chains):**
  1. On joining, each device makes a secret seed and a SHA-256 hash chain, and publishes only the end of the chain as its seal.
  2. For each roll, the other players reveal their next link, then the roller reveals theirs.
  3. Every revealed value is checked against its seal, so nobody can change a value or see one early.
  4. The die face comes from hashing all the revealed values together, with rejection sampling (bytes ≥ 252 thrown away) so **each face has probability exactly 1/6**.

  A "Proof" sheet in the game rechecks every roll in the browser.
- **The same board on every device:** each room is an append-only action log, and every device replays it through the same rules engine.
- **Database rules enforce the protocol on the server:**
  - rooms readable only by their code;
  - seats locked once the game starts;
  - write-once log entries stamped with server time;
  - reveals only by the seat's owner.
- **Game features:**
  - Classic and Arrow modes;
  - stacked dice (6 + 6 + 3), where the player picks a die and a piece;
  - equal re-rolls set by the host;
  - a computer opponent using the same sealed dice;
  - auto-play for idle players, and a 4-second fallback when a phone goes quiet;
  - synthesised sound, vibration and dice skins.
- **Deployment safety:** a version stamp on every file the page loads, so browsers never mix old and new modules. Rules and fairness tests run with Node's test runner.

**Skills shown:** applied cryptography (commit–reveal, hash chains, unbiased sampling) · real-time multiplayer sync · server-side security rules · deterministic game engines · vanilla JS architecture · Android packaging
