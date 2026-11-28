# odoo-migrate-to-20: an agent skill that migrates Odoo modules to Odoo 20 and proves they run

**Problem:** moving custom Odoo modules from versions 14–19 to Odoo 20 is slow, and some breakage is **silent**:
- server-side `t-esc` renders nothing;
- `_sql_constraints` are dropped;
- `name_get` is never called;
- overrides with old signatures crash only when they're called.

I turned the method from my client migrations into a reusable skill for AI coding agents.

| | |
|---|---|
| Type | Solo open-source project, Sep – Oct 2026 |
| Stack | Python (a scanner of ~1,450 lines plus helpers), shell scripts, Markdown reference library; works with Claude Code, Cursor, Copilot, Gemini CLI and others |
| Code | github.com/tanim913/odoo-migrate-to-20 |

## How it works
1. **Copies** the module into a separate Odoo 20 tree. The original is never touched, and there is a commit after every automatic pass.
2. Runs **Odoo's own upgrade scripts** safely, then a **scanner that knows 100+ breaking changes** from 14 to 20. Silent breakages count as seriously as install errors.
3. **Rebases forks instead of porting them:** a fork checker spots renamed copies of standard Odoo modules and rebuilds them from upstream Odoo 20.
4. **Checks every Python and JS import** against the real Odoo 20 source (a registry check), and fixes the access-rights migration.
5. **Proves it runs:** it installs the module on a throwaway database, then runs headless-browser smoke tests and flow tours, repeating until clean.
6. A **reference library** organised by area: ORM, views, Owl 3 frontend, Interactions, website builder, eCommerce and portal, reports and mail, security, tests and tours, plus lessons learned.

A `doctor.sh` script checks the machine, and an installer adds a slash command to several agents.

**Evidence:** I built it while migrating real client systems: a healthcare platform (17 → 20), a real-estate module (18 → 20) and a publisher's social-marketing module (16 → 20).

**Skills shown:** deep Odoo framework knowledge across 6 major versions · static analysis tooling · test automation (browser tours) · developer-tool design for AI agents

