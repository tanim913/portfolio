# Blood Donor Management: my first Odoo module

> "This was my first project using Odoo; it has a special place for me."

**What it is:** an Odoo addon that records blood donors and their donations, and works out who can donate again. It was my **assessment project at the end of my trainee period at Bista Solutions** (Aug – Dec 2022).

**The story:**
- The assessment had three parts: an exam, problem solving, and building a module of our own with everything we had learned in training.
- I put every basic of Odoo development I had learned into this module.
- I kept improving the module into 2023.

| | |
|---|---|
| Type | Solo trainee assessment project, Dec 2022 – Aug 2023 |
| Stack | Odoo (Python models, XML views), PostgreSQL |
| Code | github.com/tanim913/blood_donor |

## What it does
- **Donor records:** donor ID, name, contact, age, date of birth, marital status, photo, height and BMI, blood group (its own model), symptoms.
- **Days since the last donation,** computed from the last donated date, so staff can see who can donate again.
- Custom `create` and `write` logic, and form and list views.

**Why it matters:** it's where I learned the Odoo ORM (models, computed fields, overrides), the base of everything in my professional work since.
