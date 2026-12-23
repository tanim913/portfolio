---
title: Letting the client edit the website you built
date: 2026-12-23
summary: A custom Odoo 19 theme looks finished long before anyone else can change it. Slides, headings and content blocks each needed work before an editor could touch them.
tags: Odoo 19, website builder, JavaScript, themes, HTML fields
origin: office
project: curtain-track-systems-website
---

In 2026 I was the main developer on a website for a manufacturer of curtain-track systems, built on Odoo 19. It has a custom theme, brand pages, a catalog and a quote request flow. The client's own people were going to look after the content, so they needed to change a slide or a heading without calling a developer.

Odoo has a website builder for this. An editor clicks a part of the page, and a panel shows what can be changed. For Odoo's own blocks it works from the start. For blocks you design yourself, Odoo knows only what you tell it, and a block can look perfect while being impossible to edit.

These are four places where that happened.

## Adding a slide to the homepage carousel

A colleague had built the homepage carousel: large slides, arrows, a row of dots, and a timer that moves it along. It worked for visitors. An editor could change the text on the slide in front of them, but had no way to add another one.

A slide in this carousel is two things. There's the slide, and there's its dot in the row below. If you add one without the other, the dots no longer match. So "Add slide" copies the current slide, creates a dot, renumbers both lists, and then moves to the new slide. "Remove slide" does the reverse and refuses to remove the last one.

I also had to take a button away. The builder offers its own delete button on most elements, and on a slide it would have removed the slide and left the dot. Odoo has a setting for that:

```js
// illustration: a plugin tells the builder how to treat your block
class HeroPlugin extends Plugin {
    static id = "heroCarousel";
    resources = {
        builder_options: [HeroSlideOption],            // the panel with Add and Remove
        is_unremovable_selector: ".hero .slide",       // hide the generic delete
        before_save_handlers: this.showFirstSlide.bind(this),
    };
}
```

The last line matters because the builder saves the HTML as it stands on the screen. If the editor was working on slide three, slide three would be saved as the active one. The handler puts the first slide back before saving.

The carousel also needed to behave differently while someone is editing. The timer is off in edit mode, since nobody can write a heading on a slide that leaves after seven seconds. And when the editor moves to another slide, the panel has to follow. My first attempt called the builder's code from inside the page and ended in promise errors. Odoo's own carousel does something simpler: it clicks the new slide, and the builder reacts as it would to any click. I copied that.

## A heading nobody could click

On the "About" pages, the text in the big banner at the top could not be edited. The title, the introduction and the button were all locked. The row of statistics in the same section was fine.

The cause was a rule in the builder. When a `<section>` has a direct child with the class `container`, Odoo locks the section and unlocks only that container. This is sensible, because the content normally lives in the container and the space around it shouldn't be typed in.

Our section had two children. One was a row of statistics in a `container`. The other was the banner, which had a class of its own. So the statistics triggered the lock, and the banner wasn't on the list of things to unlock.

The fix was one selector:

```js
resources = {
    content_editable_selectors: [".about-hero > .about-hero-banner"],
};
```

It unlocks the banner and leaves the rest of the section alone. If I were starting that block today, I'd put the banner in a `container` and never meet this rule.

## A block that dropped into the header

The shop's category pages have fold-out information panels, and editors wanted to drag content blocks into them: some text, an alert, a button. When they dragged one over an empty panel, the panel offered no place to drop it. The nearest place on offer was the page header.

This had three causes.

The first was the field. The panel's content is stored in an HTML field, and by default Odoo cleans the attributes out of such fields when saving. The builder knows that would damage its blocks, so it refuses to drop blocks there at all. The field has to say otherwise:

```python
info_content = fields.Html(
    translate=True,
    sanitize_overridable=True,
    sanitize_attributes=False,
    sanitize_form=False,
)
```

These are the flags Odoo's shop uses for its own category description. They do loosen a safety check, so I'd only use them on a field that trusted staff write to.

The second was the drop rule. Small blocks such as text and buttons can normally be dropped only next to existing content. An empty panel has no content to be next to. A small plugin adds the field itself as a valid place to drop into.

The third appeared after an editor deleted everything from a panel. The editor saves an empty paragraph and a line break, which looks like nothing but isn't empty. The "drag building blocks here" box only shows when the element has nothing inside, so the panel became a blank area with no hint. Now the model checks the value when it's saved. If all that remains is blank paragraphs, it stores nothing. An image or an icon counts as real content and is kept.

## A setting that lived in one database

The last one appeared when we installed the site on a new database. The buttons on the shop's product cards came out as round icons floating over the image. Our design has them inline on the card.

The code was the same. The difference was a setting. Odoo's shop lets you choose how card buttons are shown, and that choice is stored on the website record. Our styles were written only for "inline". A new website starts with "on hover".

I made the theme set this option itself when it's applied to a website, and added a small migration script for sites that already had the theme. Anything you click in the builder's panels is data. If your design depends on it, your code has to set it.

## What I'd tell another developer

- When you finish a block, log in as an editor and try to change every word in it, add an item, remove one, and empty it completely.
- If a block can't be edited, look for the builder's own rule before writing code. The rules for locking, dropping and deleting are lists of selectors, and you can usually add to them.
- Read how Odoo does it for a similar block of its own. For the carousel, the answer was already there.
- Install on an empty database before the client does. Every option someone clicked during development will be missing.
