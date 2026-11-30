# FiberRing

A gentle, interactive prototype for building everyday fiber habits. Plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Run it

Open `dist/index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 4173 --directory dist
```

Then visit http://localhost:4173.

## Flow

**First launch:** the app opens on Today with the tab bar dimmed and a bottom sheet asking people to set up their plan. **Start setup** begins onboarding; **Not now** (or Esc) closes the sheet, and Today, Progress and Preferences show empty states with a **Complete setup** button until onboarding is done.

**Onboarding (once):** Check-in (select foods, then confirm weekly frequencies on the **Your staples** screen) → Swaps (choose alternatives for the meal plan) → Habit (choose a meal, food, and portion) → Setup overview (review or edit all three choices) → set a required daily reminder in an overlay; saving it finishes setup and opens Today. Check-in, Staples, Swaps and Habit appear in the progress bar.

**After setup:** bottom navigation with **Today**, **Progress** and **Preferences**. The first time Today opens after onboarding, a three-step tour highlights each tab and explains what it's for (Next / Skip, Esc to skip). It shows once; **Show app tour** on Preferences replays it. Preferences summarizes the setup choices and lets you edit the daily reminder time.

The daily goal is +15 g of added fiber. State is saved in `localStorage` under `fibrering-v1`. Use **Restart** on the Progress tab to clear it.

## Staples and swaps

The staples catalog (`STAPLES`, grouped by `CATS`) and each staple's swap options with fiber per portion (`SWAPS`) are at the top of `dist/app.js`. Times per week is stored per staple and is shown for context; fiber estimates assume one swap a day. Options are in curated order: the first 3 are the closest match to the staple that still add fiber. Options listed under `examples` are brand-dependent product values. Swaps people add themselves need a fiber value (and, for their own staples, the usual staple's fiber) so they count toward progress, and can be removed with the × next to them.

## Files

- `dist/index.html`: page shell and phone frame
- `dist/styles.css`: styles
- `dist/app.js`: state, rendering and event handling

Fiber estimates come from USDA, USDA/HHS and VA reference tables (linked in the app). Values vary by brand and preparation.

## Photos and fonts

- Screen header photos are free photos from [Unsplash](https://unsplash.com) (Unsplash License), loaded from `images.unsplash.com` and listed in `dist/photos.js`. They need a network connection; without one a gray placeholder shows.
- Body text uses **Saans** (Regular and Medium web files in `dist/fonts/`, from a purchased Displaay license); titles use Fraunces. Check that the Saans license covers where this prototype is published.
