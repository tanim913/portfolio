# Tcode Mobile: a touch-first code editor for Android

**Problem:** code editors on phones are desktop editors squeezed onto a small screen. Running code or sending a fix to GitHub from a phone usually needs a server or a terminal app.

| | |
|---|---|
| Type | Solo open-source app; 1.0.0 released Sep 2026, with a project website |
| Stack | Flutter/Dart, re_editor (code editing), WebView, **MicroPython compiled to WebAssembly**, GitHub/GitLab REST APIs, Android keystore |
| Size | ~44,700 lines of Dart in 253 files, 64 test files |
| Code | github.com/tanim913/tcode-mobile · site: tanim913.github.io/tcode-mobile |

## What it does
- **Editing made for touch:**
  - pinch-to-zoom that never starts a text selection by accident;
  - a row of coding keys above the keyboard (Tab, Shift, arrows, brackets);
  - full-size touch targets;
  - tap-to-accept word suggestions;
  - syntax highlighting for 27 languages and search across the whole project.
- **Runs code offline:**
  - HTML pages run with their own CSS and JavaScript in an embedded browser, with a console whose JavaScript errors point to the right line of *your* file;
  - **Python runs on MicroPython built into the app** as WebAssembly.
- **GitHub and GitLab without git:**
  - download any repository by pasting its link (private ones with a token);
  - see exactly which files you added, changed or deleted, with a diff per file;
  - **open a pull request or merge request** from the phone, and **fork automatically** when you can't push.
- **Hard to lose work:**
  - auto-save, and unsaved edits survive the app being killed;
  - every save keeps a version you can compare and restore;
  - a warning when a file changes on disk;
  - encodings, line endings and BOMs kept exactly as they were.
- **Private:**
  - no telemetry and no account;
  - the offline edition asks for **no permissions**, so it can't reach the internet even in principle;
  - tokens live in Android's encrypted keystore and are sent only to their own host.
- Search, copy, delete and ZIP run in the background, so large projects stay responsive.

**Skills shown:** Flutter app architecture at scale · editor UX for touch · WebAssembly runtime embedding · Git hosting APIs (PRs, forks, diffs) · secure credential storage · background isolates · release engineering
