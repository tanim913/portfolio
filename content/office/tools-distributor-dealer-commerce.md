# Power-Tools Distributor: Dealer Portal & Multi-Brand B2B eCommerce

**Context:** a wholesale distributor of power tools, hand tools and garden equipment sells through a network of dealers, under more than one brand website. Dealers must apply and be approved. Once approved they reorder in bulk, download marketing material and price lists, and pay invoices online. I was the main developer of the website layer.

| | |
|---|---|
| Platform | Odoo 17 (multi-website), with a commercial eCommerce theme and a shipping-platform connector |
| Period | Jan 2024 – Nov 2024 |
| Role | Main website developer |
| Stack | Python (Odoo controllers, ORM), QWeb, JavaScript, SCSS, website snippets, Excel/CSV/ODS file parsing |

## What I built

### 1. "Become a Dealer" onboarding
- **Flow:**
  1. A visitor opens a multi-step dealer application. The form has animations, country → state loading, a required choice of at least one brand, a tax-ID field and terms.
  2. Submitting it creates a CRM lead flagged as a dealer application.
  3. A success page lets the applicant download their application as a PDF.
- **Supporting work:**
  - B2B and B2C flags on partners and users, each with its own portal features;
  - the "Become a Dealer" menu and login tab shown only to public visitors;
  - the form ported to a second brand's website.

### 2. Bulk ordering for dealers
- A **bulk order page**, built by heavily customising a third-party quick-order add-on, where a dealer adds many products by model number, barcode or reference, either row by row or by **uploading a CSV, XLSX, ODS or XML file**. It warns about duplicates, products not found, products from another website, and items already in the cart. It has a sample file and a responsive layout.
- **Saved draft orders:**
  - create, rename, reopen and delete them;
  - the bulk page loads the most recently edited draft from the session;
  - clearing the cart asks for confirmation first.

### 3. Media and price-list downloads for dealers
- **Product media:** download a product's images as a ZIP, or one image at a time. Large downloads are split into parts with a configurable cap. Image links can also be exported to Excel, and a video can be added to the product page.
- **Price lists:** a page of price lists by **brand and year**, with an editable snippet and dynamic icons. Uploaded files are made public.
- **Documents:** warranty and policy PDFs attached to the download and policy pages.
- **Admin tool:** imports product images and category icons from links in an Excel file, with an import log.

### 4. Storefront, checkout and portal
- **Catalog pages:** brand pages per category, product counts fixed for parent categories, the category panel scrolled to the active category, and a custom navbar, homepage, promotion and best-seller cards.
- **Checkout for B2B:**
  - company name and VAT are read-only, and "same as billing" is handled for addresses;
  - PO number captured at payment;
  - tax hidden for dealers;
  - delivery method and payment step simplified.
- **Portal:**
  - PO-reference and **delivery-status** columns on orders;
  - model number and brand in the mini-cart and on products;
  - **paying several invoices at once** from the portal;
  - a profile manager.
- **Upkeep:** I fixed the regressions that Odoo 17 core updates caused (address format, cart quantities) and a shipping-connector attribute error.

## Hard problems solved
- **Order entry built for dealers, not shoppers:** importing and validating mixed file formats against the right website's catalog, kept in step with the live cart and with draft orders.
- **Serving large media sets reliably:** ZIP downloads split into parts with a configurable cap, so a product with hundreds of images doesn't time out.

**Skills:** Odoo 17 website and website_sale · multi-website · CRM lead capture · file import/export (CSV/XLSX/ODS) · ZIP generation · QWeb PDF reports · theme customisation and snippets · portal payments
