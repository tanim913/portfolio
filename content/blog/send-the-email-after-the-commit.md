---
title: Why my checkout emails were crashing the checkout
date: 2026-11-30
summary: Sending mail inside an Odoo request held a database row lock for the whole SMTP round trip. Moving delivery after the commit fixed the crashes and the ghost emails.
tags: Odoo 18, Python, PostgreSQL, email, transactions
origin: office
project: branded-merchandise-b2b-commerce
---

On a B2B shop I built for a distributor of custom-branded merchandise, every order placed on the website sends two emails, one to the customer and one to the sales team, each with a PDF of the order attached. Quote requests do the same. It is the kind of feature you write in an afternoon and forget about.

Then checkouts started failing now and then, always with the same line in the log:

```
could not serialize access due to concurrent update
```

The emails were the cause. The fix was a small pattern I now use everywhere: create the mail inside the transaction, and deliver it after the commit.

## Two requests writing the same order

When a customer pays on the website, two requests hit the server at almost the same moment. One processes the payment provider's result, which confirms the order. The other is the customer's browser landing on the confirmation page, which reads and updates the same order. Both are normal Odoo flows, and both write to the same `sale_order` row.

My notification code ran inside the first request. In order, it:

1. wrote a flag on the order ("notification sent"),
2. rendered the PDF,
3. worked out who should receive what,
4. talked to the mail server over SMTP.

The first write takes a row lock in PostgreSQL, and the lock lasts until the transaction ends. Here the transaction did not end until the SMTP round trip was done. Rendering a PDF and talking to a mail server can take seconds, and for all of that time the order row stayed locked.

Odoo runs its transactions at the `REPEATABLE READ` isolation level. At that level, when a second transaction tries to update a row that another transaction changed and committed after the second one started, PostgreSQL refuses with exactly that serialization error. The longer my code held the lock, the more often the two requests collided.

## How a broad exception handler blocked Odoo's retry

Odoo expects serialization errors. When one reaches the top of a request, Odoo rolls the transaction back and replays the whole request, a few times if needed, and the user usually never notices.

The checkout code had broad `try/except Exception` blocks so that a failing email would never break an order. The concurrency error is an exception too, so those blocks caught it. That stopped Odoo from retrying and left the database cursor in an aborted state, so the next statement in the same request failed. That failure was the crash the customer saw.

The emails had a second problem. A mail sent inside the transaction leaves the server before the transaction commits. If the transaction then rolls back, because of a serialization error or anything else, the customer already has an email about something the database never kept. When Odoo retries the request, the email goes out a second time.

## Creating the mail in the transaction, sending it after the commit

First, I moved the slow work ahead of the first write. The PDF is rendered and the recipients are resolved while nothing on the order is locked.

Second, one cheap write claims the notification. The "sent" flag is set on its own, before anything else is written. If two requests race, they collide on this tiny statement. The loser gets a serialization error, Odoo retries it, and the retry sees the flag and does nothing. The flag prevents duplicates without holding a lock for seconds.

Third, the mail record is created in the transaction but sent after the commit. Odoo's cursor has a `postcommit` hook: functions registered on it run only once the transaction has committed, and never if it rolls back. Here is the idea with generic names:

```python
import logging
import threading

from odoo import SUPERUSER_ID, api, models
from odoo.modules.registry import Registry

_logger = logging.getLogger(__name__)


class SaleOrder(models.Model):
    _inherit = "sale.order"

    def _send_mails_after_commit(self, mails):
        mail_ids = mails.ids
        dbname, context = self.env.cr.dbname, dict(self.env.context)

        # Tests run in one transaction that is never committed: send inline there.
        if getattr(threading.current_thread(), "testing", False):
            self.env["mail.mail"].browse(mail_ids).send()
            return

        @self.env.cr.postcommit.add
        def deliver():
            # Runs after the response is committed, so it must never raise.
            try:
                with Registry(dbname).cursor() as cr:
                    env = api.Environment(cr, SUPERUSER_ID, context)
                    env["mail.mail"].browse(mail_ids).exists().send()
            except Exception:
                _logger.exception("Sending mails %s failed after commit", mail_ids)
            try:
                with Registry(dbname).cursor() as cr:
                    env = api.Environment(cr, SUPERUSER_ID, context)
                    failed = env["mail.mail"].browse(mail_ids).exists().filtered(
                        lambda m: m.state == "exception")
                    # Hand failures back to the mail queue's scheduled job.
                    failed.write({"state": "outgoing", "failure_reason": False})
            except Exception:
                _logger.exception("Could not requeue mails %s", mail_ids)
```

Odoo core sends mail after commit the same way in `mail.mail`, and I modelled this on it. A few details matter:

- The post-commit function opens new cursors, because the request's cursor is finished by then.
- Sending and requeueing use separate cursors on purpose. If the send hits a database error, its transaction is aborted, and the requeue still has to be able to write.
- Nothing in there may raise. The HTTP response has already gone out, so there is nobody to show an error to; log it loudly instead.
- A failed mail is set back to `outgoing`, so the mail queue's scheduled job tries it again later and the email is not lost.

Fourth, the broad `except Exception` blocks stayed, but each one now re-raises PostgreSQL's concurrency errors before the catch-all:

```python
import psycopg2

try:
    order._notify_checkout()
except (psycopg2.OperationalError, psycopg2.IntegrityError):
    raise  # let Odoo roll back and replay the request
except Exception:
    _logger.exception("Checkout notification failed")
```

## Keeping sent mails visible on the order

Once mail goes out later, people need an easy way to see what was sent. Odoo hides a sent mail's message from the order's chatter by default, so I keep each website notification as a visible message on the order. Customer copies show in the portal. Team copies are marked internal, so customers never see them. Anyone opening the order can see what went out and when.

To hide the team copy from the portal, you can post it as a log note or keep it a normal comment marked internal. Both hide it from portal users, but a log note also makes the backend chatter draw it as a note instead of a mail. Marking it internal keeps the team copy looking like the customer mail next to it.

## What changed after the fix

The order row is now locked for milliseconds instead of seconds, so the payment and confirmation requests rarely collide. When they still do, the error reaches Odoo, which retries the request instead of crashing the checkout. A transaction that rolls back can no longer send an email, a retried request doesn't send a second one, and failed sends go back to the queue.

## What I'd tell another developer

- Don't do network I/O while holding a row lock. SMTP, HTTP calls to a payment or shipping API and file uploads should happen before your first write or after the commit.
- Side effects you can't undo, such as an email, a webhook or an SMS, belong after the commit. If your transaction can roll back, send them from a post-commit hook.
- A broad `except Exception` can switch off your framework's retry. In Odoo, serialization errors are how concurrent requests get replayed, so re-raise them before any catch-all.
- An early, single-flag write works as a claim. It turns a race into a fast collision that Odoo can retry, instead of a duplicate email.
