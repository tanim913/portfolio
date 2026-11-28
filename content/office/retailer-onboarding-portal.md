# B2B Supplier: Retailer Registration & Qualification Portal

**Context:** a supplier that sells only to approved retailers needed a self-service application. A retailer applies, sends business documents and is qualified before getting trade pricing.

| | |
|---|---|
| Platform | Odoo 18 (website, CRM, eCommerce theme) |
| Period | Jul 2025 – Oct 2025 |
| Role | Developer for the registration and onboarding flow |
| Stack | Python, QWeb, JavaScript, Odoo CRM |

## What I built
- **Retailer registration form:**
  - a multi-section public form filled from backend data, with business type and sub-type, inline email and phone validation, and document and image uploads;
  - the choices map to **customer groups and price lists**.
- **Qualification step:**
  1. staff generate a **secure link with an access token** from the backend (an action button) and send it to the applicant;
  2. the applicant completes the qualification form through that link;
  3. a confirmation view shows collapsible business information, file names and warnings for missing fields.
- **CRM and checkout:** CRM customisations for retailer leads, required billing and shipping values at checkout, and a payment-form file upload.
- **Theme search:** searching inside the current category, and inside sub-categories from a parent.
- **Fix:** attachments that went missing on chatter messages.

**Skills:** Odoo 18 website forms · token-based portal access · CRM · customer groups and price lists · file uploads
