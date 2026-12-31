# Experiment brief

Written 27 December 2026. Later the same day I rebuilt the app with a full menu, changed the charges from ₹52 to ₹48 and added a ₹99 minimum order. Visits to the first version are not counted.

On 31 December 2026 I rebuilt the app again so it works like a real delivery app: 41 dishes, search, item options, payment choice and order tracking. The charges, the ₹99 minimum and the difference between the groups stayed the same. The 2 starts and 1 finish from before that date are not counted.

**Question.** Does showing charges on the menu cost orders, and what does it do for clarity?

**Groups.** Late fees or upfront fees, 50/50, set by a random ID. Same menu, same ₹48 of charges, same ₹99 minimum, same bill, same way out.

| Role | Measure |
|---|---|
| Main | People who place the order, out of people who start |
| Second | "The app was clear about what I would pay", 1 to 5 |
| Second | "I would use this app again", 1 to 5 |
| Second | How far off people are when they recall the fees |
| Health | Starters per group. The test is void if the split fails at p below 0.001 |

**Limit.** 10 points. It is the smallest loss I can rule out with 400 people per group (about 80% power if there is no real loss).

| Result | Decision |
|---|---|
| Whole 95% range is a loss under 10 points, and clarity is higher | Show charges on the menu |
| Whole 95% range is a loss over 10 points | Show fees in the cart, and test a lower fee |
| Range covers 10 points | Not settled. Size a bigger test |

**Stop.** 800 finishers or 31 March 2027, whichever is first. No reading results by group before that. If it falls short, publish it and call it underpowered.

**Known weak spots.** No real money is spent. Most visitors will be students from my own links. One visit says nothing about people coming back. Clearing the browser lets someone take part twice.
