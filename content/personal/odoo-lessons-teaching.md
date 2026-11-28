# Odoo 19 Developer Course at Ntech Academy (teaching)

**What it is:** I teach Odoo 19 development at **Ntech Academy** to a cohort (Batch 2) that includes many people new to programming. I designed the course myself:
- a lecture sheet for each module, which I project in class and students re-read on their own afterwards;
- every topic tied to real code that runs;
- a working Odoo module that grows from lecture to lecture.

| | |
|---|---|
| Role | Instructor and course author |
| When | Aug 2026 – ongoing |
| Live | https://odoo-lessons.tanim-aziz913.workers.dev (password-protected, for enrolled students only) |
| Stack | HTML, CSS and JS lecture pages; Odoo 19 course modules (Python, XML, Owl JS); an encrypted static site on Cloudflare Workers |
| Code | github.com/tanim913/odoo_lessons (private) |

## What I taught: one lecture sheet per module
Seven sheets are published so far.

| Module | Topics |
|---|---|
| **0. Python Foundation Series** (prerequisite) | The REPL and script files, data types, operators, strings, control flow, loops, functions, lists, tuples and comprehensions, dictionaries and sets, exceptions, modules, file handling, and the basics of connecting to a database. Then classes and OOP: attributes, methods, inheritance, special methods and decorators. It ends with a bridge to Odoo: "a model is a class". |
| **1. The Odoo Roadmap** | Installing Odoo 19 cleanly on Ubuntu: PostgreSQL with its own database user, the Python packages, the first run, and removing it again. What ERP and Odoo are; apps and modules; Community vs Enterprise and licensing; the interface; developer mode; installing, updating and removing apps; the master password and how to reset it. |
| **5. XML Structure and QWeb** | View types, view inheritance and XPath, QWeb templates and dynamic rendering, and ORM business methods, with a hands-on lab that builds complete views. |
| **6. Website Development** | Website module structure, controllers, QWeb website templates, and portal views and their security, with a hands-on job-application flow. |
| **7. Inheritance and APIs** | Inheriting models, extending business logic, computed and stored fields, calling an external API from Python, and Odoo's own external API, with a hands-on ISBN validator that looks up a book's title online. |
| **8. The Odoo Web Framework (Owl)** | Where the JavaScript runs, asset bundles, the module system, Owl components, reactivity, lifecycle hooks, the registry, services, custom field widgets, extending vs patching, and a systray component of our own. On the website side: Interactions (the Odoo 19 pattern) compared with publicWidget (the old way), with a datepicker built both ways as the hands-on. |
| **11. Reporting: PDF and Excel** | How Odoo makes a PDF; report actions; QWeb PDF templates; headers, footers and page numbers; extending Odoo's own reports; report models that prepare the data; XLSX reports; and debugging reports, with a candidate summary report as the hands-on. |

## How I built the course
- **One running example:** a "quality control" module that grows lecture by lecture. It covers:
  - quality checks on stock transfers;
  - a product extension with an ISBN lookup;
  - a job-application model with portal pages and an application flow;
  - PDF reports: a quality check, a candidate summary, and an inherited invoice;
  - an Excel export;
  - demo data, plus security groups and record rules.

  Students see every concept in code that runs.
- **"Real code or no code":** every sample either runs or is quoted from a real file in the course module or the Odoo 19 source. There is no pseudo-code.
- **An instructor mode:** press T on the newer sheets (modules 0, 1, 8 and 11) to open a script for each topic: what to say, what to draw, what to ask, the mistake students usually make, and how long to spend. Someone who didn't write the sheet can still teach from it.
- **Protected publishing:** a build script encrypts every lecture page with the course password and deploys the site to Cloudflare. Visitors see only an unlock form, the lecture text is never in the page source, and the course code downloads only after unlocking. Light and dark themes are included.

## Workshop: AI integration in Odoo, with an AI inventory assistant (Sep 2026)
I ran a workshop at Ntech Academy to show students what AI integration in Odoo can do and how to build it safely. For it I built this module and presented it live. It is about 700 lines of Python and JavaScript and covers most of what a junior Odoo developer needs to know.
- **Open source:** https://github.com/tanim913/odoo-ai-inventory-assistant (LGPL-3). It's a public, renamed copy that installs alongside Odoo Enterprise, with setup steps for open models.
- **Open models, no lock-in:** it talks to any OpenAI-compatible endpoint, so it runs on open-source models (hosted through providers such as Groq or OpenRouter, or on a local Ollama server) as easily as on a commercial API. The model and endpoint are set in Odoo Settings, and a "Test connection" button reports the real error when something fails.
- **The demo:**
  - you ask a product a question in plain English, such as "should I reorder this chair?";
  - the answer comes from the database, here "75 days of stock left";
  - the key number is written into a real Odoo field, where it can be filtered, grouped and reported on.
- **How it works: route, run, render.**
  - **Route:** an LLM sees only the question and picks one of six tools: stock on hand, forecast, sales volume, inventory value, reorder advice, or warehouse breakdown.
  - **Run:** the tool queries the database through the normal ORM, under the user's own access rights and without `sudo`.
  - **Render:** the answer becomes an escaped HTML card and is logged.

  The model never sees business data, so it can't make up a stock level. When there's no API key, a keyword router takes the LLM's place, so the demo also works offline.
- **A map for students:** each Odoo concept points to the file that shows it:
  - model inheritance;
  - a new model with access rights and record rules;
  - an abstract model used as a service;
  - grouped reads;
  - the stock API;
  - settings parameters;
  - a JSON-RPC controller with access checks;
  - an Owl field widget;
  - XSS-safe escaping;
  - unit tests and a browser tour (14 tests plus the tour, all passing on Odoo 19; they cover the router, every tool, HTML escaping, and what a user without inventory or sales access may see).
- **Presenter material:** a minute-by-minute script for a 12-minute live demo in **English and Bangla**, a user guide, and notes on the demo data.

**Skills shown:** teaching and curriculum design · explaining hard ideas to beginners · Odoo 19 back end and front end · designing LLM tool-calling safely · technical writing in English and Bangla · secure static publishing
