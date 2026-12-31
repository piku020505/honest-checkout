# Tracking plan

| Event | Fires when | Saved |
|---|---|---|
| `start` | "I'm 18 or over. Open the app" is pressed, first time only | Random ID, group |
| `finish` | The last question is answered, or the page closes after the order decision | ID, group, ordered or left, basket value, fee guess, clarity, would use again, seconds |
| `check` | I test that saving works | Nothing about a visitor. Never counted |

**Checks**

- The server works out the group from the ID. The page can't send one.
- Values outside the allowed range are refused.
- One visitor counts once. If two finishes arrive, the one with answers is kept.
- Preview links save nothing.
- Visits before the 31 December rebuild sit under `s/`, `f/`, `s2/` and `f2/` and are not counted. Current visits are under `s3/` and `f3/`.
- Dish choices, extras, address, payment choice and notes are not sent. The cart and order history stay in the browser.
- Only the first order or walk-away counts. The app stays usable after that.
- The count can be up to 15 minutes old, or a little more when the page has been quiet.

**Not saved in the study data:** name, phone, email, location.
