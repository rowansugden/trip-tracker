// The trips this site shows. Each trip gets its own page at /trip-tracker/<slug>/.
//
// `view` is the name of a [views.<name>] table in my-strava-dataset/views.toml, which decides
// which activities (dates, types, visibility) and fields are published for this trip.
//
// To add a trip:
//   1. add a [views.<name>] to my-strava-dataset/views.toml and push (published on the next run,
//      or straight away with "Run workflow")
//   2. add an entry below and push. GitHub Actions rebuilds and deploys the site.

export const DATA_BASE_URL = "https://rowansugden.github.io/my-strava-public";

export const TRIPS = [
  {
    slug: "scotland",
    view: "scotland",
    name: "Scotland Trip",
    dates: "Aug 2026",
    heading: "Rowan's most recent Scotland Trip location:",
    center: [-4.5, 57.5], // initial map view, [lng, lat], before flying to the latest location
    zoom: 6,
  },
  {
    slug: "europe",
    view: "europe",
    name: "Europe Cycle",
    dates: "Aug–Sep 2022",
    heading: "Rowan is currently cycling through:",
    center: [4.5, 49.5],
    zoom: 5,
  },
  {
    slug: "lejog",
    view: "lejog",
    name: "Land's End to John o' Groats",
    dates: "Jun 2022",
    heading: "Rowan's most recent LEJOG location:",
    center: [-4, 55],
    zoom: 4.8,
  },
];
