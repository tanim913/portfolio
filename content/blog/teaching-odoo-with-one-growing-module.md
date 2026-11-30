---
title: Teaching Odoo with one module that grows all course long
date: 2026-11-30
summary: How I designed an Odoo 19 developer course around a single working module, with a rule against pseudo-code and an instructor mode that lets someone else teach a sheet.
tags: Odoo 19, teaching, Python, Owl, course design
origin: other
project: odoo-course
---

Since August 2026 I've been teaching an Odoo 19 developer course at Ntech Academy. Many people in the batch are new to programming, and the course has to get them from Python basics to building portal pages, Owl components and PDF reports.

Many Odoo tutorials teach each topic with its own toy example: a library module for models, a to-do list for views, something else for reports. Each example is fine on its own. The trouble is that real Odoo work is never one topic at a time. A report reads a model, which has security rules, and a view and a controller sit on the same model. Students who learn topics in separate boxes struggle to see how they connect.

So I built the whole course around one module.

## One module that grows from lecture to lecture

The course module is called `quality_control`. It starts small and gains a feature with almost every lecture:

- quality checks attached to stock transfers, which introduces models, fields and views on a real business object;
- a product extension with an ISBN field, which is checked and then looked up online to fetch the book's title; that lecture covers inheritance and calling an external API from Python;
- a job-application model with portal pages and an application flow, which covers controllers, website templates and portal security;
- PDF reports for a quality check and a candidate summary, an inherited invoice report, and an Excel export;
- demo data, security groups and record rules throughout.

When a lecture adds a computed field or a report, students add it to the module they already know, next to the code they wrote last week. Every new idea has an obvious place to go and something to connect to. By the reporting lecture, the candidate summary report reads data from a model they built themselves, through security rules they wrote. That link between topics is the whole point of the design.

The git history of the course shows the same shape: the module first, then portal views and the application flow, then the ISBN validator added to the same module, then the JavaScript lectures, then reporting with the candidate summary.

## Real code or no code

The second rule is simple: every code sample in the lecture sheets either runs, or is quoted from a real file in the course module or the Odoo 19 source. There's no pseudo-code.

Pseudo-code is tempting when you teach, because it is shorter and hides the boring parts. For beginners, the boring parts are the lesson. Where does this file go? What's the exact name of the decorator? What does the manifest need? A student who copies pseudo-code into a real module gets an error and no idea why. A student who copies a real snippet gets a working module, and can then change one thing at a time to see what breaks.

It also keeps me honest. If I can't make a sample run, I don't understand the topic well enough yet to teach it.

## One sheet per module, written to be re-read

Each lecture has a sheet: a web page I project in class and that students read again at home. Seven sheets are published so far:

1. a Python foundation series as the prerequisite, ending with the bridge "a model is a class";
2. installing Odoo 19 and finding your way around it;
3. XML views and QWeb templates;
4. website development with controllers and portal views;
5. inheritance and APIs;
6. Odoo's web framework, Owl;
7. PDF and Excel reporting.

The Owl sheet shows the newer Interactions pattern next to the older `publicWidget` approach, with the same date picker built both ways. Students meet both in real projects, and seeing one feature built twice shows them what changed and why, better than a list of differences would.

## An instructor mode, so someone else can teach it

A good sheet for students isn't enough for whoever stands in front of the class. So the newer sheets have an instructor mode. Press `T`, and every topic opens a script box for the teacher:

- what to say and what to draw on the board;
- what to ask the class;
- the mistake students usually make at this point;
- how long to spend on it.

I wrote it because a course shouldn't depend on one person being in the room. With the script, another teacher can run a lecture they didn't write.

## Keeping the material for enrolled students

The lecture site is for enrolled students only. A build script encrypts every lecture page with the course password before deploying it as a static site, so the lecture text isn't in the page source, and the course code downloads only after unlocking. It's a small thing, but it let me publish the sheets on the open web without a server or a login system.

## What I'd tell another developer who teaches

- Pick one running example and let it grow. Connections between topics are what beginners miss, and a shared module makes them visible.
- Don't teach with code that doesn't run. The details pseudo-code hides are exactly what beginners need.
- Teach the old and new way side by side when a framework changes. Your students will meet both at work.
- Write the teacher's script, not only the student's notes. It makes the course portable, and writing down the usual mistakes keeps them in view for whoever teaches next.
