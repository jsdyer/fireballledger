# Fireball Ledger

Explore the NASA/JPL CNEOS catalogue of reported fireballs, with a world map, date and energy filters, yearly counts, original source values, exports and retained catalogue comparisons. The public page works from saved data. It makes no browser requests to the JPL API and needs no API key.

<!-- coolcode:guide -->
Try **Catch a fireball**. Pick the distance a fireball would cover during one exposure, then move the shutter-speed slider. Open **Can one streak span two photos?** to compare two frames. At 1/60 s, move the delay from zero to 12.5 ms to see when the second segment disappears. **See report** opens the original entry velocity components. The estimate assumes a steady speed. The apparent length of a streak in a photo also depends on your viewpoint and lens.
Compare two fireballs at 38 km. One flashed above Manitoba and one above southern Africa. Their estimated impact energies differ by about 30 times. Switch to **Energy in light** to see why the ratio changes. Choose another height and follow either event to its original fields.
Use **Find fireballs near a place** to rank recorded positions within a radius of your city or coordinates. Start with **At least 1 kt**, then select a map point or an event time in the table to inspect its source values. Change the dates or energy threshold freely; the presets are optional. Events without reported coordinates remain in the ledger but are omitted from the map. **Save capture JSON** keeps the entire selected capture and its changes; **Export filtered CSV** saves only the current results. The capture date is when the catalogue was retrieved, not when the fireball occurred. The first capture is a baseline; later weekly captures show revisions to same-time records and records newly appearing or no longer present. A changed event time can appear as both an addition and an absence because the source provides no immutable event identifier.
<!-- /coolcode:guide -->

## Catch a fireball

[Try the January 30 puzzle](https://coolcode.ca/fireballledger/#shutter=2026-01-30&view=play) or [open the slider](https://coolcode.ca/fireballledger/#shutter=2026-01-30&view=answer). The event at 10:25:37 UTC has entry velocity components of −2.1, 68.8 and 17.7 km/s in the December 28, 2026 capture. The square root of the sum of their squares rounds to **71.1 km/s**. At that constant speed a fireball would travel 71,100 ÷ 60 = **1,185 metres** in 1/60 s. The distance is illustrative. Actual speed can change and a sensor report does not establish a visible exposure from any particular place.

For the two-frame example, the glow begins 75% of the way through frame A and lasts one exposure time. Frame A records the first quarter of the travel. The delay consumes up to the remaining three quarters, and frame B catches any remainder. The delay is local and excluded from shared links. The illustration makes no claim about a recorded event’s visible duration or the identity of an actual trail. Compare [Sky & Telescope’s examples](https://skyandtelescope.org/astronomy-news/satellite-or-meteor-dissecting-light-trails-in-your-sky-photos/) and review the original frames around a candidate.

**Next fireball** moves through qualifying reports by decreasing speed. **More fireballs & math** offers a full picker by UTC timestamp. Choose a different dated capture to play from its records. Only reports with unique timestamps and three usable [entry velocity components](https://cneos.jpl.nasa.gov/fireballs/) enter the game. The speed must be positive and match any saved `vel` value at one decimal place. The December 28 capture gives 352 rounds. Eleven other reports with velocity components failed the speed cross-check. All reports remain in the archive.

Edit `featured`, `shutters` and `opening` in `web/exposure.mjs` to change the initial UTC event or exposure presets. Rebuild as below. The build embeds the newest capture's playable times and computed speeds so the visitor can answer before the map loads. If that capture has no qualifying reports the normal archive remains available. A shared link carries the event time, view and optional shutter denominator. It opens the latest capture, falling back to a playable question if the event disappears. The January 30 shorthand points to the specific 10:25:37 UTC report.

## Match the height of peak brightness

[Open the two flashes](https://coolcode.ca/fireballledger/?flash=20260911011211&match=20091121205329&measure=impact#height). In the December 21, 2026 CNEOS capture, the peak at 54.4° N, 100.1° W on September 11, 2026 had an estimated impact energy of 0.67 kt. The peak at 22.0° S, 29.2° E on November 21, 2009 had 20 kt. The ratio is about 29.9. The reported optical energies of 24.6 and 1,120 in units of 10¹⁰ J give a different ratio of about 45.5. CNEOS uses an empirical, nonlinear relation to estimate impact energy.

The view compares events sharing a positive reported altitude in km above the reference geoid. Both events must have coordinates, positive values in both energy fields and unambiguous UTC timestamps. We compare the numeric source values exactly. The recorded precision does not imply equal physical heights. Markers show peak height, with schematic tails and horizontal spacing. Bars share a linear scale for the selected pair and measure. On a change of height the starting pair shows the extremes in that measure.

The selectors work independently of the map. **Find in the ledger** replaces the map filters with the chosen timestamp and opens the original fields. Shared links carry two UTC timestamps and a measure only. They use the newest capture available on load. A pair missing from a different capture falls back to the illustrated example, then to another valid pair. The labelled examples in `web/match.mjs` require the matching coordinates. Edit initial timestamps in `web/heights.mjs`. [Official CNEOS fields and scope](https://cneos.jpl.nasa.gov/fireballs/).

## What is here

- Complete unfiltered response captured on 2026-11-23: **1,074 reported events**, of which **888 have coordinates**, with event dates from 1988-04-15 through 2026-10-04. The live counts are derived from the selected capture, not these initial numbers.
- Date search, date range, minimum impact energy, missing-location and geographic filters. A North America window means 5–85° N and 170–50° W, not a country boundary.
- Equirectangular world map with clickable event points. The table provides the same accessible event selection. Circle radius uses a bounded log scale; the legend uses energy bands, not physical blast size.
- Yearly counts, detailed source fields, pagination, JSON and CSV exports.
- Weekly collection with API-version, shape, numerical, count and shrinkage checks. Failures do not replace the last successful deployment.
- A capture selector and changes stored with each capture. Up to 52 captures retained by default, independently of UI filters. Git history may preserve earlier committed files but is not an archival guarantee.

## Nearby records

The [13-capital comparison](https://coolcode.ca/fireballledger/canadian-fireball-distances/) is generated at build time from the newest retained capture. Choose a city or enter latitude, longitude and a radius to apply the same calculation to any capture. Existing date and energy filters still apply. The CSV includes the centre, search radius and rounded surface distance when a radius is active. Capture JSON retains the original records.

Distances use the haversine great-circle calculation with mean Earth radius 6,371.0088 km. They measure horizontal separation from the reported peak-brightness position. Missing positions stay unranked. Preset links accept `?near=halifax&km=500`; `?day=2024-07-25` selects a single UTC day. Custom coordinates stay in the browser. Named centres use the Nightfinder gazetteer and [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Meaning and limits

The [official CNEOS catalogue](https://cneos.jpl.nasa.gov/fireballs/) describes reports from U.S. Government sensors. It is not a complete record of every fireball, is not updated in real time, and CNEOS does not independently reanalyse the observations. Source values can be revised. Counts cannot establish changes in the true global meteor rate.

Peak brightness times are shown in UTC. Coordinates and altitude describe the peak-brightness event, not a ground impact or meteorite recovery site. Altitude is above the reference geoid. Radiated energy is in units of **10¹⁰ joules**; calculated impact energy is in **kilotons of TNT** and is an approximate inferred value. Null values stay missing. No missing location is placed at 0°, 0°.

Matching uses the source `date` field because the API has no immutable identifier. A record with the same date and different values is a field revision. An unmatched date is labelled newly appearing or no longer present, never proof that a physical event just occurred or disappeared. Date corrections can produce one record in each of those categories. Comparisons are withheld when collection parameters change. Changing the UI filters does not affect stored comparisons.

## Sources and API use

- [Fireball API v1.2 documentation](https://ssd-api.jpl.nasa.gov/doc/fireball.html)
- [SSD API fair-use policy](https://ssd-api.jpl.nasa.gov/doc/)
- [CNEOS fireball catalogue](https://cneos.jpl.nasa.gov/fireballs/)
- [Natural Earth public-domain land geometry](https://www.naturalearthdata.com/about/terms-of-use/) from the [maintainer's 1:110m data](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson).

The collector makes **one serial request** per refresh, sends an application-specific User-Agent with a contact, validates the API version and caches results. It does not loop or retry after a failure. No JPL API is embedded in the website. This design follows the API's restriction on browser embedding and minimizes redundant requests. Weekly collection is adequate for this delayed catalogue; avoid high-frequency polling. No NASA/JPL logos or endorsement claims are used.

The map's downloaded geometry is rounded to three decimal places and contains no third-party map service requests. Its original source and license are recorded in `web/data/PROVENANCE.md`. JPL source values retain their attribution; no ownership or exclusive license over them is claimed.

## Expand or customize

Edit **`web/config.json`**:

| Setting | What it changes |
| --- | --- |
| `apiParameters` | Official JPL query fields. Default `{"vel-comp":"true"}` requests the full catalogue plus entry-velocity components. Optional `date-min`, `date-max`, `impact-e-min`, `req-loc`, `limit`, etc. must use the documented API names and units. |
| `acceptedApiVersions` | Accepted source versions. Change only after reviewing JPL's current documentation and the parser. |
| `retainCaptures` | 2–104 captures; default 52 weekly captures. |
| `minimumRecords` / `maximumRecords` | Collector safeguards, not a fixed starter list size. Default 1–10,000. A legitimate empty result is rejected to avoid replacing a useful published catalogue; broaden an overly narrow source query. |
| `maximumDropFraction` | Reject unexpected shrinkage with the same query, default 25%. Investigate any failure before relaxing it. |
| `userAgent` | Keep the product name/version and a correct maintainer contact. |
| `presets` | Additional convenient browser filters; all data remains searchable. |
| `pageSize` | Rows per page, clamped to 5–100 in the UI. |

For example, add a fifth preset without changing code:

```json
{"label":"Southern sky, 0.5 kt+","minEnergy":0.5,"region":"south"}
```

Accepted preset `region` values are `all`, `north`, `south`, `north-america`; `location` values are `all`, `known`, `missing`. `label` is displayed as text. Every preset starts with reset date/search controls. A configuration-expansion test covers adding a new preset.

To collect a narrower source window, add `"date-min":"2000-01-01"` inside `apiParameters`. Old captures remain selectable with their original scope. The next capture starts a new comparison baseline; the UI does not compare differently filtered source responses. Remove that field to restore the full catalogue.

**Editing and pushing source/config rebuilds the app but does not automatically fetch JPL.** After changing collection settings, run **Fireball Ledger · Capture, check and publish** in GitHub Actions with **refresh** checked. A weekly Monday 10:23 UTC schedule also collects and publishes; GitHub schedules may be delayed or disabled after repository inactivity. UI-only changes need only a normal push. This makes code publication and data retrieval explicit and avoids redundant source requests.

To do it locally:

```sh
python3 scripts/refresh.py
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
```

`--input /path/to/official-response.json` validates an already-downloaded official API response without another API request. The standard build is offline. Workflow collection changes are committed only after tests and browser checks pass; failed collection/checks stop publication.

## Privacy and deployment

Filters run in browser memory and no searches are submitted to JPL. Data and map files are served from the same site. Downloads are generated locally. The shared CoolCode page counter records aggregate tool opens; it does not receive these filter values. There is no local-storage retention or private upload.

App source is under `web/`, collector/build under `scripts/`, application and collector tests under `tests/`. `dist/` is generated and ignored. GitHub Pages publishes successful main-branch builds; pull requests never deploy. No custom domain or Cloudflare Worker is needed for this app.

<!-- schedule-reliability -->
## Schedule reliability

GitHub Actions schedules refreshes through [pages.yml](.github/workflows/pages.yml). GitHub can disable public schedules after 60 days of inactivity. The weekly [schedule guard](.github/workflows/schedule-guard.yml) asks GitHub to keep the listed workflows and the guard itself enabled. It can restore workflows disabled for inactivity, respects manual disables and never collects data.

The [CoolCode VPS watchdog](https://github.com/jsdyer/jsdyer.github.io/tree/main/services/refresh-watchdog) checks the central registry every five minutes. With GitHub App access, it can request an overdue run through GitHub Actions after a grace period. A dispatch alone does not confirm publication. Compare the [run history](https://github.com/jsdyer/fireballledger/actions) with the [published freshness data](https://coolcode.ca/fireballledger/data/status.json).
<!-- /schedule-reliability -->
