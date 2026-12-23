---
title: Picking singles, cartons and pallets in the right order
date: 2026-12-23
summary: Odoo normally reserves the oldest stock first. A book warehouse needed loose copies first, then cartons, then pallets. A custom removal strategy did it, with two limits worth knowing.
tags: Odoo 16, Python, inventory, warehouse, stock
origin: office
project: book-publisher-warehouse
---

My first large client project was the warehouse of a book publisher and distributor, running on Odoo 16. A warehouse like that keeps the same title in several forms at once. There are loose copies on a shelf, sealed cartons in one area and full pallets in another. To the accounts it's one number. For the person walking the aisles, an order for 40 copies could mean opening a pallet or picking up three cartons and a handful of loose books.

Odoo's standard choice is first in, first out: take the oldest stock. That says nothing about how the stock is packed. The team wanted the loose copies used first, then whole cartons, and pallets last.

I was one developer in a bigger team. A colleague built the engine that reserves stock by packaging. My share was the rule that decides the order, the settings behind it, and the slip that tells the picker what to fetch.

## Telling Odoo how a shelf is used

Odoo already knows what a carton is. A product can have packagings, such as "carton, 12 units". It doesn't know that a certain shelf only holds cartons, and that link is what the whole feature rests on.

We added a small model called a location storage type, with three records: Single, Carton and Pallet. Each location points to one, and so does each package type. Now a quant, which is Odoo's record of "this much of this product in this place", can be read as "sixty copies, in the carton area, twelve to a carton".

My first version of the location form had a checkbox marking a location as the "master" type, which then filled in Single for you and hid the field. It lasted about a week. People had to understand the checkbox before they could set up a shelf, and all it did was choose a default. I removed it and made Single the default value of the field. A new shelf counts as loose stock until someone says otherwise.

## A removal strategy is mostly a sort order

Odoo calls the rule for choosing stock a removal strategy. In version 16, a custom one can be very small. You create a record with a method name, then tell the quant model which SQL ordering that name stands for:

```python
# illustration: order stock by how it is packed
class StockQuant(models.Model):
    _inherit = "stock.quant"

    storage_type_sequence = fields.Integer(
        related="location_id.storage_type_id.sequence", store=True)

    @api.model
    def _get_removal_strategy_order(self, removal_strategy):
        if removal_strategy == "by_storage_type":
            return "storage_type_sequence ASC, id"
        return super()._get_removal_strategy_order(removal_strategy)
```

The sequence comes from the storage type, and the list of types has drag handles. If the warehouse later decides cartons should go before singles, someone drags a row and no code changes.

The `store=True` is needed. Odoo passes this string to a database search as its `ORDER BY`, and the database can only sort by a column that exists. Without it, the related field would work on every form and fail here.

To put the rule to use, I made it the default strategy on product categories and locations. Odoo checks the product's category first, then the location, then each parent location, and falls back to first in, first out. Setting the category alone would have worked for most products, but one category with a different strategy overrides every location under it, and that's a confusing thing to debug.

Two details of this ordering are easy to miss:

- All three types start with the same sequence number. Until someone sets the order, they tie, and the `id` in the sort decides.
- After the search, Odoo 16 moves stock with a lot number ahead of stock without one. If a product mixes the two, that comes before your packaging order.

## Turning 40 copies into boxes

Sorting the shelves isn't enough to reserve stock. The system also has to split the order into packages, and it must do that in the same order as the strategy. If the split starts with cartons while the sort starts with singles, the two halves plan different trips.

My colleague's engine builds on a community module that breaks a quantity into packagings, biggest first. They changed it to follow the order of the available stock instead. The idea fits in a few lines:

```python
# illustration: split an order following the strategy's order
def split_by_packaging(qty, packagings, available):
    plan = []
    for name, size in packagings:
        count = min(qty, available.get(name, 0)) // size
        if count:
            plan.append((name, count))
            qty -= count * size
    return plan, qty
```

Take 40 copies, with 4 loose copies and 60 more in cartons of 12. The plan is 4 singles and 3 cartons, and nothing is left over.

Now change one number and suppose there are 6 loose copies. Singles come first, so all 6 are taken. The remaining 34 need 2 cartons, which is 24, and 10 copies are left with nothing to cover them unless someone opens a carton. Starting with cartons would have given 3 cartons and 4 singles, an exact fit.

That's how any one-pass split behaves. It never goes back to change an earlier choice. Using loose copies first keeps the shelves tidy, and the price is that some orders come up short on paper while the stock is in the building. If I built it again, I'd try the preferred order first, and try the other orders when a remainder is left.

## The slip the picker reads

The picking slip lists the lines for each title, and they had to follow the same order. My first attempt added a sequence field to the package type and sorted by that. The next day I deleted the field, because the data already had the answer. A single holds 1 unit, a carton 12, a pallet hundreds. Sorting by units per package gives singles, cartons, pallets with nothing to maintain:

```python
lines = picking.move_line_ids.sorted(lambda line: line.packaging_qty)
```

## Changing the size of a carton that's in stock

If a carton changes from 12 books to 10 while cartons are on the shelf, every count based on that packaging becomes wrong. So the size is locked while there's stock. The first version of that check needed fixing:

```python
# illustration: before and after
if quants.available_quantity > 0 and quants.quantity > 0:
    raise ValidationError(message)

if any(q.available_quantity > 0 or q.quantity > 0 for q in quants):
    raise ValidationError(message)
```

The line had two mistakes. Reading a field on several records at once raises Odoo's "Expected singleton" error, so the check crashed as soon as a title sat in two locations. The `and` was wrong as well. Stock that is fully reserved has nothing available but is still on the shelf, and it needs the lock just as much.

## What I'd tell another developer

- Before writing a reservation engine, see how far a removal strategy gets you. In Odoo 16 it can be one record and one method.
- Test a packaging split with awkward numbers. Stock that divides evenly will hide the remainder problem.
- Before adding a field to sort by, check whether an existing value already gives the order.
- Give every test product stock in two locations. That one habit catches most singleton errors.
