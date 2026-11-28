# mdlens: a rendered Markdown viewer for the desktop

**Problem:** opening a `.md` file on Ubuntu shows raw syntax in a text editor. mdlens opens it already rendered, like a document.

| | |
|---|---|
| Type | Solo open-source desktop app, Oct 2026; v0.3.0 released with a website |
| Stack | Electron, markdown-it, DOMPurify; packaged as `.deb` (Ubuntu 20.04+), with `.dmg` and `.exe` previews |
| Code | github.com/tanim913/mdlens · site: tanim913.github.io/mdlens |

## What it does
- Opens GitHub-flavoured Markdown rendered: tables, task lists, footnotes, code, heading anchors, local images.
- `Ctrl+/` switches to an editor with line numbers, and `Ctrl+S` saves, with a prompt before unsaved edits are dropped.
- Live reload keeps your scroll position when another editor saves the file.
- Open a folder to get a panel of its Markdown files, starting at the README.
- Adjustable page width, remembered between sessions.
- One window: opening another file reuses it.

## Notable engineering
- **Safe with untrusted files:** HTML inside the Markdown goes through DOMPurify, so it can't run scripts or restyle the app. Web links open in the browser, and relative `.md` links open in mdlens.
- **One package for every Ubuntu release:** it ships its own browser engine instead of relying on the system's. It registers as the default Markdown handler and appears in "Open With" for files and folders.

**Skills shown:** Electron desktop apps · Linux packaging and MIME integration · HTML sanitisation · file watching
