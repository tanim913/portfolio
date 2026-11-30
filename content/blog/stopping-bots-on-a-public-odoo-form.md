---
title: Stopping bots on a public Odoo form, for good
date: 2026-11-30
summary: Bots were abusing a US museum's donation pages and checkout on Odoo 17. Hiding the form wasn't enough; this is how I closed the route on the server, moved to reCAPTCHA v3 and capped payment attempts.
tags: Odoo 17, security, bots, reCAPTCHA, controllers
origin: office
project: museum-website-security-hardening
---

In September 2026 I worked on the Odoo 17 website of a US museum: donations, memberships, events and education programmes. The job started with a simple report. Bots were submitting the public donation forms, and every submission created records in Odoo: contacts, draft orders, noise for the staff to clean up.

The fix that looks obvious is to remove the form from the page. It isn't enough, and finding out why was the most useful part of the work.

## Why hiding the form doesn't stop a bot

A bot doesn't fill in your form. It sends the HTTP request your form would have sent. Typically someone looked at the page source once, copied the form's action URL and field names, and from then on the bot just posts to that URL. Whether the page still shows the form makes no difference to it.

So the real question was: which server routes accept these submissions, and what do they do with a request that comes from nowhere? In this case, the donation landing pages had their own form, and its submissions went into a controller that the normal donation flow also used. Simply deleting the controller would have broken real donations, too.

## Step one: make the page read-only

I first locked down the abused route, and then went further and retired the public donation landing pages completely. Each one became a read-only page that presents the cause and links to the donation category of the online shop, where giving goes through the normal eCommerce checkout. The landing page exposes no form and no place to post to.

## Step two: reject the replay on the server

The bots still had the old request memorised. The shared controller needed a way to tell those requests apart from real ones. Here the old markup helped: the landing-page form sent a couple of fields that only ever existed on those pages. A real donation from the shop never carries them. A request that does carry them can only be a replay of a form that no longer exists.

So the controller checks for those fields first and refuses the request before it writes anything. In outline, with generic names:

```python
# Fields that only ever existed on the retired landing-page form.
RETIRED_FORM_FIELDS = ("landing_form_id", "landing_form_ref")

def _reject_retired_form(self, kw):
    """A POST carrying the retired form's fields is a replay; drop it."""
    if any(kw.get(field) for field in RETIRED_FORM_FIELDS):
        _logger.warning("Blocked retired donation form submit from %s",
                        request.httprequest.remote_addr)
        raise ValidationError(_("This donation form is no longer available."))
```

The check runs before any contact or order is created, so a blocked request leaves no trace in the database except a log line. The log line matters too: it shows whether the bots are still trying.

## Step three: one CAPTCHA, the built-in one

The site had a custom reCAPTCHA v2 module, the "I'm not a robot" checkbox kind. Odoo 17 has reCAPTCHA v3 built in. v3 doesn't ask the visitor to do anything; it scores the request in the background, and the server decides.

Two CAPTCHA systems side by side meant two sets of templates and tokens to keep in step. I moved the site to Odoo's built-in v3, then made sure the token was actually sent from the forms that bots could reach: the checkout address step and event registration. Then I removed the old module completely, along with its leftovers in the donation and membership templates.

## Step four: count what the access check doesn't

The biggest number in this job came from the event checkout: a bot hit the payment step of one order 14,355 times in 27 hours.

The existing checks verified access: is this your order, is the token right? They didn't ask how often. Odoo core has no limit on payment attempts per order either, so a valid token could be replayed forever. I added one:

- a cap on payment attempts per order, 5 by default;
- stored as a system parameter, so staff can change it, or set it to 0 to switch it off, without a deploy;
- checked after the access check, so nobody can learn an order's attempt count without a valid token;
- checked before the "already paid" check and anything expensive, so a flood is rejected cheaply;
- each refusal logged with the order and the address it came from.

A real customer who fails a payment a few times sees a message asking them to contact the museum, instead of an endless loop.

## Closing the other doors while I was there

Bots are rarely the only problem on a site that has one. The same pass fixed:

- membership portal routes that didn't check the record belonged to the visitor;
- event ticket downloads, which now go only through Odoo's core download with an access hash;
- access rules on donation and education records, now limited to internal users;
- frontend scripts that loaded on pages that didn't use them.

## What I'd tell another developer

- Removing a form from a page doesn't remove the endpoint. Find the route the form posted to and decide what it does with a request from nowhere.
- Look for fields that only an old form sent. They let a shared controller reject replays without breaking the real flow.
- Rate limits belong on actions, not only on logins. "Valid but repeated thousands of times" is an attack too.
- Make limits configurable and logged, so the people running the site can tune them and see them work.
