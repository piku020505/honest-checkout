# The price of an honest checkout

[![An empty steel tiffin stacked off balance on bricks against a dark green wall](images/cover-still.jpg)](https://honest-checkout-delta.vercel.app)

![Home, item page, cart and order tracking in the mock delivery app](images/screenshot.png)

**Take part:** https://honest-checkout-delta.vercel.app

**Plan and live count:** https://honest-checkout-delta.vercel.app/plan

If a delivery app shows its charges on the menu, does it lose orders? I couldn't find a public Indian test that answers it, so I built Elevenish, a mock late-night delivery app, to run one.

**Status:** open since 27 December 2026. The count restarted on 31 December, when I rebuilt the app. No results yet. The live count is on the plan page.

Each visitor fills a cart and then orders or walks to a canteen. Half see the ₹35 delivery and ₹13 handling charges on the menu. Half first see them in the cart. The bill is the same.

- The decision for each possible result is already written: [EXPERIMENT.md](EXPERIMENT.md)
- What gets saved, and when: [TRACKING.md](TRACKING.md)
- Results by group stay hidden until 800 people finish or 31 March 2027.

## How it is built

The app is plain HTML, CSS and JavaScript with two small functions on Vercel. It has a home screen, search, item options, a cart, order tracking and order history, and it can be added to a phone's home screen. The menu is in `public/menu.js`. `build.js` downloads the food photos, which are credited on the plan page. Each visit is saved as one file name in private storage, so there is no database. `lib/study.js` holds the rules and `npm test` checks them.

To look around without being counted, open [`/?preview=late`](https://honest-checkout-delta.vercel.app/?preview=late) or [`/?preview=upfront`](https://honest-checkout-delta.vercel.app/?preview=upfront).

All 41 food photos are from Flickr through Open Images, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), cropped. Every photographer is credited at the bottom of the [plan page](https://honest-checkout-delta.vercel.app/plan). The screenshot shows noodles by [André Luís](https://www.flickr.com/photos/andr3/8042027844/), aloo paratha by [Rownak  Jahan](https://www.flickr.com/photos/banglarecipes/8515177274), aloo tikki by [Carlosficto](https://www.flickr.com/photos/92777967@N05/8609623513), grilled corn by [Naotake Murayama](https://www.flickr.com/photos/naotakem/20013197395), burger by [Janine](https://www.flickr.com/photos/geishabot/1973833203), fries by [Ivana Sokolović](https://www.flickr.com/photos/105392694@N02/13423383565), iced coffee by [Alper Çuğun](https://www.flickr.com/photos/alper/14393277968), chai by [MonkeyMyshkin](https://www.flickr.com/photos/monkeymyshkin/42816272), lime soda by [punctuated](https://www.flickr.com/photos/lainetrees/5550959064) and cookie by [Jamison Judd](https://www.flickr.com/photos/jamisonjudd/4810986199).
