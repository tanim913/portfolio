# Telehealth & Online Pharmacy Platform (US)

**Context:** a US telehealth practice and its partner pharmacy run on one Odoo system:
- patients book video visits with providers and manage their prescriptions (Rx), refills and subscriptions online;
- providers write prescriptions in a portal;
- the pharmacy fills, ships and reports controlled substances.

I worked on the patient and provider web experience from mid-2024, and in Oct–Nov 2026 I migrated the portal and website scope from Odoo 17 to Odoo 20.

| | |
|---|---|
| Platform | Odoo 17 Enterprise → Odoo 20 Enterprise |
| Period | Jun 2024 – Nov 2026 (ongoing) |
| Role | Website and portal developer in a team of about 6; **ran the Odoo 17 → 20 migration** of the portal/website scope |
| Stack | Python (Odoo ORM, controllers), QWeb, JavaScript (Odoo 17 widgets → Odoo 20 Owl and Interactions), SCSS, PostgreSQL; payment gateway, SMS, Google Meet, AWS S3, shipping and e-signature integrations |

## What I built on Odoo 17

### 1. Patient portal: prescriptions, refills and subscriptions
- **Prescription page:** active prescriptions with status, next eligible fill date and expiry, plus *Request Rx*, *Transfer Rx*, *Refill* and *Request new* actions. Statuses like "too early" or "pending" decide which buttons appear.
- **"Enroll" and "Manage" a prescription in a refill plan:** the patient picks a plan and a date, and their details are filled in automatically. The date validation blocks past dates and dates before the next eligible fill. A refill can be **automatic** (it reuses the saved payment card) or **on demand**.
- **Cart rules for medical orders:**
  - prescription lines carry their Rx record, and their quantity is locked;
  - a plan change *sets* the quantity instead of adding to it;
  - required accessories (e.g. syringes) are added automatically;
  - plan products and other products can't be mixed in one cart;
  - a service (visit) product can't be mixed with other products.
- **Over-the-counter and non-Rx recurring products:** their own pricing plans, prescriptions created automatically at checkout, and validation of accessory and optional products.
- **Availability by state and backorders:** products sell only in the patient's state. The next available date shows on the product page, in the cart, at checkout and in the confirmation email.
- **Free delivery** for recurring and autofill orders.
- **A pop-up for optional products when an Rx becomes a quotation**, built as an Owl configurator in a module I created. It has minimum and maximum quantity checks, a choice of price list and syringe handling.

### 2. Appointments and video visits
- **Booking:** a provider directory with specialties and rates, then a time slot, then payment. A slot can't be double-booked for the same provider. The visit gets a join-meeting link, and pending visits hide the *Join* button. Appointments have a draft state that patients don't see.
- **Booking for someone else:** support agents (not portal users) book for a selected patient. Time zones are handled per patient and provider, with the provider's zone matching the patient's when an agent registers someone. Agents can pick payment methods and saved cards.
- **Dashboards:** patient and provider dashboards, the provider profile page, appointment lists and details, and notification settings for patients and doctors.

### 3. Support, onboarding and access
- A contact-support form backed by helpdesk tickets, whose drug and strength options come from the catalog.
- SMS enrollment with an "unverified" marker.
- Portal login on a sub-domain per partner.
- **Single sign-on between the telehealth site and the pharmacy's site in both directions**, with every telehealth link redirected to the pharmacy site after the merge.
- "Send to lab" from the portal.
- Invoices filtered by provider, with month and year filters.
- Address rules for treatment centers and providers.
- Logout when the session's time zone changes.

### 4. Quality and fixes
I fixed many payment-token edge cases: a saved card is attached only to autofill prescriptions and only once. I also fixed recursive writes on sale orders, price-list selection for on-demand items, and many QA findings.

## Odoo 17 → Odoo 20 migration (Oct – Nov 2026)
- **Scope:** the portal and website modules, including two vendor modules I ported myself (payment gateway and appointment booking). They now install together on an empty Odoo 20 database, with the full test run passing except for known, documented failures.
- **Method:**
  1. I split the work into **11 parts** in dependency order: base libraries → payments → appointments → the central customization hub → messaging and identity → portal → website → DEA and e-signature → pharmacy operations → the rest, then integration and handover.
  2. I captured an Odoo 17 baseline first: a reference database, a feature checklist and page snapshots.
  3. Each part followed the same loop: an automatic code upgrade pass, then manual porting (Python/ORM API changes, views, the new access-rights model, Odoo 17 JS widgets rewritten as Odoo 20 Owl components and Interactions), then tests and browser tours of every flow, then written evidence.
- **Parity testing:** I compared Odoo 17 and Odoo 20 side by side with a scenario matrix and fixed every behaviour difference. One example is booking skipping the checkout page; 8 parity fixes in total are documented.
- **Staying in sync with production:** I ported every new Odoo 17 production change onto the Odoo 20 code, in batches by commit range, and merged the other developers' migrated modules from the team repository.
- **Security clean-up along the way:**
  - removed embedded cloud credentials from a module;
  - restricted a run-time execution tool to administrators;
  - stopped storing card numbers;
  - added a check that payment links require a token.
- **Tracking:** a migration workbook (checklist, portal and website points, security findings) mirrored to a shared sheet, plus a handoff document per part.

## Hard problems solved
- **Moving a regulated, heavily customised system two major versions** while production kept changing underneath it: a baseline, dependency-ordered parts, parity tests against the old version, and catch-up batches by commit range.
- **Medical commerce rules on a standard eCommerce engine:** prescription-bound cart lines, refill eligibility dates, state availability and plan pricing, all kept consistent across the website, the portal and the backend order.
- **Acting for someone else securely:** support agents book and pay on a patient's behalf with the right time zone, addresses and saved cards, without seeing what they shouldn't.

**Skills:** Odoo version migration (17 → 20) · Owl and Interactions frontend · website_sale and portal customisation · subscription and refill logic · appointment scheduling and time zones · payment-gateway integration · SSO between sites · test-driven migration with browser tours · healthcare-domain business rules
