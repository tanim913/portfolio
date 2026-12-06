---
title: Let the model pick the tool, and let Odoo do the maths
date: 2026-12-06
summary: An Odoo 19 module where a language model only chooses which question is being asked, while the ORM computes the answer under the user's own access rights. Built for a workshop I taught.
tags: Odoo 19, Python, LLM, tool calling, access rights
origin: other
project: odoo-ai-inventory-assistant
---

In September 2026 I ran a workshop on AI integration in Odoo for the developer course I teach at Ntech Academy. I wanted the class to leave with one idea they could use at work the next week, so I built a small module around it and later published it as [odoo-ai-inventory-assistant](https://github.com/tanim913/odoo-ai-inventory-assistant).

The module adds a chat box to a product form. You type "How many did we sell in the last 7 days?" or "Should I reorder this?" and get an answer with the figure, a short table and a line saying how it was computed.

The design splits the work in two. The language model works out which question is being asked, and Odoo computes the answer.

## Why not give the model the data

The obvious way to build this is to put the product's stock moves and sales lines into the prompt and ask the model to answer. In a classroom that version looks impressive for about five minutes. Then it gets a sum wrong, or rounds a cost price, or answers about a warehouse the user isn't allowed to see. A language model is a poor calculator. It's also a poor gatekeeper, because it has no idea which records the person asking may read.

Odoo already does both of those jobs well. The ORM computes stock and sales from the real tables, and access rights decide what each user can read. So the model's job shrinks to the part it's actually good at: understanding a sentence.

## Every tool is one Python method

The assistant has six tools: stock on hand, forecast, units sold, inventory value, reorder advice and where the stock is stored. Each one is a method named `_tool_<name>`, and one dictionary describes them all. From [`models/ntech_ai_assistant.py`](https://github.com/tanim913/odoo-ai-inventory-assistant/blob/main/ntech_ai_inventory_assistant/models/ntech_ai_assistant.py):

```python
'sales_volume': {
    'takes_days': True,
    'area': _('Sales'),
    'label': _('Units sold'),
    'description': 'Quantity and revenue sold over a period. Accepts an integer argument "days" (default 30).',
    'strong': ['sold', 'sell', 'sales', 'revenue', 'turnover'],
    'weak': ['order', 'customer', 'month', 'week'],
    'sample': _('How many units did we sell in the last 30 days?'),
},
```

That one dictionary feeds three things. The descriptions become the function specs sent to the model. The keyword lists drive an offline router. The samples become the clickable example questions in the chat box. Adding a tool means one method and one entry here.

## The model only routes

The request to the model has a system prompt, the user's sentence and the list of tools. It has no product data, no quantities and no prices. The model replies with a tool name and maybe a `days` value, or with a sentence if the message was "hi" or "what can you do?".

What comes back is treated as untrusted input:

```python
call = message['tool_calls'][0]['function']
arguments = json.loads(call.get('arguments') or '{}')
# Small models sometimes add empty or null arguments. Keep only what the
# tools actually understand, so they fall back on their own defaults.
arguments = {key: value for key, value in arguments.items()
             if key in self.TOOL_ARGUMENTS and value not in (None, '')}
```

`TOOL_ARGUMENTS` is just `('days',)`. Anything else the model invents is dropped before a tool sees it. If the model names a tool that doesn't exist, the router logs a warning and falls back.

One detail comes from a real failure. Declaring the `days` argument on every tool doesn't work. Some providers' models then send `"days": null` to tools that don't take a period, and the provider's own schema validator rejects the call. So only the tools marked `takes_days` advertise that argument.

The request uses `tool_choice: "auto"`, not `"required"`. With `"required"` the model has to pick a tool even for "thanks", and you get a stock figure in reply to a greeting.

## The tools run as the user

Once a tool is chosen, it runs as an ordinary method on the current user's environment. There is no `sudo()`. If the user can't read sales lines, the ORM raises an `AccessError`, and the assistant answers that it doesn't have access to sales data instead of crashing or showing a number:

```python
try:
    return handler(product, arguments)
except AccessError:
    # The tools run with the rights of the current user.
    return self._no_access_result(self._get_tools()[tool]['area'])
```

Two tests in the module cover this. A plain internal user asking about stock moves or sales gets a warning and a zero, never the real figure. The same user asking where the stock is stored gets a real answer, because the stock module lets every internal user read stock quants. The assistant enforces exactly Odoo's rules, no more and no less.

## Words around the numbers

A table of figures is correct but dry. There is an optional second call, on by default when a model is configured, that turns the result into one sentence. It sends only the figures Odoo has already computed, such as the measure, the value, the unit and the table rows, with an instruction to use only those figures and add no new numbers. So the model does see results in this step, but only ones the user was already allowed to see, and it rewords them without calculating anything. If the call fails, the computed sentence stays.

Everything the model writes is escaped before it goes into the answer HTML. Tests check that product data is escaped and that a `<script>` tag never survives in a stored answer.

## It works with no AI at all

A live demo can't depend on an API key and a network, so the module also has an offline router. It scores each tool on the words in the question, two points for a strong keyword and one for a weak one, and takes the first number in the sentence as `days`. It is crude, but the six tools use quite different words, and a test checks that each sample question reaches the right tool.

The same fallback runs when the model call fails, from a timeout, a quota or a bad key. The connection works with any endpoint that speaks the OpenAI chat-completions format: open models on Groq or OpenRouter, a local Ollama, or OpenAI itself.

## What I'd tell another developer

Let the model classify and let your own code compute. Routing a sentence to a function is a language task. Summing quantities and checking permissions isn't.

Never use `sudo()` behind an AI feature. Run the tools as the user, and test both a denied tool and an allowed one, so you know the AI layer neither leaks nor blocks more than the normal screens do.

Treat the model's tool call like a form post. Keep only the arguments you know, check the tool name, and have a default when either is wrong.

Build the offline path first. It gives you a working demo, a fallback for outages, and a baseline that shows what the model actually adds.
