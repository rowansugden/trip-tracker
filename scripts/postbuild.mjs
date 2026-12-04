// After `vite build`: give every trip a real page at dist/<slug>/index.html, so links like
// /trip-tracker/lejog/ load directly on GitHub Pages (which has no server-side routing).
// 404.html catches anything else and shows the home page's list of trips.
import { copyFileSync, mkdirSync } from "node:fs";
import { TRIPS } from "../src/trips.js";

const index = "dist/index.html";
for (const { slug } of TRIPS) {
  mkdirSync(`dist/${slug}`, { recursive: true });
  copyFileSync(index, `dist/${slug}/index.html`);
}
copyFileSync(index, "dist/404.html");
console.log(`Trip pages: ${TRIPS.map((t) => t.slug).join(", ")} (+ 404.html)`);
