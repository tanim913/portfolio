# Book Publisher & Distribution Warehouse: Labels, Pick Logic and Production Costing

**Context:** a book publisher and distributor runs its warehouse on Odoo:
- shipments go to big retail marketplaces and to common carriers, and each needs compliant pallet and carton labels;
- order files arrive over SFTP;
- the editorial side tracks what each print job costs.

This was my first large client project, as one developer in a bigger team.

| | |
|---|---|
| Platform | Odoo 16 Enterprise (later, one module migrated to Odoo 20) |
| Period | Apr 2023 – Oct 2023; Sep 2026 for the Odoo 20 module |
| Role | Developer in the warehouse and reporting team |
| Stack | Python (Odoo ORM, stock), QWeb PDF reports, **ZPL** thermal labels, a cloud print service, SFTP import/export, barcodes (SSCC) |

## What I built
- **Marketplace and carrier shipping labels:**
  - Amazon-style ASN labels and common-carrier labels, as PDF and as **ZPL** for thermal printers;
  - **SSCC serial shipping container codes** on pallets and cartons, with a dedicated SSCC model;
  - package barcode PDFs, ship-to/ship-from layouts, and an extra page of SSCC barcodes;
  - extensions to the cloud print service so labels print straight to the warehouse printers.
- **Picking logic by packaging:**
  - an auto-pick module that sorts move lines by packaging level (**single → carton → pallet**);
  - location storage types with a "master" flag;
  - a removal strategy per product;
  - validation of contained quantities across several stock quants.
- **Picking slip report:** a pack-type column that appears on pick operations only, the responsible user, sorting by packaging, and packaging barcodes. Later I moved it into the auto-pick module so it no longer appeared twice.
- **Print-job costing:** a "Publisher Job" model for each print run, with states, projected vs actual unit cost and total cost, attachments, a chatter, and **one-click creation of purchase orders** from the job.
- **Back-office set-up:**
  - the menus and transfer views grouped by external order and PO IDs;
  - a menu for the SFTP import/export scheduled actions;
  - fields shown only in developer mode, so day-to-day users see a simpler product form;
  - short names for stock locations.
- **Odoo 16 → Odoo 20 (2026):** I migrated the company's social-media marketing module. A fork check showed it was a renamed copy of the standard Odoo module with only small changes. Porting it would have meant clearing 35 JavaScript, 44 view and 13 security blockers, so I **rebuilt it from the Odoo 20 standard module and renamed it**. The database tables stay the same, and an existing bug from the fork was fixed along the way.

## Hard problems solved
- **Labels that pass a marketplace's receiving checks:** exact layouts and SSCC numbering, in PDF for office printers and ZPL for warehouse printers.
- **Picking that matches how goods are actually packed:** single units, cartons and pallets each picked in the right order from the right storage types.

**Skills:** Odoo 16 Inventory (stock moves, packaging, locations, removal strategies) · QWeb PDF and ZPL label design · barcodes and SSCC · SFTP integrations · purchase flow · fork-vs-port migration decisions
