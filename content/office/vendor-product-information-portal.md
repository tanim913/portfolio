# Retail Product-Information (PIM) Vendor Portal

**Context:** a retailer receives new products from many vendors. Vendors should enter product data, variants and images themselves, a reviewer approves them, and only approved items become sellable products.

| | |
|---|---|
| Platform | Odoo 19 |
| Period | Aug 2026 – Sep 2026 |
| Role | Developer of the vendor portal, built on a colleague's product-lifecycle back end |
| Stack | Python, QWeb, JavaScript, spreadsheet import |

## What I built
- **Vendor portal:**
  1. vendors create products with a **variant grid** (attribute pills, valid combinations only) and check SKU rules for templates and variants;
  2. they edit images in stages and submit for review;
  3. a configurable reviewer approves them or **reopens them for the vendor**;
  4. approved items are **published as real products with their variants**.
- **Bulk vendor upload:** a spreadsheet import of products and their images, with validation.
- **Architecture:** I replaced an early prototype back end with the team's product-lifecycle module, kept the portal's submit behaviour identical, and moved portal settings onto product families.
- Accessibility warnings fixed on portal icons.

**Skills:** Odoo portal development · product variants and attributes · approval workflows · spreadsheet import
