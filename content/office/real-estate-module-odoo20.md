# Real-Estate Management Module: Odoo 18 → Odoo 20 Migration

**Context:** a real-estate company's custom module (properties, a map view, to-dos and a website) had to run on Odoo 20.

| | |
|---|---|
| Platform | Odoo 18 → Odoo 20 |
| Period | Sep 2026 |
| Role | Did the migration alone |
| Stack | Python, Owl 3, Odoo 20 Interactions, Leaflet maps |

## What I did
I migrated the module phase by phase, one commit per phase:
- **Automatic pass:** Odoo's code-upgrade scripts, and the old template output directives replaced with the safe `t-out`.
- **Security:**
  - groups moved to Odoo 20 privileges;
  - access narrowed from "everyone" to internal create/edit plus portal read;
  - **a leaked API key removed from the code.**
- **Python:** multi-record create, the new mail-hook signature, and external dependencies.
- **Views:** the new kanban card template and a renamed to-do action.
- **Frontend:**
  - the backend map widget and systray rewritten for **Owl 3**;
  - the website JavaScript rewritten as **Interactions**;
  - the new icon set;
  - the Leaflet map library bundled with the module.
- **Install fixes:** default website, search view groups, and setting user passwords on create (Odoo 20 checks identity on password changes).
- Wrote a migration report.

**Skills:** Odoo 18 → 20 migration · Owl 3 · Interactions · access-rights redesign · secret clean-up
