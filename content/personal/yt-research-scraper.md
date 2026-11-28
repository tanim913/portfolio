# YouTube Research Scraper: build comment datasets under clear, reportable rules

**Problem:** research on public opinion (e.g. comments on war coverage from major news channels) needs the *right videos*, chosen by rules a paper can report. YouTube's search API eats the daily quota quickly.

| | |
|---|---|
| Type | Solo open-source tool, Nov 2026; desktop builds for Linux, macOS and Windows |
| Stack | Node.js (a local server and web UI), YouTube Data API, optional Gemini or OpenRouter AI helper, GitHub Actions release pipeline |
| Code | github.com/tanim913/yt-research-scraper |

## What it does
- **Finds videos cheaply:** it lists each channel's uploads at about 1 quota unit per 25 videos instead of searching. A full-search mode shows its cost before you start.
- **Research rules applied locally, so changing a rule costs no quota:**
  - keywords to include and exclude;
  - ranges for views, likes, comments and length;
  - comments per 1,000 views, language and category;
  - skipping Shorts, live streams, kids' videos and videos with comments off.
- **Top N per group:** by year, country, year + country, or channel, with a report of every group that fell short of the target.
- **Comment cleaning:**
  - removes empty, emoji-only, link-only, bait and duplicate comments;
  - labels each comment's script (Bengali, Arabic, Latin…).
- **Survives quotas and crashes:** API keys pooled from several projects, progress saved after every page, and jobs that **pause instead of failing**.
- **Optional AI helper:** suggests keywords from a plain-language topic, and crosses out off-topic videos by title.

**Skills shown:** API quota engineering · resumable job design · data cleaning for research · Node.js tooling · cross-platform packaging
