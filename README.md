# Atlas.ly — Travel Explorer

An interactive, booking-free travel discovery web app (**"Wander first. Worry never."**) built with plain HTML, CSS, and vanilla JavaScript using free, keyless public APIs.

## Project Structure

```text
Travel-Explorer/
├── index.html                 # Entry landing page, live Explorer, carousel & lightbox
├── pages/
│   ├── map.html               # Interactive Leaflet World Map & country/place guide
│   ├── saved.html             # Daydream Board for bookmarked places & personal notes
│   ├── stories.html           # Community Explorer Stories & photo review wall
│   ├── planner.html           # Smart Packing Assistant with live destination weather
│   ├── style.css              # Forest Light & Midnight Navy Dark themes + shared styles
│   └── planner.css            # Packing Assistant layout & dark mode styles
├── script/
│   ├── saved-store.js         # Shared localStorage bookmark store & theme/nav shell
│   ├── script.js              # Home UI, carousel, Geocoding/Wiki/Commons APIs & lightbox
│   ├── map.js                 # Map pins, reverse-geocoding & country/photo fallbacks
│   ├── saved.js               # Saved places grid, region/text filters & note editing
│   ├── stories.js             # Community stories feed, search & canvas image compression
│   └── planner.js             # Weather-aware packing checklist generator & saved trips
└── assets/
    ├── atlasly-logo.png       # Brand logo
    └── alpine-lake.png        # Hero background & fallback image
```

## Features & Pages

- **Sticky Navigation & Theme Toggle** — Consistent header across all 5 pages (`Explore`, `World Map`, `Saved` count badge, `Why Atlas.ly`, `Packing Assistant`, `Stories`, `FAQ`) with a Sun/Moon button switching between **Forest Light** (`#18332d` / `#f5f2eb`) and **Midnight Navy Dark** (`#1b2845` / `#0e1422`), persisted in `localStorage`.
- **Live Destination Explorer (`index.html`)** — Search any city, island, or country, pick curated chips, or click **Random place** to fetch live coordinates, elevation, timezone, Wikipedia overview, and up to 4 Wikimedia Commons photos.
- **Zoomable Photo Lightbox** — Click the featured photo to open a full-screen viewer with left/right arrows, `100%–300%` zoom (buttons, wheel, double-click, `+`/`-`/`0`), drag-to-pan, and `Escape` to close.
- **Destination Carousel & Modal (`#explore`)** — 9 destination cards with continent filters, drag-to-scroll, progress bar, pagination dots, **Auto-wander**, and a `<dialog>` details modal.
- **Interactive World Map (`map.html`)** — Leaflet + OpenStreetMap map with continent pins, country/city search, and click-anywhere reverse geocoding showing flags (`flagcdn`), capitals, population (World Bank), languages, currencies (`world-countries`), and cascading Wikipedia/Wikimedia summaries & photos.
- **Saved Places / Daydream Board (`saved.html`)** — Bookmark destinations from any page, filter by continent or keyword, and write personal notes saved in `localStorage`.
- **Explorer Stories (`stories.html`)** — Read featured travel postcards, filter stories, and publish your own rated travel notes with up to 4 client-side compressed photos (`localStorage`).
- **Smart Packing Assistant (`planner.html`)** — Generate trip-type & duration packing checklists, fetch live destination forecasts via Open-Meteo to suggest cold/rain gear, track packing progress, add custom items, and save multiple lists locally.

## Free Keyless APIs Used

- **Open-Meteo Geocoding & Weather Forecast** (`geocoding-api.open-meteo.com`, `api.open-meteo.com`) — Forward geocoding and live weather-driven packing suggestions.
- **OpenStreetMap Nominatim** (`nominatim.openstreetmap.org`) — Landmark fallback and click-to-reverse-geocode lookups.
- **Wikipedia Search & REST API** (`en.wikipedia.org`) & **Wikimedia Commons API** (`commons.wikimedia.org`) — Place summaries, links, and scenic photos (`origin=*`).
- **world-countries** (`cdn.jsdelivr.net/npm/world-countries@5/countries.json`), **flagcdn.com**, and **World Bank API** (`api.worldbank.org`) — Country profiles, flags, and live population counts.
- **Leaflet.js + OpenStreetMap** — Interactive map tiles and pins.

## Typography & Styling

- Styled in `pages/style.css` and `pages/planner.css` using CSS custom properties (`--forest`, `--cream`, `--sand`, `--gold`, `--ink`, `--muted`) and `[data-theme="dark"]` overrides.
- Uses **DM Serif Display** for headings and **DM Sans** for UI and body copy (loaded via Google Fonts).
- Responsive breakpoints across desktop, tablet (`1120px`, `1020px`, `900px`), and mobile (`760px`, `620px`, `600px`).

## Live Deployment

Deployed on **Vercel**: [View Live Site](https://your-project-name.vercel.app)
