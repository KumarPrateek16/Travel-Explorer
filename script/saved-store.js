// shared bookmark storage + nav badge helper used across index, map, and saved pages

const SAVED_PLACES_KEY = "atlas-saved-places";
const THEME_STORAGE_KEY = "atlas-theme";

function isInPagesDir() {
  return typeof window !== "undefined" && window.location?.pathname?.includes("/pages/");
}

function getAssetPath(filename) {
  const clean = String(filename || "").replace(/^(\.\.\/)+/, "").replace(/^assets\//, "");
  return isInPagesDir() ? `../assets/${clean}` : `assets/${clean}`;
}

function resolveAssetUrl(url) {
  if (!url) return getAssetPath("alpine-lake.png");
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const clean = url.replace(/^(\.\.\/)+/, "");
  if (clean.startsWith("assets/")) {
    return isInPagesDir() ? `../${clean}` : clean;
  }
  return url;
}

function normalizePlaceId(title) {
  return String(title || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getSavedPlaces() {
  try {
    const raw = localStorage.getItem(SAVED_PLACES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedPlaces(places) {
  try {
    localStorage.setItem(SAVED_PLACES_KEY, JSON.stringify(places));
  } catch {
    // ignore storage quota errors
  }
  syncSavedNavBadge(places.length);
}

function isPlaceSaved(titleOrId) {
  const targetId = normalizePlaceId(titleOrId);
  if (!targetId) return false;
  return getSavedPlaces().some((item) => item.id === targetId);
}

// infer broad continent tag so saved.html filter buttons work cleanly
function inferContinent(regionText = "") {
  const lower = regionText.toLowerCase();
  if (lower.includes("asia")) return "asia";
  if (lower.includes("europe")) return "europe";
  if (lower.includes("africa")) return "africa";
  if (lower.includes("north america") || lower.includes("americas") || lower.includes("south america")) {
    return "americas";
  }
  if (lower.includes("oceania") || lower.includes("australia") || lower.includes("pacific")) {
    return "oceania";
  }
  return "other";
}

function toggleSavedPlace(placeData) {
  const id = normalizePlaceId(placeData.id || placeData.title);
  if (!id) return { saved: false, places: getSavedPlaces() };

  const current = getSavedPlaces();
  const exists = current.some((item) => item.id === id);

  if (exists) {
    const next = current.filter((item) => item.id !== id);
    writeSavedPlaces(next);
    return { saved: false, places: next };
  }

  const normalizedImage = (placeData.imageUrl || "assets/alpine-lake.png").replace(/^(\.\.\/)+/, "");

  const entry = {
    id,
    title: placeData.title || "Untitled place",
    region: placeData.region || "World Destination",
    continent: placeData.continent || inferContinent(placeData.region),
    coords: placeData.coords || "",
    extra: placeData.extra || "",
    summary: placeData.summary || "",
    imageUrl: normalizedImage,
    imageAlt: placeData.imageAlt || placeData.title || "Destination photo",
    wikiUrl: placeData.wikiUrl || "",
    mapUrl: placeData.mapUrl || "",
    note: placeData.note || "",
    savedAt: new Date().toISOString(),
  };

  const next = [entry, ...current];
  writeSavedPlaces(next);
  return { saved: true, places: next };
}

function updateSavedNote(id, noteText) {
  const next = getSavedPlaces().map((item) =>
    item.id === id ? { ...item, note: noteText } : item,
  );
  writeSavedPlaces(next);
  return next;
}

function removeSavedPlace(id) {
  const next = getSavedPlaces().filter((item) => item.id !== id);
  writeSavedPlaces(next);
  return next;
}

function clearSavedPlaces() {
  writeSavedPlaces([]);
  return [];
}

function syncSavedNavBadge(countOverride) {
  if (typeof document === "undefined") return;
  const count = typeof countOverride === "number" ? countOverride : getSavedPlaces().length;
  document.querySelectorAll("#saved-nav-count").forEach((badge) => {
    badge.textContent = String(count);
  });
}

function updateSaveButtonState(button, isSaved) {
  if (!button) return;
  button.classList.toggle("is-saved", isSaved);
  button.setAttribute("aria-pressed", String(isSaved));
  const spans = button.querySelectorAll("span");
  if (spans.length >= 2) {
    spans[0].textContent = isSaved ? "★" : "☆";
    spans[1].textContent = isSaved ? "Saved" : "Save place";
  }
}

function applyThemeChoice(theme, themeToggle) {
  const isDark = theme === "dark";
  const nextLabel = isDark ? "Switch to Forest Light mode" : "Switch to Navy Dark mode";
  document.documentElement.dataset.theme = theme;
  themeToggle?.setAttribute("aria-pressed", String(isDark));
  themeToggle?.setAttribute("aria-label", nextLabel);
  themeToggle?.setAttribute("title", nextLabel);
}

// theme toggle + mobile menu for map.html and saved.html
function initSubpageShell() {
  if (typeof document === "undefined") return;

  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const themeToggle = document.querySelector(".theme-toggle");

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    savedTheme = null;
  }

  applyThemeChoice(
    savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light",
    themeToggle,
  );

  themeToggle?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyThemeChoice(next, themeToggle);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY && (event.newValue === "light" || event.newValue === "dark")) {
      applyThemeChoice(event.newValue, themeToggle);
    }
  });

  function setMenu(open) {
    menuButton?.setAttribute("aria-expanded", String(open));
    menuButton?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    document.body.classList.toggle("menu-open", open);
  }

  menuButton?.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });

  navigation?.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  syncSavedNavBadge();
}

if (typeof window !== "undefined") {
  window.AtlasStore = {
    normalizePlaceId,
    getAssetPath,
    resolveAssetUrl,
    getSavedPlaces,
    isPlaceSaved,
    toggleSavedPlace,
    updateSavedNote,
    removeSavedPlace,
    clearSavedPlaces,
    syncSavedNavBadge,
    updateSaveButtonState,
    applyThemeChoice,
    initSubpageShell,
  };
}
