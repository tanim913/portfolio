---
title: Will this model run on this phone? Deciding before the download
date: 2026-11-30
summary: How emberwit, my offline AI assistant for Android, decides which language models a phone can run well, from memory, storage and a quick speed test, and then keeps them running safely.
tags: Flutter, Dart, llama.cpp, on-device AI, Android
origin: personal
project: emberwit
---

[emberwit](https://github.com/tanim913/emberwit) is an offline AI assistant for Android that I built and released in 2026. It answers in English and Bengali and runs the language model on the phone itself, through llama.cpp. After a one-time model download it works in airplane mode, and chats stay on the phone.

The hardest product question wasn't how to run a model on a phone. llama.cpp does that well. It was which model to offer. emberwit lists eight models, from about 0.5 GB to 2.5 GB, and phones in Bangladesh range from old budget handsets to flagships. Offer a 2.5 GB model to a phone with 3 GB of RAM and the download takes a long time, then the app crashes or crawls at a word every few seconds. The user decides that local AI doesn't work, and they're right about that phone.

So emberwit checks the phone before it suggests anything. The rules live in one pure Dart class, [`RecommendationEngine`](https://github.com/tanim913/emberwit/blob/main/lib/core/recommendation/recommendation_engine.dart), with no I/O, which made them easy to test.

## Rule one: memory, with a shorter context before giving up

Running a model needs memory for three things: the model's weights, the KV cache (the model's working memory for the conversation so far, which grows with the context length), and some overhead for compute buffers.

A phone can't give all of its RAM to one app. The operating system and other apps need their share, and Android kills apps that take too much. So the engine allows a model only a fraction of total RAM, 45% on Android. If the model with the phone's default context length doesn't fit in that budget, the engine doesn't give up straight away. It halves the context, and keeps halving down to a minimum of 1,024 tokens. A phone that can't hold a long conversation with a model may still run it well for shorter chats, and that's better than no model at all.

```dart
// Memory rule, trying shorter contexts before giving up.
final budget =
    (profile.totalRamBytes * config.memoryFraction(profile.platform))
        .floor();
```

## Rule two: storage, with room to spare

The model file has to fit on the phone with space left over. The engine requires free storage greater than the file size plus 1 GB, unless the model is already installed. Filling a phone's storage to the last megabyte makes the whole phone misbehave, and users blame the app that did it.

## Rule three: speed, estimated from memory bandwidth

This is the rule I like most. When a language model generates text, each new token means reading essentially all of the model's weights from memory. On a phone that reading, not the arithmetic, is the slow part. So generation speed is roughly the phone's memory bandwidth divided by the size of the model.

emberwit measures that bandwidth with a short benchmark on a small model, then estimates each model's speed without downloading it:

```dart
/// Estimated tokens per second for [model] at [bandwidth] bytes/s.
double estimateTokensPerSecond(ModelSpec model, double bandwidth) {
  return config.bandwidthEfficiency * bandwidth / model.fileSizeBytes;
}
```

The efficiency factor is 0.85. A comment in the code explains why it isn't 1: larger models are purely limited by memory, while the small benchmark model also pays fixed costs for every token, so the two don't scale exactly the same.

The estimate sorts models into three groups:

- recommended, at 8 tokens per second or more, which reads comfortably;
- usable but slow, between 2 and 8;
- not supported, below 2.

If the benchmark can't run, each device tier (low, mid, high, flagship) has an assumed bandwidth to fall back on. The recommended list then puts the largest model that's fast enough first, because larger models answer better.

## Keeping it safe after the download

A model that fits when you pick it can still get into trouble while it runs. The phone gets hot, the battery drops, or the user opens a camera app that needs the memory back. A runtime supervisor handles that.

Memory is the subtle part. Android tells apps about memory pressure with trim levels. Flutter also raises its own memory warning, but that one fires when the app is merely hidden. Unloading on it would drop the model at every app switch and force a slow reload. So the supervisor listens only to the trim levels that mean real pressure. It never cuts a reply short; it unloads the model once the reply ends, unless the user has come back in the meantime.

The rest is simpler:

- in the foreground it reads heat and battery every 30 seconds; a critical state stops the reply in progress, and new replies are refused or slowed down;
- after three minutes in the background with no reply running, it frees the model, so Android doesn't kill the app for its memory.

## Trust for a 2 GB download

One more check happens before any of this: every model download is verified with SHA-256 against a signed list. A model file is large and arrives over an ordinary connection, and the app is about to load it and run it. Checking its hash against a list I signed means a broken or tampered file is rejected before it's ever loaded.

## What I'd tell another developer

- If your app's quality depends on the device, measure the device and decide for the user, instead of offering everything and letting them find out.
- For on-device language models, memory bandwidth predicts generation speed well. A one-second benchmark beats a table of phone models.
- When something doesn't fit, look for a smaller version of it, like a shorter context, before you refuse it.
- Treat platform warnings with care. Make sure a "low memory" signal really means low memory before you act on it.
