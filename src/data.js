import polyline from "@mapbox/polyline";
import { DATA_BASE_URL } from "./trips.js";

// Load a trip's public view, published by my-strava-dataset. Activities are sorted oldest first.
export async function loadActivities(view) {
  const res = await fetch(`${DATA_BASE_URL}/${view}.json`, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Couldn't load trip data (HTTP ${res.status})`);
  const data = await res.json();
  return data.activities ?? [];
}

// An activity's route as [[lng, lat], ...], the order Mapbox expects. Empty if it has no route.
export function routeOf(activity) {
  const encoded = activity?.map?.summary_polyline;
  if (!encoded) return [];
  return polyline.decode(encoded).map(([lat, lng]) => [lng, lat]);
}

// End of the most recent route: "where Rowan is now" (or was at the end of the trip).
export function latestPoint(activities) {
  for (let i = activities.length - 1; i >= 0; i--) {
    const route = routeOf(activities[i]);
    if (route.length) return route[route.length - 1];
  }
  return null;
}

export function totals(activities) {
  const metres = activities.reduce((sum, a) => sum + (a.distance || 0), 0);
  const ascent = activities.reduce((sum, a) => sum + (a.total_elevation_gain || 0), 0);
  return { km: Math.round(metres / 100) / 10, ascent: Math.round(ascent) };
}
