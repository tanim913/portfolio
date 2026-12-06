# Kilnmate: online chess on a ceramic 3D board

**Problem:** most chess sites are flat boards with a rating system behind them. Kilnmate is a full online chess platform where the board is a WebGL scene (blue-hour rain on obsidian, or kiln-fired celadon over charred cedar), and where no player can cheat the server: moves, clocks and ratings are settled in the database, never by the browser.

| | |
|---|---|
| Type | Solo project, Dec 2026; live web platform. Source is private. |
| Stack | Vite, TypeScript, Preact with signals, Three.js with hand-written GLSL, Rive, Lottie, Stockfish 19 (WASM in a Web Worker), chess.js, Supabase (Postgres, Google sign-in, RLS, Realtime, edge function, pg_cron), Cloudflare Pages |
| Play | https://kilnmate.pages.dev |

## The board
- **A WebGL scene that stays mounted across every screen.** Each screen tells the stage how much room its panels take, and the camera re-centres the board.
- **Hand-written GLSL shaders:**
  - board tiles;
  - ceramic pieces with a crackle glaze;
  - caustics on the table;
  - floating motes in the air.
- **Five atmospheres** that change with the time of day, and quality tiers that adapt to the GPU.
- **Camera presets** with a view lock that keeps the player's own side, plus a flat top-down view.
- **Motion:** Rive for an interactive mode widget, Lottie for effects. In game review, 3D coins float above the moved piece to show each move's class.
- **A small headless CMS of its own:** JSON schemas for themes, shader presets, scenarios, lessons and piece lore, edited in a Studio that only admins can open.

## Chess features
- **Online play:** matchmaking from bullet to daily, rated or casual, challenge links, rematches, draw and takeback offers, chat and spectating. Several premoves can be queued while the opponent thinks.
- **Ratings:** Glicko-2 for each category, with history graphs and leaderboards. A test checks that the TypeScript and SQL implementations agree.
- **Bots:** nine Stockfish personalities, rated from 400 to 3000, with hints and takebacks.
- **Game review:** accuracy, move classes, an evaluation graph, key moments, best-move arrows and "retry the mistake".
- **Analysis board, puzzles and lessons:**
  - three engine lines;
  - PGN and FEN import and export;
  - rated puzzles from the Lichess database, Puzzle Rush and a daily puzzle;
  - guided lessons from the rules to endgames.
- **Tournaments:**
  - hourly arenas and a nightly Swiss;
  - player-hosted Arena, Swiss and Round robin events, with host controls, instant pairing, forfeits for no-shows and tiebreaks.

## Security
- **The server decides, not the browser.**
  - Clients never write games or ratings directly.
  - Every action is a `security definer` database function that checks turn order and keeps the clocks on server time.
  - Moves go out over private Realtime topics.
  - An edge function replays finished games with chess.js to settle checkmate, draws by rule and illegal moves.
- **Locked-down data:**
  - Row-level security on every table.
  - Trimmed grants and size caps.
  - A database rate limiter that counts writes per account (or per address for visitors) and answers HTTP 429.
  - Read-only functions pass through the rate limiter without counting.
- **The site itself:**
  - Google-only sign-in, so no passwords are stored.
  - A strict Content-Security-Policy, HSTS, no framing, and a tight Permissions-Policy. The game-verification function accepts requests only from the site's own origin.
- **Process:**
  - SQL security tests per role, run against a real Postgres (PGlite) in CI;
  - dependency audit on every push;
  - weekly CodeQL;
  - Dependabot;
  - a security policy for private reports.

## Hard problems solved
- **A cheat-proof online game on a static host:**
  - turn order, clocks and results all live in Postgres functions;
  - a server-side replay settles each game;
  - the browser only displays the result.
- **One 3D scene behind a whole app:** a single persistent Three.js stage that re-frames itself for every screen and phone layout, instead of a new scene per page.
- **Ratings two ways:** Glicko-2 in TypeScript for the UI and in SQL for the server, kept in step by a parity test.

**Skills shown:** Three.js and GLSL shaders · Rive and Lottie · real-time multiplayer · server-authoritative game logic in Postgres · Supabase RLS and rate limiting · web security headers and CSP · Stockfish/WASM in workers · Preact and TypeScript
