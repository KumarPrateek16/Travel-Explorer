// interactive world map + world-countries dataset + World Bank + Wikipedia guide

const MAP_PINS = [
  { label: "Kyoto, Japan", countryQuery: "Japan", countryCode: "JP", continent: "asia", lat: 35.01, lon: 135.77 },
  { label: "Taj Mahal, India", countryQuery: "India", countryCode: "IN", continent: "asia", lat: 27.18, lon: 78.04 },
  { label: "Ubud, Bali", countryQuery: "Indonesia", countryCode: "ID", continent: "asia", lat: -8.51, lon: 115.26 },
  { label: "Amalfi, Italy", countryQuery: "Italy", countryCode: "IT", continent: "europe", lat: 40.63, lon: 14.60 },
  { label: "Reykjavik, Iceland", countryQuery: "Iceland", countryCode: "IS", continent: "europe", lat: 64.15, lon: -21.94 },
  { label: "Lisbon, Portugal", countryQuery: "Portugal", countryCode: "PT", continent: "europe", lat: 38.72, lon: -9.14 },
  { label: "Cape Town, South Africa", countryQuery: "South Africa", countryCode: "ZA", continent: "africa", lat: -33.92, lon: 18.42 },
  { label: "Marrakech, Morocco", countryQuery: "Morocco", countryCode: "MA", continent: "africa", lat: 31.63, lon: -7.98 },
  { label: "Banff, Canada", countryQuery: "Canada", countryCode: "CA", continent: "americas", lat: 51.18, lon: -115.57 },
  { label: "Oaxaca, Mexico", countryQuery: "Mexico", countryCode: "MX", continent: "americas", lat: 17.07, lon: -96.73 },
  { label: "Queenstown, New Zealand", countryQuery: "New Zealand", countryCode: "NZ", continent: "oceania", lat: -45.03, lon: 168.66 },
];

const RANDOM_COUNTRIES = [
  "Japan",
  "Iceland",
  "Portugal",
  "Morocco",
  "Canada",
  "New Zealand",
  "Peru",
  "Norway",
  "Greece",
  "Thailand",
];

const WORLD_COUNTRIES_URL = "https://cdn.jsdelivr.net/npm/world-countries@5/countries.json";
const MAP_FALLBACK_IMAGE = "../assets/alpine-lake.png";

let cachedCountriesList = null;
let activeMapRequestId = 0;

function formatMapCoords(lat, lon) {
  if (typeof lat !== "number" || typeof lon !== "number" || Number.isNaN(lat) || Number.isNaN(lon)) {
    return "Coordinates unavailable";
  }
  const latDir = lat >= 0 ? "N" : "S";
  const lonDir = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}° ${latDir} · ${Math.abs(lon).toFixed(2)}° ${lonDir}`;
}

function formatPopulation(pop) {
  if (typeof pop !== "number" || pop <= 0) return "—";
  if (pop >= 1_000_000_000) return `${(pop / 1_000_000_000).toFixed(2)}B`;
  if (pop >= 1_000_000) return `${(pop / 1_000_000).toFixed(1)}M`;
  if (pop >= 1_000) return `${Math.round(pop / 1_000)}K`;
  return String(pop);
}

// normalize country fields from world-countries dataset (or similar shape)
function parseCountryProfile(country) {
  if (!country) return null;

  const code = (country.cca2 || "").toLowerCase();
  const languages = country.languages
    ? Object.values(country.languages).slice(0, 2).join(", ")
    : "—";
  const currencyList = country.currencies
    ? Object.entries(country.currencies).map(([currCode, info]) =>
        info?.name ? `${info.name} (${currCode})` : currCode,
      )
    : [];

  return {
    code: country.cca2 || "",
    name: country.name?.common || "Unknown",
    region: [country.region, country.subregion].filter(Boolean).join(" · ") || "World",
    capital: Array.isArray(country.capital) && country.capital[0] ? country.capital[0] : "—",
    population: formatPopulation(country.population),
    language: languages || "—",
    currency: currencyList[0] || "—",
    flagUrl: code ? `https://flagcdn.com/w160/${code}.png` : country.flags?.png || "",
    flagAlt: country.flags?.alt || `Flag of ${country.name?.common || "country"}`,
    lat: Array.isArray(country.latlng) ? country.latlng[0] : null,
    lon: Array.isArray(country.latlng) ? country.latlng[1] : null,
  };
}

async function fetchMapJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

// fetch and cache open world-countries JSON once in memory
async function getCountriesDataset() {
  if (Array.isArray(cachedCountriesList)) {
    return cachedCountriesList;
  }
  const data = await fetchMapJson(WORLD_COUNTRIES_URL);
  if (Array.isArray(data)) {
    cachedCountriesList = data;
  }
  return cachedCountriesList || [];
}

async function fetchCountryPopulation(countryCode) {
  if (!countryCode) return null;
  try {
    const url =
      `https://api.worldbank.org/v2/country/${encodeURIComponent(countryCode.toUpperCase())}` +
      `/indicator/SP.POP.TOTL?format=json&per_page=5`;
    const data = await fetchMapJson(url);
    const rows = Array.isArray(data) ? data[1] : null;
    const latest = Array.isArray(rows) ? rows.find((r) => typeof r.value === "number") : null;
    return latest ? formatPopulation(latest.value) : null;
  } catch {
    return null;
  }
}

async function fetchCountryByName(name) {
  if (!name) return null;
  const countries = await getCountriesDataset();
  const target = name.trim().toLowerCase();

  // prefer exact common or official name match first, then partial match
  const match =
    countries.find((c) => c.name?.common?.toLowerCase() === target) ||
    countries.find((c) => c.name?.official?.toLowerCase() === target) ||
    countries.find((c) => c.name?.common?.toLowerCase().includes(target));

  if (!match) return null;
  const profile = parseCountryProfile(match);
  const wbPop = await fetchCountryPopulation(profile.code);
  if (wbPop) profile.population = wbPop;
  return profile;
}

async function fetchCountryByCode(code) {
  if (!code) return null;
  const countries = await getCountriesDataset();
  const target = code.trim().toUpperCase();
  const match = countries.find((c) => c.cca2 === target);
  if (!match) return null;

  const profile = parseCountryProfile(match);
  const wbPop = await fetchCountryPopulation(profile.code);
  if (wbPop) profile.population = wbPop;
  return profile;
}

async function fetchWikiOverview(searchTerm) {
  if (!searchTerm) return null;
  const searchUrl =
    `https://en.wikipedia.org/w/api.php` +
    `?action=query&list=search&srsearch=${encodeURIComponent(searchTerm)}&srlimit=1&format=json&origin=*`;
  const searchData = await fetchMapJson(searchUrl);
  const topHit = searchData?.query?.search?.[0];
  if (!topHit) return null;

  const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topHit.title)}`;
  const summaryData = await fetchMapJson(summaryUrl);

  return {
    summary: summaryData.extract || "",
    imageUrl: summaryData.originalimage?.source || summaryData.thumbnail?.source || null,
    pageUrl:
      summaryData.content_urls?.desktop?.page ||
      `https://en.wikipedia.org/wiki/${encodeURIComponent(topHit.title)}`,
  };
}

// fetch a scenic photo from Wikimedia Commons if wiki summary had none
async function fetchCommonsFallbackPhoto(query) {
  try {
    const url =
      `https://commons.wikimedia.org/w/api.php` +
      `?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}` +
      `&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=1200&format=json&origin=*`;
    const data = await fetchMapJson(url);
    const pages = Object.values(data?.query?.pages || {});
    for (const page of pages) {
      const info = page?.imageinfo?.[0];
      const titleLower = (page.title || "").toLowerCase();
      if (!info || !["image/jpeg", "image/png", "image/webp"].includes(info.mime)) continue;
      if (["map", "flag", "logo", "coat"].some((w) => titleLower.includes(w))) continue;
      return info.thumburl || info.url || null;
    }
  } catch {
    return null;
  }
  return null;
}

// try place -> state/region -> country on Wikipedia so small towns still get real info & photos
async function fetchBestWikiAndPhoto(candidates) {
  let bestWiki = null;
  let bestPhoto = null;

  for (const term of candidates.filter(Boolean)) {
    const result = await fetchWikiOverview(term).catch(() => null);
    if (result) {
      if (!bestWiki && result.summary) {
        bestWiki = result;
      }
      if (!bestPhoto && result.imageUrl) {
        bestPhoto = result.imageUrl;
      }
      if (bestWiki && bestPhoto) break;
    }
  }

  if (!bestPhoto) {
    for (const term of candidates.filter(Boolean)) {
      bestPhoto = await fetchCommonsFallbackPhoto(term);
      if (bestPhoto) break;
    }
  }

  if (bestWiki && bestPhoto && !bestWiki.imageUrl) {
    bestWiki = { ...bestWiki, imageUrl: bestPhoto };
  }

  return {
    wiki: bestWiki,
    imageUrl: bestPhoto || MAP_FALLBACK_IMAGE,
  };
}

function initWorldMapPage() {
  window.AtlasStore?.initSubpageShell();

  const mapContainer = document.getElementById("world-map");
  const searchForm = document.getElementById("map-search-form");
  const searchInput = document.getElementById("map-search-input");
  const randomBtn = document.getElementById("map-random-btn");
  const statusEl = document.getElementById("map-status");
  const continentButtons = document.querySelectorAll("#map-continent-filters [data-continent]");

  const guide = {
    flag: document.getElementById("map-flag"),
    region: document.getElementById("map-region"),
    title: document.getElementById("map-title"),
    coords: document.getElementById("map-coords"),
    capital: document.getElementById("fact-capital"),
    population: document.getElementById("fact-population"),
    language: document.getElementById("fact-language"),
    currency: document.getElementById("fact-currency"),
    summary: document.getElementById("map-summary"),
    photo: document.getElementById("map-photo"),
    wikiLink: document.getElementById("map-wiki-link"),
    saveBtn: document.getElementById("map-save-btn"),
  };

  function setStatus(message, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle("is-error", isError);
  }

  function syncGuideSaveButton() {
    if (!window.AtlasStore || !guide.saveBtn) return;
    window.AtlasStore.updateSaveButtonState(
      guide.saveBtn,
      window.AtlasStore.isPlaceSaved(guide.title.textContent),
    );
  }

  function renderGuideCard({ displayTitle, regionLabel, lat, lon, countryProfile, wiki, imageUrl }) {
    guide.title.textContent = displayTitle;
    guide.region.textContent = regionLabel || countryProfile?.region || "World Destination";
    guide.coords.textContent = formatMapCoords(lat, lon);

    if (countryProfile?.flagUrl) {
      guide.flag.src = countryProfile.flagUrl;
      guide.flag.alt = countryProfile.flagAlt;
      guide.flag.hidden = false;
    } else {
      guide.flag.hidden = true;
    }

    guide.capital.textContent = countryProfile?.capital || "—";
    guide.population.textContent = countryProfile?.population || "—";
    guide.language.textContent = countryProfile?.language || "—";
    guide.currency.textContent = countryProfile?.currency || "—";

    guide.summary.textContent =
      wiki?.summary ||
      `Explore ${displayTitle} and discover its geography, culture, and nearby landmarks.`;

    guide.wikiLink.href =
      wiki?.pageUrl ||
      `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(displayTitle)}`;

    guide.photo.onerror = () => {
      guide.photo.onerror = null;
      guide.photo.src = MAP_FALLBACK_IMAGE;
    };
    guide.photo.src = imageUrl || wiki?.imageUrl || MAP_FALLBACK_IMAGE;
    guide.photo.alt = `Scenic view of ${displayTitle}`;

    syncGuideSaveButton();
  }

  guide.saveBtn?.addEventListener("click", () => {
    if (!window.AtlasStore) return;
    const result = window.AtlasStore.toggleSavedPlace({
      title: guide.title.textContent,
      region: guide.region.textContent,
      coords: guide.coords.textContent,
      extra: guide.capital.textContent !== "—" ? `Capital · ${guide.capital.textContent}` : "",
      summary: guide.summary.textContent,
      imageUrl: guide.photo.getAttribute("src") || MAP_FALLBACK_IMAGE,
      imageAlt: guide.photo.alt,
      wikiUrl: guide.wikiLink.href,
    });
    window.AtlasStore.updateSaveButtonState(guide.saveBtn, result.saved);
  });

  let map = null;
  let selectionMarker = null;
  let pinLayer = null;

  if (typeof L !== "undefined" && mapContainer) {
    map = L.map(mapContainer, { worldCopyJump: true }).setView([25, 10], 2);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);
    pinLayer = L.layerGroup().addTo(map);
  } else {
    setStatus("Map tiles unavailable right now, but country search still works.", true);
  }

  function moveMapFocus(lat, lon, zoomLevel, popupLabel) {
    if (!map || typeof lat !== "number" || typeof lon !== "number") return;
    map.flyTo([lat, lon], zoomLevel, { duration: 0.9 });
    if (selectionMarker) {
      selectionMarker.remove();
    }
    selectionMarker = L.marker([lat, lon]).addTo(map);
    if (popupLabel) {
      selectionMarker.bindPopup(popupLabel).openPopup();
    }
  }

  async function loadPlaceOnMap({
    displayTitle,
    countryQuery,
    countryCode,
    regionHint,
    lat,
    lon,
    zoom = 5,
  }) {
    const requestId = ++activeMapRequestId;
    setStatus(`Loading details for ${displayTitle}...`);

    try {
      const countryLookup = countryCode
        ? fetchCountryByCode(countryCode)
        : fetchCountryByName(countryQuery);

      const wikiCandidates = [
        displayTitle,
        regionHint && countryQuery ? `${regionHint}, ${countryQuery}` : regionHint,
        countryQuery,
      ];

      const [countryProfile, mediaResult] = await Promise.all([
        countryLookup.catch(() => null),
        fetchBestWikiAndPhoto(wikiCandidates).catch(() => ({
          wiki: null,
          imageUrl: MAP_FALLBACK_IMAGE,
        })),
      ]);

      if (requestId !== activeMapRequestId) return;

      const finalLat = typeof lat === "number" ? lat : countryProfile?.lat;
      const finalLon = typeof lon === "number" ? lon : countryProfile?.lon;
      const cleanRegion =
        [regionHint, countryProfile?.region].filter(Boolean).join(" · ") || "World Destination";

      moveMapFocus(finalLat, finalLon, zoom, displayTitle);
      renderGuideCard({
        displayTitle,
        regionLabel: cleanRegion,
        lat: finalLat,
        lon: finalLon,
        countryProfile,
        wiki: mediaResult.wiki,
        imageUrl: mediaResult.imageUrl,
      });

      setStatus(`Showing ${displayTitle}. Click anywhere on the map to explore another spot.`);
    } catch (error) {
      if (requestId !== activeMapRequestId) return;
      console.error("Map load error:", error);
      setStatus("Could not load details right now. Check your connection and try again.", true);
    }
  }

  function renderPins(continentFilter = "all") {
    if (!pinLayer || typeof L === "undefined") return;
    pinLayer.clearLayers();

    const filtered =
      continentFilter === "all"
        ? MAP_PINS
        : MAP_PINS.filter((pin) => pin.continent === continentFilter);

    filtered.forEach((pin) => {
      const marker = L.circleMarker([pin.lat, pin.lon], {
        radius: 7,
        color: "#1b2845",
        weight: 2,
        fillColor: "#e09132",
        fillOpacity: 0.95,
      }).addTo(pinLayer);

      marker.bindTooltip(pin.label);
      marker.on("click", () => {
        loadPlaceOnMap({
          displayTitle: pin.label,
          countryQuery: pin.countryQuery,
          countryCode: pin.countryCode,
          lat: pin.lat,
          lon: pin.lon,
          zoom: 6,
        });
      });
    });
  }

  if (map) {
    map.on("click", async (event) => {
      const { lat, lng } = event.latlng;
      const requestId = ++activeMapRequestId;
      setStatus("Checking clicked location...");

      try {
        const revUrl =
          `https://nominatim.openstreetmap.org/reverse` +
          `?lat=${lat}&lon=${lng}&format=jsonv2&accept-language=en`;
        const revData = await fetchMapJson(revUrl);
        if (requestId !== activeMapRequestId) return;

        const addr = revData.address || {};
        const spotName = addr.city || addr.town || addr.village || addr.state || addr.country;

        if (!spotName) {
          moveMapFocus(lat, lng, 4, "Open ocean");
          setStatus("Clicked open ocean—try clicking over land or a country!");
          return;
        }

        const displayTitle =
          addr.country && spotName !== addr.country ? `${spotName}, ${addr.country}` : spotName;

        loadPlaceOnMap({
          displayTitle,
          countryQuery: addr.country || spotName,
          countryCode: addr.country_code,
          regionHint: addr.state && addr.state !== spotName ? addr.state : "",
          lat,
          lon: lng,
          zoom: addr.city || addr.town ? 8 : 5,
        });
      } catch {
        if (requestId === activeMapRequestId) {
          setStatus("Could not identify that spot—try clicking a pin or searching.", true);
        }
      }
    });
  }

  async function searchOnMap(rawQuery) {
    const query = rawQuery.trim();
    if (!query) return;

    const requestId = ++activeMapRequestId;
    setStatus(`Searching for "${query}"...`);

    try {
      const country = await fetchCountryByName(query).catch(() => null);
      if (requestId !== activeMapRequestId) return;

      if (country) {
        loadPlaceOnMap({
          displayTitle: country.name,
          countryQuery: country.name,
          countryCode: country.code,
          lat: country.lat,
          lon: country.lon,
          zoom: 5,
        });
        return;
      }

      const geoUrl =
        `https://geocoding-api.open-meteo.com/v1/search` +
        `?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
      const geo = await fetchMapJson(geoUrl);
      if (requestId !== activeMapRequestId) return;

      const hit = geo.results?.[0];
      if (!hit) {
        setStatus(`Couldn't find "${query}". Try a country or city name.`, true);
        return;
      }

      const displayTitle = hit.country ? `${hit.name}, ${hit.country}` : hit.name;
      loadPlaceOnMap({
        displayTitle,
        countryQuery: hit.country || hit.name,
        countryCode: hit.country_code,
        regionHint: hit.admin1 || "",
        lat: hit.latitude,
        lon: hit.longitude,
        zoom: 8,
      });
    } catch {
      if (requestId === activeMapRequestId) {
        setStatus("Search unavailable right now. Please try again.", true);
      }
    }
  }

  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    searchOnMap(searchInput.value);
  });

  randomBtn?.addEventListener("click", () => {
    const current = guide.title.textContent.toLowerCase();
    const choices = RANDOM_COUNTRIES.filter((c) => c.toLowerCase() !== current);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    searchInput.value = pick;
    searchOnMap(pick);
  });

  continentButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      continentButtons.forEach((other) => other.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderPins(btn.dataset.continent || "all");
    });
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "atlas-saved-places") {
      window.AtlasStore?.syncSavedNavBadge();
      syncGuideSaveButton();
    }
  });

  renderPins("all");
  syncGuideSaveButton();
  loadPlaceOnMap({
    displayTitle: "Italy",
    countryQuery: "Italy",
    countryCode: "IT",
    lat: 42.83,
    lon: 12.83,
    zoom: 5,
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWorldMapPage);
  } else {
    initWorldMapPage();
  }
}
