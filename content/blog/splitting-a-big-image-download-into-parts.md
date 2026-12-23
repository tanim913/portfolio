---
title: Splitting a big image download into parts
date: 2026-12-23
summary: Dealers could download a whole category of product photos as one ZIP, built in memory during the request. How I split it, and what I found when I read my code again.
tags: Odoo 17, Python, ZIP files, downloads, performance
origin: office
project: tools-distributor-dealer-commerce
---

A dealer who sells power tools needs photos of them for their own shop and catalog. On the dealer website I worked on for a tools distributor, they can open a category, press "Download All", and get a ZIP file with a folder for each product.

A colleague built the first version in early 2024, and I worked on the file names and the videos after that. In September I came back to it because categories with many images needed to be downloaded in pieces. This post is about that change, and about two mistakes in it that I only saw now.

## Why one ZIP is a risk

The code did the obvious thing. It looped over the products, read each photo, added it to a ZIP in memory, and sent the result at the end.

Three things grow with the size of the category. The server holds every compressed photo in memory at once. The browser receives nothing until the last photo is in, so the person sees a page that seems stuck. And Odoo limits how long a request may run: by default, a worker process is stopped after 120 seconds of real time or 60 seconds of processor time. A category can work for a year and then fail because someone added better photos.

A background job that builds the file and emails a link would solve all three. It also needs storage, cleanup and a way to tell the dealer it's ready. Splitting was a much smaller change, and it reused the code that was already there.

## A cap that the client can change

I added one number to the website settings: how many products go into one ZIP. If a category has more than that, the button changes from "Download All" to "Download Parts" and opens a list: part 1, part 2, part 3. Each link asks for one slice.

```python
# illustration: one slice of a sorted result
def media_part(self, category, part, per_zip):
    products = self._find_products(category, order="name, id")
    start = (part - 1) * per_zip
    return products[start:start + per_zip]
```

The number is a setting because I couldn't know the right value. It depends on the photos and the server, and the client can lower it without a release.

The slices are only safe because of the sort order. Each part is a separate request that runs the search again. If two products have the same sort value, the database may return them in either order, and then a product can appear in part 1 and part 2 while another appears in neither. Odoo's shop search always ends its sorting with the product's `id`, which is unique. If you write your own search, add that yourself.

There was one more trap in reading the photos. Odoo's shop search returns products with a flag called `bin_size`, which makes image fields return their size as text, such as "240.00 Kb", because listing pages don't need the picture itself. The ZIP code has to switch that flag off, or it would try to decode the text as a photo.

## Names for the files

File names caused more small fixes than the ZIP did. Model numbers can contain a slash, and inside a ZIP a slash means a folder, so one product's photos would end up in a folder inside a folder. We replace it with a hyphen.

The extra photos were first named after their titles, and titles are typed by people. I changed them to the model number and a counter: `AB-100_1`, `AB-100_2`. A dealer who sees one of these files in a downloads folder knows which product it belongs to.

## The two mistakes I found while writing this

I tested the logic again for this post and found two cases that break in the copy of the code I have.

The first is the cap when nobody has set it. An empty number field in Odoo is 0. The page divides the number of products by the cap to know how many parts to list, and dividing by zero is an error, so the page fails. The download code checked for zero. The page didn't.

The second is the link when a search is active. I wrote the part number straight into the address and then passed it to Odoo's helper, which adds the current search to it. The helper doesn't expect a question mark to be there already:

```text
/media/category/drills?part=2?search=saw
```

The server reads the part as `2?search=saw`, which isn't a number. If I give the part to the helper as a value, it builds the address correctly:

```python
keep("/media/category/drills", part=2)   # /media/category/drills?part=2&search=saw
```

Both cases are easy to miss when you test with the cap filled in and the search box empty. That's how I'd set it up to try the feature, and it's the one combination that always works.

## What I would change today

The cap counts products, but the thing that hurts the server is bytes. Fifty products with one photo each and fifty products with ten photos each are very different downloads, and they count the same. Odoo stores the size of every attachment, so the parts can be planned without opening a single image:

```python
def plan_parts(products, max_bytes):
    parts, current, size = [], [], 0
    for product in products:
        weight = sum(product["image_sizes"])
        if current and size + weight > max_bytes:
            parts.append(current)
            current, size = [], 0
        current.append(product)
        size += weight
    if current:
        parts.append(current)
    return parts
```

A product is never split between two files, and a single product larger than the limit gets a part of its own.

The other change is one word. The ZIP was created with compression on, but JPEG photos are already compressed, so the processor works hard and saves nothing. I tried both on my own machine with 200 files of 400 KB of random data, which compresses about as badly as a photo. With `ZIP_DEFLATED` it took 5 seconds. With `ZIP_STORED`, which only packs the files together, it took 0.2 seconds, and that file was slightly smaller.

Reading the photos takes time too, so the real gain would be smaller. It's still the first thing I'd try.

## What I'd tell another developer

- If a request does work for every row, find out what happens when there are ten times as many rows. Then decide whether to split it, stream it or move it to the background.
- When you cut a result into pages, sort by something unique.
- Limit the thing that costs you. For downloads that's bytes.
- Test a new setting when it's empty, and test a new link with every filter on the page switched on.
