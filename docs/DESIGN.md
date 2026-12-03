# Design notes

**Brief:** match Google Flow's look (black canvas, icon sidebar, rounded tiles, glass pills) for a private, local Flow Takeout viewer. The look is borrowed on purpose; the craft is in the motion and the details.

**Motion verb: lift and settle.** Things rise a few pixels on a long soft ease and come to rest. Nothing bounces, nothing waits on itself.

| Token | Value |
|---|---|
| `--ease-lift` | `cubic-bezier(0.16, 1, 0.3, 1)` (arrivals, hovers, flights) |
| `--ease-soft` | `cubic-bezier(0.2, 0, 0, 1)` (fades, colour) |
| Hover | 160 to 450 ms, lift 3 to 4 px with a soft shadow |
| Arrivals | 550 ms, first screen only, 28 ms apart, 16 items at most |
| Photo flight | 460 ms in, 380 ms out |

**Signature moment:** the photo you click lifts out of the wall and settles into the viewer; closing flies it back to its tile (`flyIn`, `closeViewer` in `assets/js/app.js`). It moves by transform plus a crop, so it never animates layout.

**Other motion:** page cross-fade with the header and sidebar held still; photos fade in over a shimmer; grid size, layout and sidebar changes glide each photo to its new place (`flowRelayout`); selecting pops the circle and presses the photo in; the selection bar and sheets rise; the intro column settles in and a quiet wall of tiles drifts beside it; the mark turns a quarter on hover.

**Rules:** transform and opacity only where it can be helped; every animation is off under `prefers-reduced-motion` (CSS and the JS paths); text is visible from the first paint (the intro rises, it does not fade); no animation replays on filtering or scrolling.

**Type:** Google Sans (open licence), weights 400 and 500 only.
