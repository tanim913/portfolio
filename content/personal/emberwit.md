# Emberwit: offline AI assistant for Android, in English and Bengali

**Problem:** AI chat apps need internet, an account and a cloud. That fails during load-shedding, on a finished data pack, or for anyone who doesn't want their chats on someone else's server.

| | |
|---|---|
| Type | Solo open-source app; public release 0.1.0 (Oct 2026); website and APK on GitHub Releases |
| Stack | Flutter/Dart, Riverpod, go_router, Drift (encrypted SQLite), **llama.cpp through FFI** (GGUF models), Android platform APIs |
| Size | ~30,500 lines of Dart in 213 files, 110 test files (unit and integration smoke tests) |
| Code | github.com/tanim913/emberwit · site: tanim913.github.io/emberwit |

## What it does
- **Runs the language model on the phone.**
  - Eight models to choose from (Qwen3, Gemma 3, Llama 3.2, Phi-4 mini; 0.5–2.5 GB), or your own GGUF file.
  - **Every download is checked with SHA-256 against a signed list.**
  - After the download, it works in airplane mode.
- **Checks the phone first:** it profiles memory, processor and speed, puts the phone in a tier, and suggests only models the phone can run well.
- **Bilingual:** each reply follows the language of your message (English, Bengali, or Bengali typed in English letters), and the whole app is in both languages. Voice typing uses the phone's offline speech recognizer.
- **Acts on the phone:** alarms, timers, flashlight and opening apps, by text or voice in either language. A home-screen widget opens straight into voice.
- **Private by design:**
  - chats in an encrypted database;
  - no account, no analytics;
  - an app lock with PIN or fingerprint;
  - export and import of chats as an encrypted file.
- **Kind to the phone:** a runtime supervisor slows down or pauses the model when the phone is hot, the battery is low or memory runs short.
- Markdown, code blocks and LaTeX math in replies.

**Skills shown:** on-device LLM inference (llama.cpp FFI) · device capability profiling · Flutter architecture (Riverpod, Drift, go_router) · encryption at rest · Android intents and widgets · localisation (English/Bengali) · release engineering (CI, signed APKs)
