# kokoro-tts: a Claude Code skill for free, natural text-to-speech

**Problem:** good text-to-speech is either paid or needs a strong GPU. This skill lets an AI coding agent narrate text with open-source Kokoro voices on a **free Google Colab GPU**, so the user's computer does no work.

| | |
|---|---|
| Type | Solo open-source project, Nov 2026 |
| Stack | Python (standard library only), Claude Code skill format, browser automation of Colab, Kokoro-82M |
| Code | github.com/tanim913/kokoro-tts-skill |

## How it works
1. **Build:** a script cleans the text for speech (Markdown removed, headings read as sentences, links as their text, code skipped) and packs the text and the job into one self-contained Python cell.
2. **Paste and run:** the agent opens the user's Colab notebook in Chrome, pastes the cell and runs it on a T4 GPU.
3. **Narrate:** the cell installs Kokoro if needed, checks for a GPU, and reads each paragraph with natural pauses, in one or two voices.
4. **Bring back:** the agent waits for the audio files on the user's side (it doesn't use screenshots), then cleans up.

**Result:** it narrated a 46-file novel in two voices, and a 70-second sample takes about 6 seconds on a warm GPU. It also produces the chapter audio on my book site, treader.

**Skills shown:** AI-agent tooling · browser automation · ML model deployment on free compute · text normalisation for speech
