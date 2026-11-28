# AI Sales-Lead Research Agent: my contribution to a fork

**Context:** an AI-assisted B2B lead research and outreach tool, from another developer's repository that I forked. Only **one commit is mine**, but it rebuilt the core lead-discovery pipeline (41 files, about +3,000 / −2,600 lines). This page describes that commit only.

| | |
|---|---|
| Type | Contribution to a fork, Nov 2026 |
| Stack | Python backend, pytest, Google Places / Maps search / OpenStreetMap data, a TypeScript UI |
| Code | github.com/tanim913/AI-Sales-Lead-Research-Outreach-Agent |

## The problem I fixed
The scanner built "businesses" from web-search snippets, so most stored leads already had websites. Listicles, PDFs and news articles were saved as businesses, and confidence was shown as 75–95% even when searches had failed.

## What I changed
- **Real place data:** businesses come from Google Places, a Maps search API and OpenStreetMap. Social pages are accepted only when the URL is that one business's own profile.
- Duplicates across sources are merged, and chain branches are dropped.
- **Evidence-based website verdicts:** *no website*, *broken website*, *unverified* or *has website*, each with the evidence behind it. **Confidence is computed from that evidence.**
- **Matching checks:**
  - strict name and domain matching, plus a check of the phone, address and city on the page;
  - 401/403/429 responses treated as an existing site;
  - parked domains and redirects to social pages detected;
  - non-public hosts refused;
  - country-sized locations rejected.
- Outreach claims now follow the verified status, so the tool never tells a business "you have no website" without evidence.
- Database upserts with a migration for old databases. Ad-hoc scripts were replaced by a **pytest suite** and a CLI scan script. The UI shows the verdict, the evidence and diagnostics per source.

**Skills shown:** data-quality engineering · web verification heuristics · multi-source deduplication · testing an AI-assisted pipeline
