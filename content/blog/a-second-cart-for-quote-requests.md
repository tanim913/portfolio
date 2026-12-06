---
title: A second cart for quote requests, next to the shop cart
date: 2026-12-06
summary: How I gave an Odoo 18 shop a separate quote-request cart by reusing sale orders with their own state and session key, and the session bug I fixed in it nearly two years later.
tags: Odoo 18, Python, website_sale, eCommerce, sessions
origin: office
project: branded-merchandise-b2b-commerce
---

On a B2B shop I built for a distributor of custom-branded merchandise, customers buy in two ways. Plain stock items, like a box of blank pens, they order and pay for on the spot. Decorated items are different. A thousand mugs with a two-colour logo on one side need a person to check the artwork and confirm the price before anyone pays. For those, the customer wants to ask for a quote.

The client wanted both on the same product page: an *Add to cart* button and an *Add to RFQ* button (RFQ means request for quotation). A customer might have stock items in the normal cart and a decorated order waiting in the quote list at the same time, and neither should disturb the other.

I built that second cart without forking Odoo's eCommerce module. Here is how, and the session bug I had to fix in it much later.

## Why not a flag on the normal cart

A common first idea is a checkbox on the cart: "this is a quote request". It falls apart quickly. Odoo's website cart is one sale order per session. If a customer has three stock items in it and then wants a quote for mugs, a single flag forces a choice. Either the pens become part of the quote, or the mugs become part of a paid order. The customer wanted two baskets, so the system needed two orders.

The other extreme is a new model for quote requests, with its own lines, prices and portal pages. That means rewriting pricing, taxes, the PDF report and the portal list, all of which Odoo already does well for sale orders. On this project pricing was also the hardest part of the whole system, with decoration price tables that depend on quantity across the whole order. I did not want two copies of that logic.

So I kept the data model Odoo already has. A quote request is a `sale.order`. What makes it different is where it lives in the session, what state it is in, and one boolean.

## Two orders, two session keys

Odoo's `website` model finds the current cart through a session key, `sale_order_id`, with a fallback to the customer's last open website order. I added a parallel method with the same shape and its own key.

Here is a simplified illustration of the idea, with generic names:

```python
class Website(models.Model):
    _inherit = "website"

    def get_quote_order(self, force_create=False):
        SaleOrder = self.env["sale.order"].sudo()
        order = SaleOrder.browse(request.session.get("quote_order_id")).exists()
        if not order and not self.env.user._is_public():
            order = self.env.user.partner_id.last_quote_order_id
        if not order and force_create:
            values = self.with_context(for_quote=True)._prepare_sale_order_values(
                self.env.user.partner_id
            )
            values["is_quote_request"] = True
            order = SaleOrder.create(values)
        if order:
            request.session["quote_order_id"] = order.id
        return order

    def _prepare_sale_order_values(self, partner):
        values = super()._prepare_sale_order_values(partner)
        if self.env.context.get("for_quote"):
            values["state"] = "draft_quote"
        return values
```

The override of `_prepare_sale_order_values` does most of the work. That method is where Odoo decides the price list, fiscal position, salesperson, team and addresses of a new website order. Because the quote order is built by the same method, it gets the same price list the shop cart would get. Every pricing rule and every decoration price table works on both carts without a line of duplicated code.

The two "last order" lookups also have to stay apart. The customer's last shop cart is searched with `is_quote_request = False` and the draft cart state. The last quote cart is searched with `is_quote_request = True` and the draft quote state. Without that filter, logging in would happily load a half-built quote into the shop cart.

## One route, two destinations

The product page posts to Odoo's standard `/shop/cart/update`. Rather than add a second form, the *Add to RFQ* button sends one extra field, and the controller override sends the request to the right cart:

```python
class WebsiteSale(main.WebsiteSale):

    @http.route()
    def cart_update(self, product_id, add_qty=1, set_qty=0, **kwargs):
        if kwargs.get("quote_order"):
            order = request.website.get_quote_order(force_create=True)
            order._quote_cart_update(product_id=int(product_id), add_qty=add_qty, set_qty=set_qty)
            request.session["quote_cart_quantity"] = order.cart_quantity
            return request.redirect("/shop/quote/cart")
        return super().cart_update(product_id, add_qty=add_qty, set_qty=set_qty, **kwargs)
```

The quote cart got its own page, its own JSON route for quantity changes, and its own counter in the navbar, read from its own session key. The normal cart's counter never sees quote lines.

`_quote_cart_update` is close to Odoo's `_cart_update`, with one extra guard at the top: if the order is no longer in the draft quote state, it refuses to change it and clears the session key. Once a customer submits a request, the lines they sent are the lines staff see.

## Submitting moves it out of the cart

Confirming a quote request does three things. It checks the minimum order quantities. It moves the order from the draft quote state to "RFQ in process", which is what the sales team filters on. Then it removes the order from the session, so the next *Add to RFQ* starts a fresh basket. Then the notification emails go out to the customer and the sales team.

From there it is an ordinary sale order. Staff work on it in the backend, and the customer sees it under "My RFQs" in the portal, where a closed request can later be turned into an order. Reports, taxes and portal access all come from Odoo.

## A session that outlived its user

I built the quote cart in February 2025. In December 2026 I fixed a bug in it where one customer's quote request could move to another customer.

Nobody had to share an account for it to happen. Staff on this shop use a "Login as customer" feature to see the site as a particular buyer and help them. Say a staff member logs in as one customer, adds items to the quote cart, then switches to a second customer in the same browser. The browser session still holds `quote_order_id`, and the lookup trusted it. The first customer's order loaded as the second customer's quote cart, and the lookup then moved the order to the second customer as its partner. A request that had already been submitted could be picked up the same way.

The session outlives the account that built the order, and my lookup had not planned for that.

The fix is a small check before the session value is trusted:

```python
def _session_quote_is_reusable(self, order):
    user = self.env.user
    if not order or user._is_public():
        return True
    return order.state == "draft_quote" and order.partner_id.commercial_partner_id in (
        self.partner_id | user.partner_id.commercial_partner_id
    )
```

A quote order from the session is reused only while it is still a draft and it belongs to the same company as the person now logged in. Colleagues at the same company can keep building one shared request. A guest's quote cart is still picked up when the guest logs in, because that is a feature. Anything else is dropped from the session, and the customer gets their own draft or a new one.

It shipped with tests for each case: another company's draft is not reused, a colleague's is, a submitted request is not, and a guest's request is taken over on login.

## What I'd tell another developer

Reuse the record type Odoo already has when the business object behaves like it. A quote request priced, taxed and reported like a sale order should be a sale order. A state and a flag cost far less than a parallel model, and every core improvement reaches both carts.

Build new orders through `_prepare_sale_order_values` instead of a hand-written `create`. That one method keeps price lists, fiscal positions and salespeople the same for every cart on the site.

Anything you keep in the session outlives the user who put it there. If you read an id from the session, check that the record still belongs to the current user and is still in a state they may change. "Login as" and shared browsers both lead to the same bug.

When you write a lookup that finds "the current record", also write the check that decides whether this user may use it. My first version only had the first half.
