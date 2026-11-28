# Branded-Merchandise B2B Commerce & Quotation Portal

**Context:** a distributor of custom-decorated promotional products (apparel and goods printed or embroidered with a customer's logo) sells to business customers online. Every order needs a decoration spec and artwork, and its price depends on quantity, method, colors, stitches, size and position, so a standard webshop cart can't handle it. I built the website, portal and pricing side on top of the company's decoration and purchasing back office.

| | |
|---|---|
| Platform | Odoo 18 Enterprise, deployed on Odoo.sh |
| Period | Feb 2025 – Oct 2026 (ongoing) |
| Role | Main developer of the website, portal and notification layer; contributor to the decoration back office |
| Stack | Python (Odoo ORM, controllers), QWeb, JavaScript (Odoo frontend widgets, JSON-RPC), SCSS, PostgreSQL, Odoo mail/report engine |

## What I built

### 1. A second cart for quotation requests next to the normal shop cart
- **Need:** buyers want to ask for a price on a decorated order without paying, and to buy stock items directly, from the same site.
- **Flow:** product page → *Add to cart* or *Add to RFQ* → a separate **RFQ cart** with its own sale order in the session → RFQ summary → confirm → a confirmation page. The order is created in an "RFQ in process" state and staff are notified.
- **How:** a parallel cart (its own session key, `rfq_cart_update`/`rfq_cart_update_json`, its own navbar counter) beside Odoo's normal cart; overridden `_prepare_sale_order_values` and state handling; a flag that separates portal RFQs from orders. Guests can confirm RFQs too. A customer can later convert a closed RFQ to an order from the portal.

### 2. Decoration configurator on the product page
- **Need:** each line carries decorations (method, location, size, colors or stitches, artwork file, notes).
- **Flow:** choose variants and quantities → add one or more **decoration cards** → upload artwork (images, plus EPS for print shops) → the cards show live unit cost and setup charges → *Add to cart/RFQ* creates the product line **plus linked decoration service lines**.
- **How:** frontend JS with JSON-RPC endpoints (`/chosen/variant/update/cart`, `/chosen/variant/get/decoration/price`); the uploaded artwork is decoded from base64 and stored on the decoration line; a summary view; validation that a card is complete; edits to decorations already in the order; service lines locked against quantity edits.

### 3. Decoration pricing engine
- **Need:** the price depends on the decoration method's own price matrix, by quantity band × (color count | stitch count | size | positions). Setup charges, vendor costs, margins and rounding rules apply on top.
- **How:**
  - picks the right decoration price list per product and method, and when several apply it picks the best price or the lowest minimum quantity;
  - finds the matrix row for the **total quantity of that product across the whole order**, not only the current line;
  - handles fixed-cost and per-unit setup charges, with color setup multiplied by the matrix maximum;
  - applies margin and rounding rules, kept separate for fixed and variable prices;
  - warns when no price list is configured.

  This grew through many change requests over roughly 18 months.

### 4. Volume price table, minimum quantities and vendor pricing
- **Need:** a quantity-break price table on every product (fits 6 breaks without scrolling), driven by price-list rules or **vendor pricing**. Minimum order quantities come from the product template or vendor minimums.
- **How:** `get_price_table` and volume-pricing helpers on the product template. Minimum-quantity checks run on the product page, in the cart, at RFQ confirmation and at order confirmation (a backend warning), with an extra minimum for decorations. Price sorting and price hiding on the shop and search pages are configurable.

### 5. Customer-exclusive catalog: "My Products", brands and category access
- **Need:** some products exist only for a given customer, and a customer's child accounts must see the parent's products. Brands have their own storefronts. Each B2B account sees only the categories it's allowed.
- **How:**
  - a "My Products" page and search, where **Open** products are visible to everyone and **Exclusive** ones only to customers listed in price-list rules, with a constraint that stops an Open product from keeping assigned customers;
  - brand shop pages and brand ↔ customer links;
  - eCommerce categories managed per commercial partner, with a 403 route for categories not assigned to that partner.

### 6. B2B checkout and customer portal
- **Checkout:**
  - PO reference on payment, a hidden wire-transfer memo, and paying a quote through a secure link without logging in;
  - delivery methods available per partner, with the payment amount kept in step with the delivery choice;
  - **store pickup**, which skips the required shipping fields;
  - child contacts restricted to their parent's addresses.
- **Portal:**
  - "My RFQs" with search by sequence and the decoration lines shown;
  - sales-order columns for delivery date, invoices, product thumbnails and PO ref;
  - the salesperson's full contact details;
  - a customer-statement page;
  - stock availability by color and size in a pop-up;
  - an "owned stock" portal page for stock held at the customer's preferred location.
- **Images:** the product page shows images for every variant, synced to the selected color and without duplicates.

### 7. Order notification routing
- **Need:** every website order or RFQ must reach the customer and the right internal people, reliably.
- **How:**
  - "Notification Users" on the customer: the first one goes in To and the rest in Cc;
  - the salesperson is always included, and when nobody is set the website sales team is the fallback;
  - the sender is the company address, and duplicate To/Cc addresses are removed;
  - PDF quotes and orders are attached;
  - mails are sent **after the database transaction commits**, and failed mails are queued again;
  - a copy of each mail stays in the order's chatter, and changes to the recipient list are logged;
  - customer templates are separate for RFQs and orders.

### 8. Accounts for groups of companies: cross-company portal switching
- **Need:** a buyer who orders for several related companies shouldn't need one login per company.
- **How:** I designed and built a "Group of Companies" module:
  - linked customer companies form a group, and each contact automatically gets a **twin contact and portal user** under each sibling company;
  - profile fields sync one way, from the primary contact to its twins;
  - a **one-click company switch** swaps the session user through a single-use token, with no second password;
  - mail routing makes sure no email goes to a twin's generated address;
  - twins are hidden from the Contacts list by default, followers are de-duplicated, and twin creation is logged;
  - an access-grant wizard, a lock on twin accounts, and one access email instead of one welcome email per twin.

### 9. Sign-up and access control
- A **Register Access** mode on the login page: a visitor requests access, and an internal user approves it by linking them to a company and granting portal access, with its own approval group.
- A custom sign-up form with address fields, countries and states configurable in settings, and reCAPTCHA. The salesperson is notified of new users, sign-up token errors are fixed, and existing contacts are not turned into companies by accident.

## Hard problems solved
- **Quantity-dependent pricing that stays consistent** across the product page, the cart, the RFQ, the backend sale order and the portal. Every place reads the same order-wide quantity and the same price-list choice, so prices don't drift.
- **Reliable email from a web checkout:** sending mail inside the request transaction lost mails whenever the transaction failed later. Sending after commit, queuing again on failure, and recording the mail in the chatter fixed it.
- **Identity across companies without weakening security:** a session switch through a single-use token, twin accounts that can't be logged into directly, and one-way data sync.

**Skills:** Odoo 18 website_sale and portal customisation · custom pricing engines · JSON-RPC frontend widgets · B2B access control (record visibility, portal users) · mail/report pipelines · multi-company partner models · Odoo.sh deployment
