---
title: "Dice you can verify: commit-reveal with hash chains"
date: 2026-11-30
summary: How my online Ludo game rolls dice that no server rolls and no single player chooses, using hash chains, a two-sided reveal and database rules. Any browser can check every roll.
tags: JavaScript, cryptography, SHA-256, Firebase, game design
origin: personal
project: fairsix
---

Online Ludo has one argument that never ends: "the dice are rigged." In most apps the server rolls, and you have to trust the server. When I built [fairsix](https://github.com/tanim913/fairsix), a small online Ludo game, I wanted dice that no single player can choose, that the server never rolls at all, and that anyone can check afterwards from the game log.

The tools are old: SHA-256 and an idea called commit-reveal. Most of the work went into fitting them to a game where rolls happen hundreds of times, players drop out, and everything runs in a browser.

## How commit-reveal works

To flip a fair coin over the phone with someone you don't trust, you each pick a secret number and first send only its hash. That hash is your commitment. It locks your choice without showing it. Once both hashes are in, you both reveal your numbers, each of you checks that the other's number hashes to what they committed, and the result is computed from both numbers together. Nobody can change their number after seeing the other's, because the hash would no longer match.

That covers one coin flip. A board game needs a roll every few seconds, and a fresh commit round before each roll would double the network traffic and the waiting.

## One commitment for the whole game: a hash chain

Instead, each player commits once to thousands of future values. When a player joins a room, their device:

1. picks a secret 32-byte seed,
2. hashes it over and over, 8,192 times,
3. publishes only the final hash, called the anchor.

Write the values as `x[N] = seed` and `x[i-1] = SHA-256(x[i])`. The chain is used backwards: the first value revealed is `x[1]`, then `x[2]`, and so on toward the seed. It runs backwards because hashing only goes one way:

- Anyone holding `x[k]` can hash it `k` times and check that they land on the published anchor, so every revealed value can be checked against a commitment made before the game started.
- Nobody can compute `x[k+1]` from `x[k]`, because that would mean reversing SHA-256. Revealing one value gives away nothing about the next.

This is the code that builds the chain, from [`js/fair.js`](https://github.com/tanim913/fairsix/blob/main/js/fair.js):

```js
export async function buildChain(seedHex, n = CHAIN_LENGTH) {
  const chain = new Array(n + 1);
  let cur = fromHex(seedHex);
  chain[n] = seedHex;
  for (let i = n - 1; i >= 0; i--) {
    cur = await sha256(cur);
    chain[i] = toHex(cur);
  }
  return chain;
}
```

The anchor `x[0]` goes into the player's seat record when they join. The database refuses to change a seat once the game has started, so the commitment can't move.

## Who reveals what, and when

If the roller alone decided the die, they still couldn't cheat, since their values are committed. They could predict their own rolls, though, and that is an unfair advantage too. So every roll mixes values from every player.

For roll number `k`:

- every other player's device reveals its `x[2k-1]` as soon as roll `k` is the next roll;
- the roller then rolls by revealing its own `x[2k]`.

Each player uses odd positions to help others and even positions for their own rolls. If helpers and rollers shared positions, a player's helper reveal for one roll would expose the value behind their own next roll.

The die face is a hash over everything revealed for that roll:

```js
export async function dieFace(code, k, reveals) {
  const seats = Object.keys(reveals).map(Number).sort((a, b) => a - b);
  let msg = `fairsix|v1|${code}|${k}|` + seats.map((s) => `${s}:${reveals[s]}`).join(",");
  for (;;) {
    const h = await sha256(enc.encode(msg));
    for (const b of h) if (b < 252) return (b % 6) + 1;
    msg = toHex(h); // all 32 bytes >= 252: rehash
  }
}
```

The room code and roll number are part of the hashed message, so the same values can never produce the same roll in another room or on another turn.

The loop also avoids modulo bias. A byte has 256 values and 256 isn't divisible by 6, so plain `byte % 6` would make faces 1 to 4 slightly more likely than 5 and 6. Taking the first byte below 252 (42 × 6) gives every face exactly a one-in-six chance. If all 32 bytes are 252 or higher, which almost never happens, it hashes again.

## Checking thousands of rolls cheaply

Every device recomputes and checks every roll from the shared log. Checking `x[k]` naively means hashing it `k` times, and that grows as the game goes on. The verifier remembers each value it has already checked, and for a new one it hashes down only until it reaches the nearest known value. In normal play that is one hash per roll.

If any revealed value fails its check, every device marks the roll invalid. No client accepts a die face that doesn't trace back to the anchors.

## Database rules instead of a game server

I run no game server. The game state lives in Firebase's Realtime Database, and its security rules do the job a server would:

- a room is readable only by its six-digit code;
- seats lock once the game starts, so nobody can swap their anchor;
- each reveal can be written once, and only by the owner of that seat;
- log entries are write-once and stamped with the server's time, not the client's;
- a roll may not leave out a player whose reveal is already in.

The last rule stops the cleverest attack I found. A roller who has seen the other players' reveals could try to drop an inconvenient one and compute a face without it. The database rejects any roll that leaves out a reveal already stored for that roll.

A roller who doesn't like where the game is heading can still refuse to roll. That only costs them the turn, because after 30 seconds any other player can log a skip. Everyone sees the stall, and the roller still can't pick the face.

There is one limit I should state plainly. The roller's own app waits up to four seconds for slow phones before rolling without them, and that wait lives in the client, not in the database rules. A modified client could roll the moment the reveals it likes have arrived, before a slow phone's value comes in. The window is small and needs a slow opponent, but it exists.

## Tests and versioning

The rules and the fairness code have tests, run with `node --test`. One checks that forged or swapped chain values fail verification. Another rolls 60,000 dice and runs a chi-square test to confirm the faces come out uniform. I don't trust security rules I haven't tested.

Each game also records the rules version it started with, and a phone running a different version refuses to play it, so a half-updated client can't compute different dice from everyone else. The README explains the method in plain words, so a suspicious player can check it without reading the code.

## What I'd tell another developer

- Commit-reveal fits any case where two parties don't trust each other to pick a random value, such as a raffle draw or deciding turn order.
- A hash chain turns one commitment into thousands. Reveal it backwards, and cache the values you've verified so checking stays cheap.
- Put context strings in your hashes, like the room and roll number here, so a value can't be replayed somewhere else.
- Don't use `% n` on random bytes without rejection sampling. The bias is small but measurable.
- Let the database enforce the protocol. If the rules allow a write, assume someone will make it.
