---
title: Bulk orders from a spreadsheet, and the rows that go wrong
date: 2026-12-23
summary: Dealers upload a spreadsheet of model numbers and expect a cart. Reading the file was easy. Matching each row to exactly one product, and saying so when we couldn't, took months of fixes.
tags: Odoo 17, Python, eCommerce, file import, B2B
origin: office
project: tools-distributor-dealer-commerce
---

A dealer restocking a tool shop doesn't browse. They already have a list: forty model numbers in a spreadsheet, with a quantity beside each one. On a wholesale site I worked on for a power-tools distributor that sells through dealers, that list was the most natural way to order, so the bulk order page let a dealer upload it as CSV, XLS, XLSX or ODS and get a filled order table back.

We started from a third-party quick-order add-on for Odoo and changed it heavily over most of 2024. Several of us worked on it. Most of the bugs I fixed were not in reading the file. They were in the next step, where a text value in a cell has to become one specific product.

## Four formats, one list of rows

Each format gets its own small parser, and every parser returns the same thing: a list of rows with a product code and a quantity. After that point nothing in the code knows or cares which kind of file it was.

One difference between formats still leaks through. Excel has no idea that a model number is a code. If a cell holds `4512`, Excel stores a number, and the `xlrd` library hands Python the float `4512.0`. Searching the catalog for "4512.0" finds nothing, while the same list saved as CSV works. To the dealer it looks like the shop has lost half its products.

The fix is to undo that conversion before searching:

```python
# illustration: undo what Excel did to a numeric code
def clean_code(value):
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value).strip()
```

This is stricter than the version we shipped, which converted any text that could be read as a number. I'd write it the strict way today. A code typed as text, such as `00451`, should keep its zeros, and `12E3` is a plausible model number that Python will happily read as twelve thousand.

## A search that was too helpful

At one stage the lookup for each row was roughly this: find a published product whose name or model number contains the text, and take the first one.

```python
# illustration: fine for a search box, dangerous for an order
domain = ["|", ("name", "ilike", code), ("default_code", "ilike", code)]
product = env["product.product"].search(domain, limit=1)
```

In a search box that's good behaviour. The user types part of a name, sees the results and picks one. An import has nobody looking at the results. With `ilike`, the code `X10` also matches `X100` and `BX10-K`, and `limit=1` silently picks whichever comes first. The row looks matched, and the dealer could end up ordering the wrong drill.

That August a colleague tightened it. The name search went first, and then the partial match on the model number. The final lookup accepts two kinds of match:

- the model number is the same, ignoring upper and lower case;
- the code equals a cleaned copy of the model number, stored on the product in lower case without spaces or hyphens.

The cleaned copy matters because people leave out punctuation. A dealer who types `ab1200` means `AB-1200`, and an exact match on a normalized value finds it without guessing. In a new project I'd run the dealer's text through the same function, so that `AB 1200` works too. Our import only lowercased that side.

## The right product on the wrong website

The distributor sells under more than one brand, each with its own website, all in one Odoo database. The upload searched the whole database, so a dealer on one site could match a product that only the other site sells.

I fixed that by adding the current website to the search, and got it wrong the first time:

```python
# illustration: first attempt, then the corrected one
[("website_id", "=", website.id)]
[("website_id", "in", [website.id, False])]
```

In Odoo, an empty website on a product means it is sold on every website. My first version required the product to belong to the current site, so every shared product became "not found". Three days later I shipped the second line. An empty value in an Odoo relation often means "all", and a plain equality check quietly drops those records.

An earlier bug had the same shape. The import could match unpublished products, which a portal user isn't allowed to add to a cart, so the row looked fine until the dealer pressed the button and got an error. The published check belongs in the lookup, where the row can still be reported properly.

## What the page says about each row

The upload returns two lists: rows that matched, and rows that didn't. Matched rows go into the order table with the price for that quantity. The others appear underneath with the dealer's original text, so they can correct a typo and try again.

I found a gap in this too. When a file matched no products at all, the page treated the result as an empty upload. It showed a general warning and stopped, and never listed the codes that had failed. That's the case where the dealer needs the list most, because probably one mistake has broken every row. The fix was a single condition: warn only when both lists are empty.

Two smaller decisions have held up well. Adding to the cart runs line by line, and each failure is collected with its product name, so one refused item doesn't throw away the other thirty-nine. Saved draft orders also keep the text the dealer typed as well as the product it matched. When a draft is reopened, each line is looked up again. A code that wasn't in the catalog last week can match today, and a product that has been unpublished shows as not found.

## The core update that broke the cart

In April the add-to-cart step failed after we updated Odoo's own code. The add-on passed the product to `_cart_update` as the first positional argument. The fix was to name it:

```python
order._cart_update(product_id=product.id, add_qty=qty, set_qty=0)
```

In the same commit I added logging to the exception handlers. Until then many of them swallowed the error, so a failing import left nothing in the server log to start from.

## What I'd tell another developer

- Write the matching rule for an import separately from the search box. An import needs one exact answer or a clear "not found".
- Test with a real Excel file that has numeric codes in it. A CSV fixture will never show you `4512.0`.
- When you filter by website or company, decide what an empty value means before you write the domain.
- Try the file where every row fails. It's a common result of one small mistake, and it's easy to mistake for an empty file.
