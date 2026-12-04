// Reverse-geocode a point to "Town, County" using Geoapify.
// The key is a browser key (it ends up in the built site, like the Mapbox token), so restrict it to
// rowansugden.github.io in the Geoapify dashboard. It's injected at build time and kept out of git.
const GEOAPIFY_KEY = import.meta.env.VITE_GEOAPIFY_KEY;

export async function placeName([lng, lat]) {
  if (!GEOAPIFY_KEY) return null;
  const params = new URLSearchParams({ lat: String(lat), lon: String(lng), apiKey: GEOAPIFY_KEY });
  try {
    const res = await fetch(`https://api.geoapify.com/v1/geocode/reverse?${params}`);
    if (!res.ok) return null;
    const p = (await res.json()).features?.[0]?.properties;
    if (!p) return null;
    const locality = p.city || p.town || p.village || p.suburb || p.municipality;
    const region = p.county || p.state || p.country;
    return [locality, region].filter(Boolean).join(", ") || null;
  } catch {
    return null;
  }
}
