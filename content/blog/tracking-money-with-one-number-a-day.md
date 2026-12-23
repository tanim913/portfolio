---
title: Tracking money with one number a day
date: 2026-12-23
summary: My money app doesn't ask what you bought. You type what you have left, and it works out the spending. The rules that make that honest took more thought than the formula.
tags: Flutter, Dart, domain modelling, testing, offline first
origin: personal
project: enough
---

My first Flutter project, in 2021, was an expense tracker. You pressed a plus button, typed what you bought and how much it cost, and it appeared in a list. I stopped working on it that August.

When I came back to the idea in 2026, I started again from an empty project and changed the question. An app that asks about every purchase is only right if you never forget one. Your bank balance doesn't have that problem, because it already includes everything. So [Enough](https://github.com/tanim913/bluecoins) asks for one number a day: how much do you have left?

## The formula

If you had 1,000 yesterday and 900 today, you spent 100. If money came in, you add it:

```text
spent = previous balance - new balance + income in between
```

One of the tests uses these numbers: the balance goes from 100,300 to 147,300 on a day with a 51,000 bonus. The balance went up by 47,000, so 4,000 was spent.

That's the whole idea, and it fits on one line. The work was in deciding what the app should say when the input is less tidy than that.

## Days you forget

Nobody types a number every day. Suppose you skip five days and then enter a balance that is 19,300 lower than the last one. The app knows the total for those six days. It doesn't know which day was expensive.

It spreads the amount evenly over the gap, about 3,217 a day. In the chart that raises a small problem with rounding. If you round each day separately, six rounded days might not add up to 19,300, and someone who adds them up will stop trusting the app. So the code rounds the running total and takes the difference between one day and the next:

```dart
for (var i = 0; i < s.days; i++) {
  m[addDays(s.from, i + 1)] =
      roundDiv(s.spent * (i + 1), s.days) - roundDiv(s.spent * i, s.days);
}
```

The single days can differ by the smallest unit of money, and the sum is always exact.

Spreading is a guess, and the app should say so. When a gap crosses the end of a budget cycle, the split between the two cycles is estimated from the days, and the screen marks that cycle as "partly estimated". When both ends are balances you typed, the number is exact and there's no mark.

## "Nothing spent" is not a number

There's a button for days when you spent nothing. The simple way to build it is to save yesterday's balance again as today's.

That breaks when you correct a mistake. Say you entered 900 yesterday, pressed "nothing spent" today, and then noticed that yesterday was really 950. If today was saved as 900, the app now believes you spent 50 today, on a day when you told it you spent nothing.

So the app saves an empty balance for that day, which means "same as before", and looks up the previous value each time it calculates. Correct yesterday, and today follows. It's a small difference in the data, and it keeps what the person said instead of what it happened to equal at the time.

## Payday

A calendar month is a poor budget period for someone paid on the 25th. In Enough a cycle starts on your payday, or every so many days if you prefer.

This brings its own questions. A payday on the 31st has to move in February. It becomes the 28th, then goes back to the 31st in March. And on payday itself the order matters: did you type your balance before or after the salary arrived? Both are reasonable, and they differ by a whole salary. Each income can be marked as having arrived after the balance was typed, and there's a test that both ways of entering the same day give the same spending.

With cycles in place, "safe to spend today" is simple. It's what remains of the budget divided by the days left.

## Tests that don't know the answer

I wrote example tests for each of these rules, with numbers I could check by hand. Those only cover the cases I thought of. So one more test makes up 200 random histories, with random gaps, incomes and "nothing spent" days, and checks things that must be true for all of them:

- the opening balance plus income minus spending equals the closing balance;
- each cycle opens with the amount the previous one closed with;
- the spending of all cycles together equals the spending of all gaps together.

I like this kind of test for anything that handles money. I can't say what the right answer is for a random history, but I can say that no money may appear or vanish.

Two basic choices make those checks pass exactly. Amounts are whole numbers in the smallest unit, never decimals, so there's no 0.1 + 0.2 surprise. Dates are stored as days without a time zone, so a day is still one day when the clocks change.

## The phone holds the data

Everything is in a database on the phone, and the app works without an account. If you sign in, it also keeps a copy in the cloud and syncs your other phones.

One number a day helps here too. The date itself is the record's identifier, so if you enter today's balance on two phones, there's one record for today and the later edit wins. There are no duplicates to clean up.

## What you give up

The app can tell you that you spent 4,000 yesterday. It can't tell you on what. You can add expenses with categories if you want that detail, and it shows how much of the total you haven't explained. It never depends on them.

It also believes your balance. If a friend pays you back and you don't record it, the balance goes up with no explanation. The app doesn't guess. It says how much the balance went up and asks you to add the income, so that the spending stays right.

## What I'd tell another developer

- Before building a form, ask whether the answer is already inside a number the person knows. One field that gets filled in beats ten that don't.
- Store what the person said. "Nothing spent" and "900" can look the same today and differ tomorrow.
- When a number is an estimate, mark it on the screen.
- For calculations, write a test about what must always be true, and give it random data.
