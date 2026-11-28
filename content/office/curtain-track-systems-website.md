# Curtain-Track & Hardware Manufacturer: Brand Website and Quote-Request Shop

**Context:** a manufacturer of curtain-track systems, motorisation and hardware wanted a new brand website on Odoo 19:
- a marketing site with brand stories and a knowledge base;
- a catalog where trade customers build a project list and request a quote rather than pay online.

I was the main developer, building the custom theme, the quote flow and the supporting modules.

| | |
|---|---|
| Platform | Odoo 19 (website, eCommerce, Knowledge) |
| Period | Jun 2026 – Oct 2026 |
| Role | Main developer |
| Stack | Odoo 19 website builder (custom theme and snippets), QWeb, JavaScript/Owl, SCSS, Python |

## What I built
- **Custom theme and editable snippets:**
  - a homepage whose hero carousel editors can extend with slides and delete slides from in the website builder;
  - banner, news and event snippets with hover effects;
  - brand "About" pages that reuse the company's About layout, with an editable hero.

  Every page is built for tablet and mobile, with a sticky bottom action bar on the shop, solution and support pages.
- **Product detail pages:** the SKU rather than the barcode, technical documents linked from the backend, and specification data.
- **Quote-request shopping flow** for trade customers:
  1. shop: no prices shown;
  2. cart, with a comment on each line, with a length cap and a preview;
  3. a project and address step, with only phone and email required;
  4. summary;
  5. confirmation.

  In the portal, quote requests show no prices in the portal or the PDF, reorder in one click, and keep the cart badge in sync. Portal branding is hidden.
- **Favorites (multiple wishlists):** an add-on that lets users keep several named lists. It was adapted and renamed to "Favorites": a default "My Favorites" list, a pop-over to create lists, a heart icon on every shop card, and compare buttons for portal users.
- **Support center:** the company's Knowledge articles published on the support page, indented under a "Knowledge Base" toggle in the sidebar.
- **Dynamic forms module (new):** a configurable form builder in the backend. Forms can have tabbed sub-sections, file uploads and complex field types. Notification emails go out with To/Cc routing, and the submitter gets a confirmation.
- **Catalog import:** imports a brand's product data, including products without variant attributes, a "Features" specification mapping and archived products. A media picker sets shop images for products and categories.
- **Production readiness:** fixed fresh-database installs, so the theme's shop-card buttons and category blocks work on a new production database and not only on the development copy.

## Hard problems solved
- **A website builder that marketing can still edit:** custom snippets with options for adding and deleting slides, blocks that drop into category content, and editable heroes, so the client changes pages without a developer.
- **Quote requests instead of checkout:** the standard cart reused for "request a quote", with comments, project details and pricing hidden from end to end.

**Skills:** Odoo 19 theme development · website builder snippets and options · responsive SCSS · Owl/JS · website_sale customisation · Knowledge · form builders · product data import
