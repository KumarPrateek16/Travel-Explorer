# Atlas.ly — Travel Explorer

A static landing page for **Atlas.ly** (*"Wander first. Worry never."*), a calm travel-discovery concept built for browsing destinations without booking prompts or urgency.

## Project Structure

```text
Travel-Explorer/
├── index.html             # Home landing page, destination carousel & live Explorer
├── map.html               # Interactive Leaflet World Map & REST Countries guide
├── saved.html             # Daydream Board for bookmarked places & personal notes
├── style.css              # Shared Navy/Alabaster theme, dark mode & responsive layout
├── saved-store.js         # Shared localStorage bookmark store & subpage header shell
├── script.js              # Home UI, carousel, Geocoding/Wiki/Commons APIs & lightbox
├── map.js                 # Map pins, click reverse-geocoding & country profile loader
├── saved.js               # Saved places grid, region/text filters & note editing
└── assets/
    ├── atlasly-logo.png   # Brand logo
    └── alpine-lake.png    # Hero background & fallback image
```

## Features & Sections

- **Sticky Navigation Bar** — Brand mark, section links (`Explore`, `Why Atlas.ly`, `FAQ`), and primary CTA.
- **Hero Section** — Full-bleed alpine lake backdrop with headline, intro copy, action links, and a featured location note (`Dolomites, Italy`).
- **Explore Grid (`#explore`)** — Curated destination cards for Kyoto (Japan), Amalfi (Italy), and Marrakech (Morocco).
- **Why Atlas.ly (`#features`)** — Overview of the site's no-pressure discovery principles.
- **FAQ (`#faq`)** — Interactive `<details>` / `<summary>` accordion with common questions.
- **Final CTA & Footer** — Closing call to action and footer navigation.

## Typography & Styling

- Styled with plain CSS in `style.css` using CSS custom properties (`--forest`, `--cream`, `--sand`, `--gold`, `--ink`, `--muted`).
- Uses **Fraunces** for display headings and **Plus Jakarta Sans** for UI and body copy (loaded via Google Fonts).
- Responsive layout breakpoints at `900px` and `620px`.

## Running Locally

Open `index.html` directly in any web browser, or serve the folder with a local static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Live Demo

https://kavyasri1312.github.io/Travel-Explorer/

## Deployment

This is a static site with no build step. It is hosted on GitHub Pages:

1. Push the code to the `main` branch.
2. Go to Settings → Pages.
3. Under "Build and deployment", choose "Deploy from a branch".
4. Select branch `main` and folder `/ (root)`, then Save.
5. After a minute or two, the site is live at the link above.
