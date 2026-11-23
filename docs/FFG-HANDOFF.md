# FFG hand-off (for a dedicated flash-flood-guidance code chat)

Written Nov 23, 2026. Read this first, then `CLAUDE.md`, `docs/PLAN.md` ("FFG pipeline spec") and `docs/GUI.md`.
Owner: Justin (broadcast meteorologist; comfortable with PowerShell, Python and GitHub). He asks questions with the "card" UI when it fits.

## What the FFG is
For every one of 54 TV markets the repo publishes three Max layers, `Custom_FFG_{1,3,6}hr.kmz`: the NWS flash flood guidance (inches of rain needed
for flash flooding in 1, 3 or 6 hours) as colored contour bands over a 16:9 map box. Every market always has its three addresses; a market may
customize its colors (or hide bands) in the private configurator, otherwise it gets the Standard ramp. One config per market, shared by its stations.

    https://justingehrts.github.io/max-tools/markets/<market-id>/Custom_FFG_1hr.kmz      (also 3hr, 6hr; 54 markets x 3 = 162)
    https://justingehrts.github.io/max-tools/Custom_FFG_1hr.kmz                          (also 3hr, 6hr; legacy Ohio box, see "Open questions")
    https://justingehrts.github.io/max-tools/ffg/status.json                             (last run; see below)
    https://justingehrts.github.io/max-tools/markets/<market-id>/bins_1hr.png            (also 3hr, 6hr; preview bin maps for the configurator)
    https://justingehrts.github.io/max-tools/lines/<market-id>.json                      (county/state lines for the preview; from static/lines/)

A normal run writes 165 KMZs (162 + 3 legacy) in about 30 seconds on the runner.

## Where things live
| Path | What |
|---|---|
| `tools/build_ffg.py` | The builder. Downloads the data, converts to inches, smooths, then contours each market's box. `--only <market-id>`, `--grib <file>`, `--workers N`. Exit 2 = nothing usable (nothing written). One failing render never stops the others. Writes `site/ffg/status.json`. |
| `tools/carry_over.py` | Before deploying, restores any expected file this run did not produce from the live site, so a failed or partial run never deletes anything. |
| `tools/expected.py` | The list of every file the site must contain (FFG files, bin maps, status). New outputs must be listed here. |
| `tools/registry.py`, `schema/*.json`, `schema/config-test-vectors.json` | Loads/validates `markets.json` and `configs.json`. The same rules run in Python, in PHP (`configurator/api/lib.php`) and in the page JS, checked against shared test vectors. A bad entry is skipped with a warning and never breaks other markets. |
| `markets.json` | Market id, name, TV call signs, 16:9 map box (`bounds` = west, south, east, north). Hand-edited. `reference/make_markets.py` and `reference/contact_sheet.py` made and checked the boxes. |
| `configs.json` | One optional customization per market: `{market, updatedUtc, ffg: {colors: [7 x "#rrggbb" or "none"]}}`. Written only by the PHP save endpoint (it commits to this repo). At least one band must stay visible. |
| `configurator/src/lib.js` | `STANDARD`, `BOUNDS`, `PRESETS` (also used by the public page). Must match `tools/build_ffg.py`. |
| `tools/check_ramps.py`, `tests/test_ramps.py` | Check every preset: lightness changes in one direction and neighbouring bands stay distinguishable for normal, protan, deutan and tritan vision (Rosen et al. 2026, JOM). |
| `tools/make_county_lines.py`, `static/lines/` | Census county/state lines for the preview. |
| `reference/make_sample_kmz.py`, `reference/FFG_color_sample_*.kmz` | Made-up swath that shows all 7 bands, one KMZ per ramp, for trying colors in Max. |
| `docs/GUI.md`, `docs/PLAN.md` | Specs, decisions and the verified/unverified status list. |

## How it runs
- **One workflow:** `.github/workflows/build.yml` ("Build and publish site"). One Pages deploy replaces the whole site, so everything this repo publishes (FFG, public page `/`, demo `/demo/`, help images) is built in this one run.
- **Trigger:** a **cron-job.org** job POSTs to `.../actions/workflows/build.yml/dispatches` at :45 every hour (WPC posts the hourly mosaic at about :38). Setup and token notes: `docs/CRON.md`. GitHub's own `schedule: '45 * * * *'` stays as a slow backup (GitHub's scheduler is unreliable). Pushes that touch `tools/`, `schema/`, `configs.json`, `markets.json`, `content/`, `public/`, `configurator/src/`, `static/` or the workflow also run it, which is how a saved config goes live (the save endpoint commits `configs.json`).
- **Order:** checkout, Python packages, registry check, `build_ffg.py` (step marked `continue-on-error`), `carry_over.py`, `build_index.py` (public page), demo build, upload, deploy with one retry after 45 s, then a final "turn the run red" step.
- **Failure rule (ground rule):** a failed or partial data run must not delete or replace the last good files. Anything not rebuilt is restored from the live site, the site still deploys, and the run ends **red** so Justin gets the email. Test it with the manual `simulate` input (`ffg-fail`, `one-market-fail`, `deploy-retry`); verified on GitHub Nov 1.
- **Known flake:** the Pages deploy sometimes says "Found 0 artifact(s)" right after a good upload (seen about 3 times in 56 runs). The retry handles it. (The retired `ffg` repo had no retry; its Nov 21 failure was this.)
- **Data:** primary = WPC hourly 5 km national FFG mosaic (`ftp-wpc.ncep.noaa.gov/workoff/ffg/5kmffg_YYYYMMDDHH.g2`); fallback = the 6-hourly copy in the IEM archive. Every file is checked complete and must load before use. Fixed thresholds in inches: `[0, 0.5, 0.75, 1, 1.5, 2, 3, 10]` -> 7 bands, most urgent (lowest guidance) first.
- **Standard ramp (default since Nov 4):** `#6d001a #a20015 #cf2920 #ef5b3d #ee977e #ecc8c3 #f3f3f3`. Other presets: Reds, Blues, For dark maps. The old "Original" preset was removed Nov 19 (no market used it); the old ramp survives as `ORIGINAL` in `build_ffg.py` only for the legacy Ohio files.

## status.json (`ffg/status.json`)
`generatedUtc`, `source` and `grib` (which file was used), `rfcCycleUtc`, `built` (KMZs written), `failed` (list of `{file, error}`), `registryProblems`, `customRamps`, `seconds`.
The public page reads it: the FFG tab shows "Updated ... (N min ago)" in green, or "Warning: Outdated data" in red after **3 hours** (limits in `configurator/src/lib.js` `STALE_AFTER`), also red if the source file's own time is over 9 hours old (a stalled WPC feed), and a line naming any markets whose renders failed (they are still serving their last good files).

## What the FFG chat must not break
- The addresses above (54 markets x 3 hours). Stations load them by URL.
- The configurator contract: `configs.json` schema and `config-test-vectors.json` (Python, PHP and JS must agree), `STANDARD`/`BOUNDS` in sync between `build_ffg.py` and `lib.js`, and the preview inputs (`markets/<id>/bins_*.png`, `lines/<id>.json`).
- One workflow, one Pages deploy. New outputs go in `build.yml` and `tools/expected.py`.
- Everything typed into the page is untrusted; never put a GitHub token in browser code.
- Don't claim something works on GitHub unless it was run there. Tests: `python -m unittest discover tests` (54 pass), `node configurator/test_lib.js`.

## Boundary with the page/configurator chat
FFG chat owns: `tools/build_ffg.py`, `tools/carry_over.py`, `tools/expected.py`, `tools/check_ramps.py`, `markets.json`, ramps, `reference/`, FFG parts of the docs/tests.
Page chat owns: `public/`, `tools/build_index.py`, `configurator/` (and its HostGator deploy), `content/` (help text and screenshots), the app tabs. Changing a shared contract (`lib.js` presets, `configs.json` schema, `status.json` fields) means telling the other chat.

## Open questions and loose ends
1. **Legacy Ohio box at the site root** (`/Custom_FFG_{1,3,6}hr.kmz`, ORIGINAL ramp, box -85,38,-80,42). Built only as a drop-in for the old `justingehrts.github.io/ffg/` addresses. Justin says Max no longer uses the old addresses, so these are probably removable (then drop them from `build_ffg.py` and `expected.py`). Ask him. `CLAUDE.md` still has a ground rule "Never break existing URLs: justingehrts.github.io/ffg/..."; it is stale now that the old repo is retired and needs his edit.
2. **The old `justingehrts/ffg` repo:** its workflow was **disabled on Nov 23, 2026** (it kept failing on the deploy flake and nothing uses it). Its last deployed pages still resolve, frozen. Archiving the repo is optional and not done. Re-enable under that repo's Actions tab if ever needed.
3. **Hourly trigger:** confirm cron-job.org keeps firing at :45 and that the HostGator cron line has been deleted (duplicate runs are harmless but wasteful). Token expiry reminder: see `docs/CRON.md`.
4. Not verified: how the sample/preset colors look inside Max on air; the market boxes are "accepted as drafts" and Justin may adjust them later.

## Project manager
Justin tracks to-dos at https://justin-project-manager.fly.dev. `CLAUDE.md` has the exact command shapes: read open follow-ups for `justingehrts/max-tools` at the start of a session, and log loose ends there.
