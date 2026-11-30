---
title: One price on every screen, and the two bugs that broke it
date: 2026-11-30
summary: Quantity-based B2B pricing has to match on the product page, cart, quote, backend order and portal. Two small bugs broke that in different ways, and both had the same fix.
tags: Odoo 18, Python, pricing, eCommerce, pricelists
origin: office
project: branded-merchandise-b2b-commerce
---

On a B2B shop I built for a distributor of custom-branded merchandise, the price of a product depends on how many you buy. Order 50 mugs and you pay one unit price; order 500 and you pay less. On top of that, every logo decoration (a print, an embroidery) has its own price matrix by quantity band, colour count, stitch count, size or position, plus setup charges and rounding rules.

A customer sees that price in at least five places: the volume table on the product page, the cart, the quote request, the sale order in the backend, and the order in their customer portal. If any two of them disagree, the customer stops trusting all of them, and the sales team has to explain why the quote doesn't match the website.

Over about 18 months of change requests, most of my pricing work came down to one rule: every screen must ask the same question with the same two inputs. Which quantity is this price for? Which price list applies to this customer? Two bugs show what happens when one screen answers either question differently.

## Bug one: the quantity that counted everything

Decoration prices are banded by quantity, and the client wanted the band chosen by the total quantity of that product across the whole order. If a customer splits 300 shirts into three lines of 100 (three sizes, say), they should get the 300 price on all three lines, not the 100 price.

The decoration line worked that out by summing quantities on the order. The first version summed every line:

```python
current_qty = sum(line.product_uom_qty for line in self.order_id.order_line)
```

That's right for an order with one product. Add 200 pens to the same order and the shirt decoration suddenly jumps to the 500 band, cheaper than it should be, because the pens were counted as shirts. Nothing crashes, and the number looks plausible, which is what makes this kind of bug dangerous. It showed up as a pricing complaint, not as an error.

The fix was one condition: count only the lines for the same product template as the decorated line.

```python
current_qty = sum(
    line.product_uom_qty
    for line in self.order_id.order_line
    if line.product_id.product_tmpl_id == self.decorated_line_id.product_tmpl_id
)
```

"The total quantity of this product in the order" is a business rule, and here one place had its own copy of it with a slightly different meaning. Every screen that shows a price needs exactly the same answer to that question, and a copy that drifts gives a different price without any error.

## Bug two: the price list the website swapped out

The second input is the price list. In this shop, many customers have their own price list, set on their contact record by the sales team. The backend uses it for every quote. The website, though, decided for itself which price lists it may show.

An earlier customization in the project had narrowed the website's rule: a price list was offered only if it was linked to that website and marked "selectable". The customers' private price lists were neither, because they were never meant to be picked from a menu. So when a logged-in customer visited the shop, the website quietly decided their own price list wasn't allowed, and Odoo fell back to a general one. The website showed one price, and the quote the sales team made in the backend showed another, for the same customer and the same product.

The fix teaches Odoo one more rule: a price list is also available on the website if it is the one saved on the logged-in customer.

```python
# illustration: allow the customer's own price list alongside the selectable ones
def _is_available_on_website(self, website):
    own = website._customer_own_pricelist() if website else self.browse()
    return self.active and (
        self == own or (self.website_id == website and self.selectable)
    )
```

Writing that helper had one trap. The obvious field to read is the customer's `property_product_pricelist`. On the website, though, Odoo computes that field by calling the same availability check I was changing. Reading it there would call itself, and even without the recursion it already holds the fallback, not the customer's real choice. The value the sales team saved lives in `specific_property_product_pricelist`, so that is the one to read:

```python
# illustration: read the stored choice, not the computed property
def _customer_own_pricelist(self):
    if self.env.user._is_public():
        return self.env["product.pricelist"]  # visitors keep the normal website lists
    customer = self.env.user.partner_id.sudo().with_company(self.company_id)
    return customer.specific_property_product_pricelist
```

Public visitors get no customer price list, so they still see the normal website price lists. The same rule was added where the website filters its list of available price lists, so both paths agree.

## Why the two bugs have the same fix

The two bugs look unrelated, one in decoration maths and one in price list selection. Both came from the same thing: one screen computed an input for itself instead of using the same source as the others.

So the goal for the pricing code became structural: every place that shows a price reads the same order-wide quantity and the same price-list choice. The website now follows the same price-list rule as the backend instead of a narrower one of its own. Rounding rules got the same treatment, kept separate for fixed and variable prices, because rounding is the third place where two screens can drift by a cent and start an argument.

When a pricing complaint comes in now, the first question is not "which formula is wrong?" but "which screen is asking a different question?".

## What I'd tell another developer

- For any price that appears on more than one screen, write down its inputs (quantity, price list, currency, date) and make every screen get them from the same function.
- Watch for sums over a whole order. Ask what the sum is supposed to count, and filter for exactly that.
- When code quietly falls back to a default, like the website's price list here, check whether the fallback matches what the rest of the business expects.
- Before reading a computed field inside code that the field's own computation calls, check where its value comes from. In Odoo, the stored value behind a computed property often has its own field.
