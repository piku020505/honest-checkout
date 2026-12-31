# The price of an honest checkout

[![An empty steel tiffin stacked off balance on bricks against a dark green wall](images/cover-still.jpg)](https://honest-checkout-delta.vercel.app)

![The menu and cart in the mock delivery app](images/screenshot.png)

**Take part:** https://honest-checkout-delta.vercel.app

**Plan and live count:** https://honest-checkout-delta.vercel.app/plan

If a delivery app shows its charges on the menu, does it lose orders? I couldn't find a public Indian test that answers it, so I built Elevenish, a mock late-night delivery app, to run one.

**Status:** open since 27 December 2026. No results yet. The live count is on the plan page.

Each visitor fills a cart and then orders or walks to a canteen. Half see the ₹35 delivery and ₹13 handling charges on the menu. Half first see them in the cart. The bill is the same.

- The decision for each possible result is already written: [EXPERIMENT.md](EXPERIMENT.md)
- What gets saved, and when: [TRACKING.md](TRACKING.md)
- Results by group stay hidden until 800 people finish or 31 March 2027.

## How it is built

Two static pages and two small functions on Vercel. `build.js` downloads the food photos, which are credited on the plan page. Each visit is saved as one file name in private storage, so there is no database. `lib/study.js` holds the rules and `npm test` checks them.

To look around without being counted, open [`/?preview=late`](https://honest-checkout-delta.vercel.app/?preview=late) or [`/?preview=upfront`](https://honest-checkout-delta.vercel.app/?preview=upfront).

Photos in the screenshot include noodles by [André Luís](https://www.flickr.com/photos/andr3/8042027844/), fries by [Ivana Sokolović](https://www.flickr.com/photos/105392694@N02/13423383565), sandwich by [Suzette](https://www.flickr.com/photos/suzettesuzette/3863098026), French toast by [Yvette Tan](https://www.flickr.com/photos/glossmania/20739081996). [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), cropped.
