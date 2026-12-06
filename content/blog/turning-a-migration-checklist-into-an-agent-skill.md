---
title: Turning my Odoo migration checklist into an agent skill
date: 2026-12-06
summary: How I turned the breaking changes from Odoo 14 to 20 into a scanner, an import check and browser smoke tests that an AI coding agent runs, and why silent failures got their own severity.
tags: Odoo 20, Python, static analysis, AI agents, testing
origin: personal
project: odoo-migrate-to-20
---

In 2026 I migrated several client systems to Odoo 20: a healthcare platform from 17, a real-estate module from 18, and a social-marketing module from 16. Each time I ran the same checks in roughly the same order.

An AI coding agent is fast at the mechanical part of a migration. What it needs is a clear test for when the work is done. "It installs" is a bad test. One real 16 to 19 eCommerce migration recorded in the skill's notes had dropped 3 of 5 JavaScript files from the manifest and commented out template overrides to get the module to install. It installed, and those features were gone.

So I turned my checklist into a skill an agent can run: [odoo-migrate-to-20](https://github.com/tanim913/odoo-migrate-to-20). Below are the parts of its design I'd reuse in any migration tool.

## Install errors are the easy ones

When a module fails to install on a new Odoo version, it tells you. The traceback names the file. Those errors are annoying but cheap.

The expensive ones say nothing. On Odoo 20 a few old patterns still load without an error and just stop doing their job:

- `t-esc` in a server-side QWeb template renders nothing. The page loads with blanks where the values were.
- `_sql_constraints` on a model is ignored, so a uniqueness rule you relied on is gone.
- `name_get` is never called anymore, so records show a default name instead of yours.
- An override written with an old method signature only crashes when that code path runs, which may be the first time a customer clicks a button.

An agent that loops "install, fix the traceback, install again" will never see any of these. That pushed the whole design in one direction: silent failures had to count as failures.

## Severities that mean something

The scanner, [`scripts/scan.py`](https://github.com/tanim913/odoo-migrate-to-20/blob/main/scripts/scan.py), sorts every finding into four levels. From its docstring:

```python
"""
Severity:
    BLOCKER  install/import fails, or code throws on load
    SILENT   installs but renders nothing / override never called / constraint dropped
    RUNTIME  fails when the code path runs
    WARN     deprecated, works in 20 with a warning, or cosmetic

Exit code: 1 if any BLOCKER or SILENT finding remains, else 0.
"""
```

The exit code is the important line. A SILENT finding fails the scan exactly like a BLOCKER does. An agent that wants a clean exit has to fix the blank template, not only the crash.

Each rule is one tuple: an id, an area, a severity, the file kinds it applies to, whether it looks inside `static/` or outside it, a regular expression, a message, the reference page that explains the fix, and which tool can fix it automatically. Two real rules:

```python
("sql-constraints", "python", "SILENT", [PY], "any", r"_sql_constraints\s*=",
 "_sql_constraints ignored -> models.Constraint/Index", "python-orm.md", "upgrade_code 18.1"),
("qweb-tesc", "qweb", "SILENT", [XML], "server", r"\bt-esc\s*=",
 "t-esc renders NOTHING in 20 -> t-out", "qweb-reports-mail.md", "scan.py --fix-tesc"),
```

The `where` column matters. `t-esc` in a server template is SILENT, while the same attribute in an Owl template under `static/` is a different rule with a different fix. A plain grep can't tell those apart.

There are more than a hundred rules now, grouped by area: manifest, Python and ORM, views, QWeb, Owl, website Interactions, eCommerce, security and tests.

## Regex is not enough for imports

Some breakage can't be found by pattern. A module imports a helper from `odoo.addons.something`, and in Odoo 20 that helper moved or was removed. The only reliable check is to ask the real Odoo 20 source.

So the scanner collects every Odoo import in the module and tries each one with the Odoo 20 Python environment, against the real Odoo 20 source. One case surprised me enough that it got its own message. Old modules often wrap an optional import in `try/except ImportError`. On 20, when the name is gone, that import never fails loudly. The `except` branch runs every time, and the feature behind it is switched off for good:

```python
if is_guarded and status in ("nomodule", "noname"):
    sev, msg = "SILENT", (f"'{full}' does not exist in Odoo 20 and the import is inside try/except ImportError: "
                          "on 20 the except branch always runs, so the feature is silently off. Import the new name")
```

A second checker, [`registry_check.py`](https://github.com/tanim913/odoo-migrate-to-20/blob/main/scripts/registry_check.py), runs inside an Odoo shell after install, with the real model registry loaded. It looks for two things. One is a field whose compute method no longer exists. The other is a method that calls `super()` when nothing later in the model's class chain defines that method anymore. That second case is an override of a hook Odoo renamed: Odoo never calls it, and if anything did, its `super()` would raise. Using the real class chain means it doesn't confuse two models that happen to have a method with the same name.

## Proof in a browser

A clean scan still doesn't mean the module works. The last step installs it on a throwaway database and runs browser tests in headless Chrome.

[`smoke_test.py`](https://github.com/tanim913/odoo-migrate-to-20/blob/main/scripts/smoke_test.py) generates a small test module next to the migrated one. For every app menu the module adds, it runs Odoo's own clickbot, which opens every menu, view and filter. It opens every website page the module creates, as a visitor and as an admin. Then it runs flow tours for the module's key flows: fill a form, save, add to cart. Any error in the browser console fails the test. The generated module lives in a temp folder and never ships with the migrated code.

One lesson here changed how I read test output. Odoo skips its browser tests, without failing them, when Chrome or the `websocket-client` package is missing. So "0 failed" can mean "0 ran". The skill has a `doctor.sh` that checks the machine first, and its notes tell the agent to look in the log for the line where the browser actually opened.

## A file of lessons that becomes rules

The skill has a reference library, one page per area, and one page called `lessons-learned.md`. After each real migration I add a dated entry: what went wrong, the rule that prevents it, and how it was found. The page's own instructions say that if `scan.py` could have caught it, a rule goes into the scanner too.

The real-estate migration added several that way. Odoo 20 dropped the `msg_vals` argument from a mail hook, so an override with the old signature crashed every chatter post. The scanner now compares every override of a core method with its Odoo 20 signature. The same migration found renamed external ids, like the default website record moving modules, so the scanner now checks every external id a module refers to.

## What I'd tell another developer

Give silent failures their own severity and make them fail the run. Anything an agent can ignore, it will.

Check against the real target, not a list. A table of renamed imports goes stale. Importing each name against the installed new version is always current.

Make "done" something a machine can prove: install, click through everything, run the key flows, and fail on any console error. Then check that the tests really ran.

Every bug you fix by hand should end up as a rule. That's how the tool gets better after each migration.
