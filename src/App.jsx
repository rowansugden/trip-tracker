import { useEffect, useState } from "react";
import { TRIPS } from "./trips.js";
import { loadActivities, latestPoint, totals } from "./data.js";
import { placeName } from "./geocode.js";
import { Map } from "./Map.jsx";

const BASE = import.meta.env.BASE_URL; // "/trip-tracker/"
const REFRESH_MS = 10 * 60 * 1000; // re-check for new rides every 10 minutes while the page is open

function currentSlug() {
  const path = window.location.pathname;
  const rest = path.startsWith(BASE) ? path.slice(BASE.length) : path.replace(/^\//, "");
  return rest.replace(/\/.*$/, "");
}

export default function App() {
  const slug = currentSlug();
  const trip = TRIPS.find((t) => t.slug === slug);
  return trip ? <TripPage trip={trip} /> : <Home unknown={slug} />;
}

function Home({ unknown }) {
  useEffect(() => {
    document.title = "Rowan's Trip Tracker";
  }, []);
  return (
    <div id="home">
      <h1>Rowan's cycle trips</h1>
      {unknown && <p className="muted">No trip called "{unknown}".</p>}
      <ul>
        {TRIPS.map((t) => (
          <li key={t.slug}>
            <a href={`${BASE}${t.slug}/`}>{t.name}</a> <span className="muted">{t.dates}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TripPage({ trip }) {
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState(null);
  const [place, setPlace] = useState("…");

  useEffect(() => {
    document.title = `Rowan's ${trip.name} Tracker`;
  }, [trip]);

  // Load the trip's data, then re-check periodically. Only update state if something changed,
  // so the map isn't redrawn needlessly.
  useEffect(() => {
    let last = "";
    const load = () =>
      loadActivities(trip.view)
        .then((acts) => {
          const key = JSON.stringify(acts);
          if (key !== last) {
            last = key;
            setActivities(acts);
          }
          setError(null);
        })
        .catch((e) => setError(e.message));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [trip]);

  // Look up the place name whenever the latest location changes.
  const latest = latestPoint(activities);
  const latestKey = latest ? latest.join(",") : "";
  useEffect(() => {
    if (!latest) return;
    placeName(latest).then((name) => name && setPlace(name));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the coordinates, not the array identity
  }, [latestKey]);

  const { km, ascent } = totals(activities);

  return (
    <div id="siteContainer">
      <div id="siteHeader">
        <h2>{trip.heading}</h2>
        <h2 id="currentPlaceNameText">{error ? "Trip data unavailable" : place}</h2>
      </div>
      <div id="siteContent">
        <div id="mapContainer">
          <Map activities={activities} center={trip.center} zoom={trip.zoom} />
        </div>
      </div>
      <div id="siteFooter">
        {km > 0 && (
          <p id="tripStats">
            {km} km travelled &middot; {ascent} m ascent
          </p>
        )}
      </div>
    </div>
  );
}
