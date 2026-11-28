# Museum Website (US): Donations, Membership & Events, with Security Hardening

**Context:** a museum runs donations, memberships, events and education programs on Odoo 17. Its public forms were being hit by bots, and some portal routes were too open.

| | |
|---|---|
| Platform | Odoo 17 (website, events, membership) |
| Period | Sep 2026 |
| Role | Developer, hardening and fixes |
| Stack | Python (controllers, access rules), QWeb, reCAPTCHA v3 |

## What I did
- **Stopped bot spam on donation forms.** I first locked the abused route, then **retired the public donation pages** completely.
- **Moved from a custom reCAPTCHA v2 module to Odoo's built-in v3,** with the token sent on checkout addresses and event registration, then removed the old module.
- **Closed portal gaps:**
  - ownership checks on membership portal routes;
  - event tickets downloaded only through the core access-hash download;
  - access rules on donations and education records limited to internal users;
  - a cap on payment attempts per event order.
- Stopped loading frontend scripts that pages didn't use.

**Skills:** Odoo controller security · access rules (ir.rule / ir.model.access) · bot mitigation · reCAPTCHA v3 · events and membership
