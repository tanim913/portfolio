---
title: Reading my first Odoo module four years later
date: 2026-12-23
summary: I built a blood donor register in four days for my trainee assessment. Read again now, one line freezes the date, two rules disagree, and one field can block every new contact.
tags: Odoo, Python, ORM, computed fields, learning
origin: personal
project: blood-donor
---

In December 2022 I was a trainee at Bista Solutions, and the last part of our assessment was to build an Odoo module of our own. I made a register of blood donors: who they are, their blood group, where they can travel, when they last gave blood, and whether they can give again. The git history says it took me from the 3rd to the 6th of December. It was approved, I passed the assessment, and the module still has a special place for me.

The code is public in [blood_donor](https://github.com/tanim913/blood_donor). I read it again for this post the way I'd review a trainee's work. Here is what I'd write in the margins. Several of these mistakes are easy to make in Odoo, and all of them look fine in a demo.

## The date that stops moving

The module shows how many days ago someone donated. For that it needs today's date, and I wrote this in the class body:

```python
class BloodDonor(models.Model):
    _name = "blood.donor"

    last_donated = fields.Date(string="Last Donated")
    today = fields.Date.today()
```

It looks like a field, sitting among the other fields. It isn't one. `fields.Date.today()` is an ordinary function that returns a date, and Python runs a class body once, when the module is loaded. So `today` is the day the server started, and it stays that day until someone restarts it.

While you develop, you restart Odoo all the time, so the value looks right. On a server that has been up for three weeks, every "days ago" would be three weeks short, and a donor who could give blood again would be shown as not ready.

The same trap exists with field defaults. `default=fields.Date.today()` fixes the date at startup, and `default=fields.Date.today`, without the brackets, passes the function so Odoo can call it each time.

## Values that only exist if someone types them

I worked out age, body mass index, days since donation and eligibility with `@api.onchange` methods. An onchange runs in the form while a person is editing. It's a convenience for whoever is typing.

If the records arrive through a CSV import or from other code, nobody is typing. None of those methods run, and the fields are saved empty or zero.

There is a second problem even with careful typing. Eligibility was stored as the text "Yes" or "No". A donor saved as "No" today stays "No" in four months, because time passing doesn't trigger anything. The search view lets staff group donors by that field, so the list they would rely on is the one that goes stale.

My first thought now would be a stored computed field, and that has the same flaw. Odoo recalculates a stored field when a field it depends on changes, and "today" is not a field. What works is to store a date that never goes out of date, and compare it at the moment someone asks:

```python
next_donation_date = fields.Date(compute="_compute_next_donation_date", store=True)

@api.depends("last_donated")
def _compute_next_donation_date(self):
    for donor in self:
        donor.next_donation_date = (
            fields.Date.add(donor.last_donated, days=121) if donor.last_donated else False
        )
```

A search filter can then ask for donors whose `next_donation_date` is today or earlier. It is right every morning without any scheduled job, and it works for imported records too.

## Two answers to one question

The module decides eligibility in two places. The stored field asks for more than 120 days since the last donation. A button on the form, "Check Eligibility", asks for at least 4 full months.

Those sound the same, and usually they are. Take a donor who gave blood on 1 October and comes back on 31 January. That's 122 days, so the field says yes. It's also 3 months and 30 days, so the button says no. Both are on the same screen.

The history shows I wrote them a day apart. Now I'd have one method that returns the answer, and both the field and the button would call it.

The button has another oddity. To show its result it raises a `UserError` in both cases, so the good news "Eligible for donating blood" arrives in an error dialog.

## A required field for everyone in the database

This one would have caused real trouble. I extended Odoo's contact model, `res.partner`, to add a blood group, and made it compulsory on creation:

```python
class ResPartner(models.Model):
    _inherit = "res.partner"

    @api.model
    def create(self, values):
        if not values.get("blood_group"):
            raise UserError("Blood group field is Empty!")
        return super().create(values)
```

That makes sense for donors. But `res.partner` holds every customer, vendor and company in the system, and Odoo creates one behind the scenes for each new user as well. Install this module next to Sales, and nobody can add a customer without knowing their blood type.

When you inherit a shared model, your rule applies to every other app that uses it. If a rule is only for donors, it belongs on the donor model, or behind a condition that says "this contact is a donor".

## Who can read the donors

The access file gives read, write, create and delete rights on every model, and the group column is empty. That looks like "no special group needed". In Odoo it means every user, including portal users and visitors who aren't logged in.

In 2023 I added a public web page listing blood receivers. It reads the records with `sudo()`, which skips access rules, and prints the names of the donors. With real donors it would publish the names of people in a medical register to anyone who found the address.

These two mistakes hid each other. The page would have worked without `sudo()` because the access file was already open, so there was never an access error to make me think about it.

## What the assessment got right

The module has related models, a many-to-many field for symptoms, custom `create` and `write` methods, a printed report, search filters and menus. It's one small thing that works from end to end, and to build it I had to see how the parts of Odoo connect. I teach Odoo now, and I still think that's the best first project: small enough to finish, and about something you can explain to your family.

Most of these faults stay hidden when one careful person clicks through the donor form on a server that was just restarted, and that is how a demo goes.

## What I'd tell another developer

- Test with an import as well as the form. Anything that relies on `onchange` will show itself in the first ten rows.
- If a value depends on today, store the date it changes and compare when you read it.
- Before adding a rule to a shared model such as `res.partner`, list who else creates those records.
- Keep your first module and read it again in a few years. Mine was a better review exercise than anyone else's code would have been.
