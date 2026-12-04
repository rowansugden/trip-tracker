import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import starImg from "./star-48.png";
import { routeOf, latestPoint } from "./data.js";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN ?? "";

const ROUTE_COLOUR = "#FF0";
// Hide road/tunnel/bridge/ferry layers so the routes stand out; keep place-name labels.
const HIDDEN_LAYERS = /^(road|tunnel|bridge)-|^ferry(-auto)?$|^aerialway$/;

function dot(size, style) {
  const el = document.createElement("div");
  el.className = "marker";
  Object.assign(el.style, { width: `${size}px`, height: `${size}px`, ...style });
  return el;
}

export function Map({ activities, center, zoom }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const hasFlownRef = useRef(false);
  const [styleReady, setStyleReady] = useState(false);

  // Create the map once. Data updates are drawn by the next effect, so a refresh doesn't
  // reset the reader's pan/zoom or replay the fly-to.
  useEffect(() => {
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/satellite-streets-v11",
      center,
      zoom,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl(), "top-right");
    // "style.load" fires once the style is ready, without waiting for every tile ("load" does),
    // so roads are hidden and routes drawn sooner, even on slow connections.
    map.once("style.load", () => {
      for (const layer of map.getStyle().layers) {
        if (HIDDEN_LAYERS.test(layer.id)) map.setLayoutProperty(layer.id, "visibility", "none");
      }
      setStyleReady(true);
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- create once; center/zoom are only the initial view
  }, []);

  // Draw routes and markers whenever the activities change.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReady) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    for (const layer of map.getStyle().layers) {
      if (layer.id.startsWith("route-")) {
        map.removeLayer(layer.id);
        map.removeSource(layer.id);
      }
    }

    activities.forEach((activity, i) => {
      const route = routeOf(activity);
      if (route.length < 2) return;
      const id = `route-${i}`;
      map.addSource(id, {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: route } },
      });
      map.addLayer({
        id,
        type: "line",
        source: id,
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": ROUTE_COLOUR, "line-width": 2 },
      });
      for (const point of [route[0], route[route.length - 1]]) {
        const marker = new mapboxgl.Marker(dot(10, { backgroundColor: "yellow" })).setLngLat(point).addTo(map);
        markersRef.current.push(marker);
      }
    });

    const latest = latestPoint(activities);
    if (latest) {
      const star = dot(24, { backgroundImage: `url(${starImg})`, backgroundSize: "100%" });
      markersRef.current.push(new mapboxgl.Marker(star).setLngLat(latest).addTo(map));

      // Fly to the latest location once, the first time data arrives.
      if (!hasFlownRef.current) {
        hasFlownRef.current = true;
        setTimeout(() => {
          map.flyTo({ center: latest, zoom: 11, speed: 1, curve: 1, easing: (t) => t, essential: true });
        }, 1000);
      }
    }
  }, [activities, styleReady]);

  return <div className="map-container" ref={containerRef} />;
}
