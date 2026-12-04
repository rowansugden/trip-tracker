# trip-tracker

Maps of Rowan's cycle trips, one page per trip, showing every ride's route, the latest location, and distance and ascent totals.

**Live:** https://rowansugden.github.io/trip-tracker/

| Trip | Page |
|---|---|
| NC500 (Aug 2026) | https://rowansugden.github.io/trip-tracker/nc500/ |
| Rhine (Aug–Sep 2022) | https://rowansugden.github.io/trip-tracker/rhine/ |
| Land's End to John o' Groats (Jun 2022) | https://rowansugden.github.io/trip-tracker/lejog/ |

It replaces three near-identical Create React App sites that were on Firebase Hosting. Their Firebase projects were shut down on 2026-12-04, so those URLs no longer work. The code is still in `~/Projects/_RowanOnline/rowanspage/`:
- `rowanspage/Lejog/app` (strava-dashboard-17504.web.app)
- `rowanspage/EuropeCycle/app` (europe-cycle.web.app)
- `rowanspage/ScotlandTrip` (scotland-trip-48e7e.web.app)

It's based on the Scotland Trip version: satellite map with place names, roads hidden, and a map that doesn't reset when data refreshes.

## How it works

```mermaid
flowchart LR
    ds["my-strava-dataset (private)<br/>views.toml: one view per trip"]
    pub[("my-strava-public (GitHub Pages)<br/>lejog.json · rhine.json · nc500.json")]
    site["trip-tracker (GitHub Pages)<br/>/trip-tracker/&lt;trip&gt;/"]
    mapbox["Mapbox<br/>satellite map"]
    geo["Geoapify<br/>place name"]

    ds -->|"publishes filtered rides"| pub
    site -->|"fetch on load + every 10 min"| pub
    site --> mapbox
    site --> geo
```

- **Data:** each trip page loads its view from `https://rowansugden.github.io/my-strava-public/<view>.json`. Views are defined in [my-strava-dataset's `views.toml`](https://github.com/rowansugden/my-strava-dataset/blob/main/views.toml), which controls dates, rides only, public activities only, and the five fields published. The site never sees anything else. No Firebase, no database credentials.
- **Freshness:** new rides appear within the dataset's update schedule (hourly or daily, set by its `FETCH_MODE`). Open pages re-check every 10 minutes. Data changes don't need a redeploy.
- **Latest location:** the end of the most recent ride. It gets a star on the map, and its place name comes from Geoapify.
- **Pages:** `scripts/postbuild.mjs` writes a copy of the app at `dist/<slug>/index.html` for each trip, so trip URLs work on GitHub Pages. Any other URL shows the list of trips.

## Adding a trip

1. In **my-strava-dataset**, add a view to `views.toml` (copy an existing trip's) with the trip's dates, then push. It's published on the next run, or straight away via Actions → *Update Strava dataset* → **Run workflow**.
2. Here, add an entry to [`src/trips.js`](src/trips.js): slug, view name, display name, heading, and a starting map position. Push, and GitHub Actions rebuilds and deploys the site in about a minute.

For a trip that's under way, set the view's `start_date_to` to the planned end date, and switch the dataset to `FETCH_MODE=hourly` for the duration.

## Keys

The site uses two **browser keys**. They're visible in the built site by design, so their protection is restricting them to this site's address:

| Key | Used for | Restrict it |
|---|---|---|
| Mapbox access token (`pk.…`) | The map | Mapbox account → Tokens → URL restrictions: `https://rowansugden.github.io/*` (plus `http://localhost:5173/*` for local dev) |
| Geoapify API key | Place name of the latest location | Geoapify dashboard → API key → allowed origins/referrers, same as above |

They're kept **out of git**: GitHub Actions passes them in from the repo secrets `MAPBOX_TOKEN` and `GEOAPIFY_KEY`, and locally they're in `.env.local` (git-ignored):

```
VITE_MAPBOX_TOKEN=pk....
VITE_GEOAPIFY_KEY=...
```

## Local development

```sh
npm install
npm run dev        # http://localhost:5173/trip-tracker/  (e.g. …/trip-tracker/lejog/)
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
```

Built with Vite + React. Map by mapbox-gl; polylines decoded with @mapbox/polyline.
