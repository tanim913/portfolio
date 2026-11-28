# Rain Prediction on a Distributed Database (university)

> "My first understanding of distributed database systems."

**What it is:** a naive Bayes rain predictor written entirely in **Oracle PL/SQL** and run across two database sites: a "server" and a "site" connected by a database link.

| | |
|---|---|
| Type | University project, 2021 |
| Stack | Oracle Database, PL/SQL (procedures, packages, triggers, views), database links |
| Code | github.com/tanim913/rain-prediction-using-dristributed-database-system |

## What I built
- **Two sites:** separate scripts for the server and for the site, joined by a **database link** so data on one site is queried from the other.
- **Fragmentation and joins across sites:** normalised and non-normalised table versions, a natural join across fragments, and views.
- **The model in SQL:** a naive Bayes classifier computing prior and conditional probabilities with `COUNT` queries (outlook, temperature, humidity → rain yes/no) inside a stored procedure.
- **Data handling:** insert and delete procedures in packages, with triggers, plus test scripts.

**Skills shown:** distributed databases (DB links, fragmentation) · PL/SQL · probabilistic classification
