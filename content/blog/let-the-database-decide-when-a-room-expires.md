---
title: Let the database decide when a room has expired
date: 2026-12-23
summary: My temporary chat rooms close an hour after the last message, with no server to close them. How Firestore rules enforce that, and the simpler rule I'd write next time.
tags: Firebase, Firestore, security rules, JavaScript, web security
origin: personal
project: shadowlatch
---

Moving a snippet from a work PC to a phone usually means emailing or messaging yourself. I built [Shadowlatch](https://github.com/tanim913/shadowlatch) to avoid that: open a room, share a 12-character code, paste text or code. One hour after the last message, the room is gone.

It's a static site on GitHub Pages with Firebase behind it. There's no server of mine anywhere, which raises an awkward question. If nothing of mine is running, what closes the room?

## Why a timer in the page isn't enough

The page does have a countdown. Every second it compares the room's expiry time with the clock, and at zero it shows the "room ended" screen.

That countdown is only for display. Anyone can open the developer tools, stop the timer, or skip my page and call Firestore directly with the public config that every Firebase site ships. If the page is the only thing that knows about the hour, a message is readable for as long as it is stored.

Firestore checks every request against security rules that run on Google's side, and those rules can see the time of the request. So the expiry lives there:

```js
match /rooms/{roomId} {
  allow get: if signedIn() && resource.data.expireAt > request.time;
}
match /messages/{msgId} {
  allow get: if signedIn() && live(roomId);
}
```

`live()` loads the room and makes the same comparison. Once `expireAt` has passed, reading the room, reading its messages and posting a new message are all refused. The data may still be on disk, but no client can fetch it.

There is also no `list` rule for rooms, so nobody can ask for all of them. You need the exact code. Unknown, wrong and expired codes all get the same refusal, so a guess tells you nothing about whether a room ever existed.

## Extending the hour, but only with a real message

The room lives for an hour after the last message, so each message has to push the expiry forward. That means clients must be able to write `expireAt`, and a client that can write it freely could keep a room open forever without saying anything.

I tied the two writes together. A message and the new expiry go out in one atomic batch, where both succeed or neither does. The room also has a field called `last`, holding the id of its newest message:

```js
const batch = writeBatch(db);
batch.set(msgRef, { uid, kind, body, createdAt: serverTimestamp(), expireAt: inOneDay });
batch.update(roomRef, { expireAt: inOneHour, last: msgRef.id });
await batch.commit();
```

The rules then check each half against the other. Firestore has `exists()`, which looks at the database before the write, and `existsAfter()` and `getAfter()`, which look at it as it would be once the batch is applied. A room update is accepted only if:

- the message named in `last` did not exist before this write;
- it does exist after it;
- it was written by the same user.

From the other side, a message is accepted only if the room's `last` points to it afterwards. You can't extend the room without posting, and you can't post without extending the room.

The Burn button is the one exception. It's an update that changes only `expireAt`, and the rules accept it only when the new value equals the time of the request. The room can be ended right now, and the same rule can't be used to stretch it.

## The ten-minute problem with clocks

A Firestore client can ask the server to fill in the current time, with `serverTimestamp()`. It can't ask for the current time plus one hour. So the page works out the expiry from the device's own clock, and the rules check that it's close enough:

```js
function near(ts, minutes) {
  return ts >= request.time + duration.value(minutes - 10, 'm')
    && ts <= request.time + duration.value(minutes + 10, 'm');
}
```

The rules accept anything within ten minutes of the true target. It works, and it has two costs. A client can claim up to seventy minutes instead of sixty. And a device whose clock is wrong by more than ten minutes can't open a room or post at all, so the error message has to suggest checking the clock.

## The rule I'd write next time

Going through the rules again for this post, I can see a simpler design. I stored the answer (`expireAt`) when I could have stored the fact it comes from: the time of the last message. The server can fill that in exactly, and the rules can do the sum.

```js
// not what the project does today
allow get: if signedIn()
  && resource.data.lastAt + duration.value(60, 'm') > request.time;

allow create: if signedIn()
  && request.resource.data.lastAt == request.time;
```

The client no longer sends a time of its own, so the tolerance goes away, along with the extra ten minutes and the wrong-clock error. The page still needs its countdown, which it can work out from `lastAt`.

I would keep `expireAt` for one job. Firestore's automatic cleanup, called a TTL policy, deletes a document when a timestamp field on it has passed, so it needs a real expiry stored somewhere. There a few minutes either way do no harm, because cleanup only affects when dead data leaves the disk.

## Expired and deleted are different things

The rules make an expired room unreadable at once. Deleting it is a separate job, and with no server there's nothing to run it on a schedule.

A page that sees its room end deletes the messages it had loaded and then the room itself. The rules allow that only after expiry, so nobody can use it to wipe a live conversation. If no one was watching when the room ended, the documents stay stored until I purge them, because TTL policies need a billing account and this project runs on the free plan. The README says so. Someone deciding what to paste into a room should know that "gone" means "nobody can read it through the app", and that I could still find old data in the console until it's purged.

## What I'd tell another developer

- For any time limit, ask what happens if the user never runs your JavaScript. If the answer is "nothing stops them", the check belongs in the database or on a server.
- Store when something happened and calculate the deadline where you enforce it. A deadline sent by the client has to be checked, and checks need tolerances.
- When two writes only make sense together, put them in one batch and have the rules check each against the other with `getAfter()`.
- Tell users the difference between unreadable and deleted. They're likely to assume the stronger one.
