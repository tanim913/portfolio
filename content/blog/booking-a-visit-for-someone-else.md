---
title: Booking a doctor's visit for someone else
date: 2026-12-23
summary: Support staff needed to book and pay for patients in a portal built for patients booking for themselves. Every "current user" in the code turned into a question, and time zones were the worst.
tags: Odoo 17, Python, portal, time zones, access rights
origin: office
project: telehealth-pharmacy-platform
---

I work on the patient portal of a US telehealth practice, built on Odoo 17. A patient logs in, picks a provider, picks a time, pays, and gets a video visit. The whole flow was written for that person, sitting at their own screen.

Then the support team needed to do the same thing on a patient's behalf. An agent logs in to the same site, finds the patient, books the visit and pays for it. It sounded like a small feature: add a patient search at the start and reuse the rest.

The rest was full of `request.env.user`, which in Odoo means whoever is logged in. When patients book for themselves, that one expression stands for four different things: the person making the booking, the person being treated, the person paying, and the person whose clock is on the wall. With an agent involved, the first one is the agent and the others are the patient. I spent autumn 2024 finding out which was which, one bug at a time.

## Contact details written to the wrong person

The booking form asks for a name, phone and email, and saves them back to the contact record so that the details stay current. For a patient that's helpful. The code updated the partner of the logged-in user.

With an agent logged in, that would write the patient's name, phone and email onto the agent's own contact record. The appointment had the same fault: it was linked to the logged-in person, so the agent became the patient.

Both fixes are the same question asked explicitly:

```python
# illustration: decide once who this booking is about
is_agent = request.env.user.has_group("my_portal.group_support_agent")
patient = selected_patient if is_agent else request.env.user.partner_id

if not is_agent:
    patient.sudo().write(contact_details)

appointment_vals["patient_id"] = patient.id
```

The form had a matching problem on screen. It was filled in with the agent's own details, so I switched that to the selected patient too. The patient search needed narrowing as well. At first it listed any top-level contact without a login, and I restricted it to contacts recorded as patients.

## Three answers to "whose time zone?"

An appointment is stored in UTC, the time zone databases use as a neutral reference. The page shows it in local time. To convert between the two you have to know whose local time was meant, and I changed my mind about that twice.

The first version used the logged-in user's zone, because that's what the patient flow did. Take a patient in Los Angeles and an agent whose account is set to New York. The patient asks for 3 pm, the agent picks 3 pm, and the system stores 3 pm New York time. For the patient, that's noon.

The second version, in October, used the provider's time zone. That was an improvement only when provider and patient happened to live in the same zone.

The third version, three weeks later, used the patient's own zone from their contact record, and that's the one that held. It had to be applied in every place that touches a time: the list of free slots, the conversion to UTC when saving, and the confirmation page. I missed the preferred time range on the first pass and added it the next day.

There was a small extra step. The contact record stored the zone as a label such as "Pacific Daylight Time", chosen from a list. Python needs a name from the time zone database:

```python
# illustration: from a label people understand to a zone Python understands
ZONES = {
    "eastern": "America/New_York",
    "central": "America/Chicago",
    "mountain": "America/Denver",
    "pacific": "America/Los_Angeles",
}
```

The place-based name is the better thing to store. "America/Los_Angeles" knows when the clocks change, and a label that says "daylight time" is wrong for part of the year. My mapping also returned an empty string for a patient with no zone on file, and `pytz.timezone("")` raises an error. The branch for patients booking for themselves later got a default zone. A lookup like this needs its fallback decided on the first day.

## The group check that reads like something else

One mistake was hidden in a line that looks correct in a review:

```python
if partner.user_has_groups("my_portal.group_support_agent"):
    ...
```

It reads as "does this partner's user have the group?". In Odoo 17 that isn't what it does. The method ignores the record you call it on and checks the logged-in user. Called on the patient, it still answers for the agent.

It gave the right result here, by luck, because the logged-in user was the one I wanted. The danger is the next developer, who changes `partner` to another record and expects a different answer. In the booking code I changed it to `request.env.user.has_group(...)`, which says what it checks.

## Whose saved cards appear

At payment the site offers saved cards. Odoo looks these up for the logged-in person, so I replaced the list with the selected patient's cards when an agent is paying.

My first version did that only if the patient had any:

```python
# illustration: the gap is the missing else
if patient_cards:
    values["saved_cards"] = patient_cards
```

If the patient had no saved card, nothing was replaced, and the page kept the list it had already loaded: the agent's. Six days later I added the other branch, which sets an empty list. An agent booking for a patient with no card now sees no cards.

I look for this shape in code reviews now. When you override a default for safety, the empty case has to override it too.

The order itself needed the same care. The cart on the website belongs to the person logged in, so for an agent I set the order's customer to the patient at the payment step. Odoo refuses to charge a saved card when the card and the payment belong to different customers. With the patient on the order, that check protects the patient too.

## Changing your own time zone while logged in

The last piece came in December and was about patients again. When someone changed their time zone in the portal, the open session went on using the old one, so the times on screen didn't move. We added a dialog that explains this and offers to log out and in again, or stay.

My first "stay" button submitted the form anyway. Two days later I changed it to reload the page and leave the setting alone, which is what a person clicking "stay" expects.

## What I'd tell another developer

- Before adding "on behalf of", search the flow for every use of the current user and write down which person each one means. I found mine through bugs, and a list would have been cheaper.
- Pick the patient, customer or account once, near the start, and pass it down. Don't let later steps work it out again.
- Test with the agent and the patient in different time zones, and with a patient who has nothing saved.
- Store time zones by place name, and decide what happens when there isn't one.
