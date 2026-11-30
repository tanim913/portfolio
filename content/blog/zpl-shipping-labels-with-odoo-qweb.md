---
title: Printing warehouse shipping labels in ZPL from Odoo
date: 2026-11-30
summary: How I built carrier and marketplace carton labels in Odoo 16 as both PDF and ZPL, using a QWeb text report, and what GS1 barcodes like (00), (400) and (420) mean.
tags: Odoo 16, ZPL, QWeb, barcodes, GS1, warehouse
origin: office
project: book-publisher-warehouse
---

My first large client project at Bista Solutions was the warehouse of a book publisher and distributor, on Odoo 16, in 2023. Cartons and pallets left that warehouse for big retail marketplaces and for common carriers, and each of them expected a label on every carton in an exact layout, with specific barcodes in specific places. A wrong label doesn't fail loudly in Odoo. It fails later, at someone else's receiving dock.

My part was the labels themselves: a marketplace shipping label and a common-carrier label, each in two forms. The office needed a PDF it could print on a normal printer. The warehouse needed the same label for its thermal printers, which speak a different language, ZPL.

## What ZPL is

ZPL (Zebra Programming Language) is a set of text commands that a thermal label printer draws directly. A label starts with `^XA` and ends with `^XZ`, and in between, each field says where it goes and what it holds:

- `^FO40,90` sets the field origin, 40 dots from the left and 90 from the top;
- `^A0,30` picks a built-in font and its height;
- `^FD...^FS` holds the field data and closes the field;
- `^GB790,3,5` draws a box, which is also how you draw a line (a very flat box);
- `^BY` sets the barcode's bar width, and `^BC` prints a Code 128 barcode.

A whole carton label is a few dozen of these lines. The printer doesn't need a driver or a PDF renderer, and it prints quickly, which matters when a warehouse labels hundreds of cartons in a shift.

## A ZPL label is just a text report

Odoo already has a way to turn records into documents: QWeb reports. Most are `qweb-pdf`, where the template produces HTML and Odoo renders it to PDF. There's also `qweb-text`, where the template's output is sent as plain text. Because ZPL is plain text, a ZPL label is a `qweb-text` report whose template writes printer commands instead of HTML.

Here's the idea with generic names:

```xml
<record id="action_carton_label_zpl" model="ir.actions.report">
    <field name="name">Carton label (ZPL)</field>
    <field name="model">stock.picking</field>
    <field name="report_type">qweb-text</field>
    <field name="report_name">my_labels.carton_label_zpl</field>
</record>

<template id="carton_label_zpl">
<t t-foreach="labels" t-as="label">
^XA
^FO10,10^GB790,1160,5^FS
^FO40,40^A0,30^FDSHIP TO:^FS
^FO40,90^A0,22^FD<t t-esc="label['ship_to_name'].upper()"/>^FS
^FO75,300^BY2^BC,125,N,N,N,N^FD420<t t-esc="label['ship_to_zip']"/>^FS
^FO140,440^A0,25^FD(420) <t t-esc="label['ship_to_zip']"/>^FS
^XZ
</t>
</template>
```

Each carton is one `^XA`...`^XZ` block, so a shipment of 40 cartons is one text file with 40 labels in it. A wizard on the transfer asks which kind of label to print, PDF or ZPL. Both buttons build the label data with the same Python method and pass it to their report, so both reports read the same dictionary, so the PDF and the thermal label can't disagree about what's on a carton. In the warehouse, labels went straight to the thermal printers through a cloud print service instead of being downloaded first.

## The barcodes have a grammar

The barcodes on these labels follow GS1, the standard that most retail supply chains use. A GS1 barcode isn't just a number. It starts with an application identifier, a short prefix that says what the rest of the number means:

- `(420)` followed by the ship-to postal code, so a sorting machine can route the carton;
- `(400)` followed by the customer's purchase order number;
- `(00)` followed by an SSCC, the Serial Shipping Container Code, an 18-digit number that identifies this one carton or pallet anywhere in the supply chain.

In the barcode the identifier and the data run together, which is why the template writes `420` straight before the postal code with no space. The line of text under the barcode, the human-readable part, puts the identifier in brackets so a person can read it.

The SSCC is the important one. Its 18 digits have parts: an extension digit, the company's GS1 prefix, a serial reference, and a check digit at the end. On the label, the human-readable SSCC is printed in groups that follow those parts, so a dock worker reading it aloud doesn't lose their place in 18 digits. The SSCC numbers themselves came from a module in the project that generates and stores them per carton. The labels read them from there and lay them out.

## Things that mattered more than I expected

Most of the work was in the details a receiving dock checks:

- Positions are in dots, not millimetres. Every field is placed by coordinates, so a layout is a grid you plan on paper first, and changing one row means moving every row below it.
- The address lines are printed in capitals, converted in the template, so the data in Odoo can stay in normal case.
- The human-readable text must match the barcode. If the bracketed text under a barcode and the encoded value differ by one digit, a scanner and a person disagree, and that kind of error is hard to find later. Building both from the same value in the template avoids it.
- Missing data should stay visible. If the SSCC is missing, the template leaves that block out instead of printing an empty barcode that looks valid.

One thing I'd add today: escaping. In ZPL, `^` and `~` start commands, so a customer name that contains one would break the label. ZPL's `^FH` command lets you write special characters in hex inside a field. With addresses typed by people, it's worth handling.

## What I'd tell another developer

- If a device speaks a text protocol, a `qweb-text` report is often all you need in Odoo. You get templating, translation and record access for free.
- Prepare label data once, in Python, and render it into every format from that one source.
- Learn the barcode standard before you design the layout. GS1 application identifiers decide what goes where.
- Print test labels on the real printer early. A layout that looks right on screen can be a few dots off on paper.
