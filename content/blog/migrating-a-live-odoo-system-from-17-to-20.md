---
title: Moving a live, regulated Odoo system from 17 to 20 without losing a feature
date: 2026-11-30
summary: How I migrated a US telehealth platform's portal and website across three Odoo versions while production kept changing, and how I proved nothing was lost.
tags: Odoo 20, migration, Owl, testing, Python
origin: office
project: telehealth-pharmacy-platform
---

In October and November 2026 I moved the patient portal and website of a US telehealth and online-pharmacy platform from Odoo 17 to Odoo 20, three major versions in one jump. The system handles prescriptions, refills, subscriptions, appointments and video visits, so every flow had to keep working. The Odoo 17 system also stayed in production the whole time, with other developers still shipping changes to it.

Odoo's release notes already list the API changes, so I'll skip those. This post covers the method: how I cut a migration this size into pieces I could finish, kept up with production while it moved, and proved at the end that nothing was lost.

## Recording a baseline first

Before changing a line, I captured what "working" meant on Odoo 17:

- a reference database on the old version;
- a feature checklist for the website and portal modules, one row per behaviour, several hundred rows in all;
- snapshots of the pages each kind of user sees.

Then each module went into the new repository unchanged, as its own commit, and only after that did I port it:

```
[MIG] my_portal: baseline copy from Odoo 17.0
[MIG] my_portal: port to Odoo 20
```

The diff of the second commit is then exactly the migration. When a reviewer, or I a month later, asks why a line changed, the answer is one `git log -p` away.

## Splitting the work by dependency

Porting everything at once and debugging the result doesn't work at this size. Part 0 was preparation and the Odoo 17 baseline. After that came eleven parts, ordered so that each one depended only on parts already done:

1. base libraries
2. payments
3. appointments
4. the central customisation module everything else builds on
5. messaging and identity
6. the core of the portal
7. the website
8. e-signature and regulated prescription paperwork
9. pharmacy operations
10. the remaining portal and website features
11. integration and handover

Two of the modules came from outside vendors, a payment gateway and an appointment-booking module, and I ported both of them as well.

Every part went through the same loop. First, Odoo's own upgrade scripts rewrote the mechanical changes on a clean tree, and I committed that result separately. Then came the manual porting: Python and ORM API changes, view changes, the new access-rights model, and the frontend. The frontend was the biggest job, because the old JavaScript widgets had to be rewritten as Owl components or as Odoo's newer Interactions. Then tests and browser tours of every flow in the part. Last, a README for the part recorded what was done, what failed on the way, and the exact commands to reproduce the checks.

## Catching up with production

My starting copy of the Odoo 17 code was from late July. By the time the parts were done, other developers had shipped features, fixes and new modules to production.

So I added a catch-up part. I brought the Odoo 17 source up to the production branch, then ported the new changes onto the Odoo 20 code in batches by commit range. Each batch commit names the range it covers, so "is production fully carried over?" can be answered by comparing two commit hashes.

The catch-up also turned up real breakage: code that ran fine on 17 used things Odoo 20 had removed. Those fixes got their own commits, so they didn't disappear inside the batches.

## Proving parity with the same scenarios on both versions

A clean install and a passing test run say little about whether a patient can still refill a prescription. For that I built two reference databases with the same seeded scenario data, one on the current Odoo 17 code and one a fresh Odoo 20 install. Then I ran 42 user scenarios over HTTP on both, each as the right role, whether patient, provider or staff. They covered appointments, prescriptions on the patient and the provider side, shop and checkout, portal and account access, and optional products on prescriptions.

Fifteen scenarios behaved identically on both versions. The other 27 differed, and I had to explain every difference. Most were intended: a security fix, a bug that already existed on 17, or a change in Odoo 20's core behaviour. Eight were real defects. I fixed each one with a test that fails without the fix.

Unit tests of a single module would have missed most of those defects. In one, an appointment booking no longer skipped the checkout page the way it did on 17. In another, a module from the team's branch crashed on every product save, because it called an Odoo 17 core method that no longer exists in 20.

I also compared every page for every role across the two versions. I found 106 differences, explained each one, and saw no server errors on Odoo 20.

## Planning the database upgrade

The production database has to move too, so I wrote the upgrade order down: back up, deal with any modules that are not being migrated, run the standard upgrade for core, then update the custom modules, which runs their migration scripts. Any data that has to change shape gets its own versioned script. Here is a simplified example: switching off old views that the new version replaces, before the module update loads its own.

```python
# my_portal/migrations/20.0.1.0.0/pre-migrate.py
REPLACED = ["portal_layout_old", "portal_my_home_old"]


def migrate(cr, version):
    if not version:  # fresh install, nothing to migrate
        return
    cr.execute(
        """
        UPDATE ir_ui_view v SET active = false
          FROM ir_model_data d
         WHERE d.model = 'ir.ui.view' AND d.res_id = v.id
           AND d.module = 'my_portal' AND d.name = ANY(%s)
        """,
        (REPLACED,),
    )
```

The next step after my handover is a rehearsal of that path on an anonymised copy of production, before it ever runs on the real database.

## Security problems found along the way

A migration makes you read nearly every line of a system, and I fixed what I found:

- cloud credentials embedded in a module's code;
- a run-time code execution tool that I restricted to administrators;
- stored card numbers, which the code no longer saves, plus a migration script that clears the old columns and masks the stored card data;
- payment links that worked without their access token.

## Checking that core was never patched

At the end I checked that the Odoo 17 source, Odoo 20 core and the enterprise code were exactly as they started, with a hash per module and a clean `git status`. A migration that patches core on the side leaves the next upgrade a surprise.

## What I'd tell another developer

- Commit the untouched baseline first, so every later diff is the migration and nothing else.
- Order the work by dependency and finish each part before starting the next. Eleven finished parts are easier to trust than one big branch that stays "90% done" for months.
- Expect production to keep changing. Catch up in batches named by commit range, so you can say exactly how far in sync you are.
- Run the same scenarios on both versions with the same data. Explain every difference, and fix the real ones with a test that fails without the fix.
- Fix the security problems you find on the way. You will rarely read the whole system this closely again.
