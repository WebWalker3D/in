# Verification — in 1.0.0

Verified December 11, 2026 (America/New_York).

## Automated checks

`npm run check` completes successfully on Node.js 24.24.0. It syntax-checks all nine JavaScript source and infrastructure files, runs **49 tests**, and builds the static distribution. CI repeats these checks on Node.js 22 with exact-SHA-pinned official GitHub actions.

| Area | Coverage |
| --- | --- |
| Content and generation | All 72 cards, all 648 tone/effort combinations, per-path rotation, stable retuning, malformed inputs, invalid randomness, immutable catalog |
| Persistence | Save, variant updates, duplicate handling, moments, reload, valid backup round-trips, malformed backup rejection, prototype keys, UTF-8 limits, capacity limits, blocked/quota storage, failed clearing, safe refresh |
| Image export | Complete title/quote/action rendering, long words and Unicode, 800-character imported lines, separate text bounds, filename and URL cleanup, missing canvas and encoding failures |
| Static build | Clean runtime-only distribution, deterministic hashing, asset/module invalidation, license inclusion, source preservation, symlink rejection |
| Offline shell | Scope-specific caches, subpath installation, cached navigation/module fallback, safe old-cache cleanup, excluded external/query/write requests, redirected-response rejection |
| Development server | Real HTTP responses and MIME types, hidden-file and source-directory rejection, malformed paths, traversal and symlink denial, preview arguments |

The checked production output contains **14 files, approximately 272 KiB total** before HTTP compression. The 1086 × 1448 WebP portal artwork is approximately 86 KiB. The distribution has no third-party runtime or build package dependencies.

## Browser checks

The working app was reviewed in Chromium through the managed browser preview.

- The hero, generated spark, scaled action, modal flow, collection, and attribution were inspected visually.
- Selecting a pathway changed its content. Changing voice or effort retained the same idea while changing the words or action.
- Saving a spark updated the collection.
- The optional timer started and paused.
- Completing an attempt opened reflection; saving a development-only note created a constellation point.
- Reloading retained the saved spark and reflection.
- Collection tabs changed with the keyboard arrow keys.
- A real PNG download completed through the browser.
- Responsive frames at 390, 320, and 768 CSS pixels were inspected. After correcting narrow-layout controls and an intrinsic-width issue, the document width matched the viewport width in each frame (375, 305, and 753 pixels of available content width with browser scrollbars).

The screenshot in `docs/screenshots/in-desktop.jpg` is captured from the real running application. Its collection counter reflects disposable development-only data in that preview browser, not bundled sample records. New browsers begin with an empty collection.

## Practical limits

Browser review was performed in Chromium, including narrow frame viewports; this is not a claim of testing on physical phones, Safari, Firefox, every assistive technology, or every hosting provider. Offline behavior has automated service-worker tests; it was not separately exercised in a physical device flight mode.

The generator is an authored inspiration and reflection experience. These checks establish implemented behavior and data handling, not a measured psychological or clinical benefit. Collections are local to a browser profile, and backups are readable JSON. The app does not provide cross-device synchronization.
