# Import & Wholesale Distributor: Field-Sales POS and Returns Management

**Context:** an import and wholesale business whose sales reps take orders at customer sites through a cut-down Point of Sale, and whose returns team handles customer claims, credit notes and scrapped goods. It was an upgrade from Odoo 15 to 16 plus new features.

| | |
|---|---|
| Platform | Odoo 16 (POS, Inventory, Accounting, eCommerce) |
| Period | Aug 2023 – May 2024 |
| Role | Developer in a team of about 4 |
| Stack | Python (Odoo ORM), Odoo POS (JavaScript), QWeb reports, PostgreSQL |

## What I built
- **Migration from Odoo 15 to 16:** ported the returns (RMA) module and several third-party POS add-ons (product codes, category merge, mass product update).
- **POS for sales reps:**
  - a custom POS configuration form;
  - POS settings moved into the central Settings screen;
  - direct login into the POS for sales-rep users;
  - limited customer loading;
  - the "own customers only" rule and a search over the rep's own users;
  - cost and tax fields hidden from reps;
  - a sales-agent home page.
- **Live stock in the POS:** the available quantity shown in the POS (rather than the forecast), from an online stock module.
- **Returns (RMA) enhancements:**
  - a return location required on every claim line;
  - **scrap records created automatically from move lines when a return is validated**, without duplicates on backorders;
  - invoice and credit note locked once a claim is approved;
  - the invoice choice limited to the customer's own invoices by a dynamic domain;
  - section and note lines, sequences and comments on claim lines, carried through to the return picking;
  - taxes taken from the product;
  - an analytic plan for RMA costs.
- **Reports:** a comment column and notes on the picking operation report, and sections and notes on the RMA report.
- **eCommerce:** hiding prices per price list on the shop, with a fix for the cache bug it caused.

**Skills:** Odoo 15 → 16 migration · Point of Sale customisation · returns and claims (RMA) · stock scrap and return pickings · analytic accounting · QWeb reports
