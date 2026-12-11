const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

if (window.location.hash) {
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
}

function resetToHero() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

resetToHero();
window.addEventListener("DOMContentLoaded", resetToHero, { once: true });
window.addEventListener("load", resetToHero, { once: true });
window.addEventListener("pageshow", resetToHero);

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const themeToggle = document.querySelector(".theme-toggle");

function getSavedTheme() {
  try {
    return localStorage.getItem("atlas-theme");
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  if (window.AtlasStore?.applyThemeChoice) {
    window.AtlasStore.applyThemeChoice(theme, themeToggle);
    return;
  }
  const isDark = theme === "dark";
  const nextLabel = isDark ? "Switch to Forest Light mode" : "Switch to Navy Dark mode";
  document.documentElement.dataset.theme = theme;
  themeToggle?.setAttribute("aria-pressed", String(isDark));
  themeToggle?.setAttribute("aria-label", nextLabel);
  themeToggle?.setAttribute("title", nextLabel);
}

const savedTheme = getSavedTheme();
applyTheme(
  savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
);

themeToggle?.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  try {
    localStorage.setItem("atlas-theme", theme);
  } catch {
    // The selected theme still applies when storage is unavailable.
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === "atlas-theme" && (event.newValue === "light" || event.newValue === "dark")) {
    applyTheme(event.newValue);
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

const faqItems = document.querySelectorAll(".faq-list details");

faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    faqItems.forEach((otherItem) => {
      if (otherItem !== item) otherItem.open = false;
    });
  });
});

const destinations = {
  kyoto: {
    title: "Kyoto, Japan",
    region: "Asia · Culture",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "A traditional street in Kyoto, Japan",
    coordinate: "35.0° N · 135.8° E",
    description:
      "Kyoto moves at the pace of temple bells and tea ceremonies. Wander narrow lanes, notice the seasons in every garden, and let centuries of craft reveal themselves slowly.",
    bestFor: "Quiet discovery",
    mood: "Reflective and timeless",
    highlight: "A dawn walk through Fushimi Inari",
  },
  amalfi: {
    title: "Amalfi, Italy",
    region: "Europe · Coast",
    image:
      "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Clifftop towns along the Amalfi Coast",
    coordinate: "40.6° N · 14.6° E",
    description:
      "Pastel villages cling to cliffs above an impossible blue sea. The coast is best discovered through lemon-scented lanes, tiny piazzas, and viewpoints that ask you to linger.",
    bestFor: "Sea views and slow lunches",
    mood: "Sun-warmed and cinematic",
    highlight: "The footpath above Positano",
  },
  "taj-mahal": {
    title: "Taj Mahal, India",
    region: "Asia · Heritage",
    image:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "The Taj Mahal reflected in its long garden pool",
    coordinate: "27.2° N · 78.0° E",
    description:
      "The Taj Mahal changes with the light, its white marble shifting from soft rose at dawn to silver beneath the moon. Every arch, garden, and inlaid detail speaks to an extraordinary story of love and craft.",
    bestFor: "Architecture and history",
    mood: "Serene and monumental",
    highlight: "The marble glowing just after sunrise",
  },
  reykjavik: {
    title: "Reykjavík, Iceland",
    region: "Europe · Wild North",
    image:
      "https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "A dramatic waterfall and green cliffs in Iceland",
    coordinate: "64.1° N · 21.9° W",
    description:
      "Reykjavík pairs a creative little capital with a horizon shaped by lava, ocean, and open sky. Beyond its colorful streets, waterfalls and geothermal landscapes feel close enough to touch.",
    bestFor: "Elemental landscapes",
    mood: "Bracing and otherworldly",
    highlight: "Golden-hour light along the south coast",
  },
  ubud: {
    title: "Ubud, Bali",
    region: "Asia · Nature",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "A lush tropical temple landscape in Ubud, Bali",
    coordinate: "8.5° S · 115.3° E",
    description:
      "Ubud unfolds through rice terraces, shaded courtyards, and offerings laid with care. Its creative pulse and deep green surroundings invite a gentler, more observant kind of wandering.",
    bestFor: "Nature and creative rituals",
    mood: "Lush and restorative",
    highlight: "Early light over the rice terraces",
  },
  "cape-town": {
    title: "Cape Town, South Africa",
    region: "Africa · City & Sea",
    image:
      "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Cape Town beneath Table Mountain",
    coordinate: "33.9° S · 18.4° E",
    description:
      "Cape Town sits where mountain, city, and two oceans meet. Bold landscapes frame neighborhoods full of art, food, and stories, creating a place that changes character with every turn.",
    bestFor: "Big views and city culture",
    mood: "Energetic and expansive",
    highlight: "Table Mountain at first light",
  },
  banff: {
    title: "Banff, Canada",
    region: "North America · Mountains",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Turquoise mountain lake in Banff National Park",
    coordinate: "51.2° N · 115.6° W",
    description:
      "Banff is a study in scale: glacier-fed lakes, pine forests, and peaks that seem to continue forever. Even from afar, its clear colors and immense quiet make room to breathe.",
    bestFor: "Alpine wonder",
    mood: "Crisp and awe-inspiring",
    highlight: "The turquoise water of Moraine Lake",
  },
  lisbon: {
    title: "Lisbon, Portugal",
    region: "Europe · City",
    image:
      "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Colorful historic streets in Lisbon",
    coordinate: "38.7° N · 9.1° W",
    description:
      "Lisbon rises and falls across sunlit hills, where tiled façades, old trams, and river views reward every climb. The city feels nostalgic and alive in equal measure.",
    bestFor: "Street wandering",
    mood: "Golden and soulful",
    highlight: "Sunset from a neighborhood miradouro",
  },
  oaxaca: {
    title: "Oaxaca, Mexico",
    region: "North America · Food & Craft",
    image:
      "https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Colorful Mexican architecture beneath a bright sky",
    coordinate: "17.1° N · 96.7° W",
    description:
      "Oaxaca brings together vivid architecture, remarkable food, and generations of skilled making. Markets, workshops, and quiet courtyards tell a story through color and texture.",
    bestFor: "Food and living craft",
    mood: "Warm and expressive",
    highlight: "Market colors on a slow morning",
  },
};

const destinationModal = document.querySelector("#destination-modal");
const modalClose = destinationModal?.querySelector(".modal-close");
const modalCard = destinationModal?.querySelector(".modal-card");
const modalImage = destinationModal?.querySelector(".modal-image");
const modalSaveBtn = document.getElementById("modal-save-btn");
let activeModalDestination = null;
let lastSurprise;
let modalCloseTimer;

function openDestination(key) {
  const destination = destinations[key];
  if (!destination || !(destinationModal instanceof HTMLDialogElement)) return;

  activeModalDestination = destination;
  window.clearTimeout(modalCloseTimer);
  modalCard?.classList.remove("is-leaving");
  modalCard?.classList.add("is-entering");
  modalImage.alt = destination.imageAlt;
  destinationModal.querySelector(".modal-coordinate").textContent = destination.coordinate;
  destinationModal.querySelector(".modal-region").textContent = destination.region;
  destinationModal.querySelector("#modal-title").textContent = destination.title;
  destinationModal.querySelector(".modal-description").textContent = destination.description;
  destinationModal.querySelector(".modal-best-for").textContent = destination.bestFor;
  destinationModal.querySelector(".modal-mood").textContent = destination.mood;
  destinationModal.querySelector(".modal-highlight").textContent = destination.highlight;

  if (window.AtlasStore && modalSaveBtn) {
    window.AtlasStore.updateSaveButtonState(
      modalSaveBtn,
      window.AtlasStore.isPlaceSaved(destination.title),
    );
  }

  document.body.classList.add("modal-open");
  destinationModal.showModal();
  modalImage.src = destination.image;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => modalCard?.classList.remove("is-entering"));
  });
}

modalSaveBtn?.addEventListener("click", () => {
  if (!activeModalDestination || !window.AtlasStore) return;
  const result = window.AtlasStore.toggleSavedPlace({
    title: activeModalDestination.title,
    region: activeModalDestination.region,
    coords: activeModalDestination.coordinate,
    extra: activeModalDestination.bestFor,
    summary: activeModalDestination.description,
    imageUrl: activeModalDestination.image,
    imageAlt: activeModalDestination.imageAlt,
    wikiUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(activeModalDestination.title)}`,
  });
  window.AtlasStore.updateSaveButtonState(modalSaveBtn, result.saved);
});

function closeDestination() {
  if (!(destinationModal instanceof HTMLDialogElement) || !destinationModal.open) return;
  if (modalCard?.classList.contains("is-leaving")) return;

  modalCard?.classList.add("is-leaving");
  modalCloseTimer = window.setTimeout(
    () => destinationModal.close(),
    prefersReducedMotion ? 0 : 500,
  );
}

document.querySelectorAll("[data-destination]").forEach((button) => {
  button.addEventListener("click", () => openDestination(button.dataset.destination));
});

document.querySelector(".surprise-button")?.addEventListener("click", () => {
  const visibleKeys = [...document.querySelectorAll(".place-card:not([hidden]) [data-destination]")].map(
    (button) => button.dataset.destination,
  );
  const freshChoices = visibleKeys.filter((key) => key !== lastSurprise);
  const choices = freshChoices.length > 0 ? freshChoices : visibleKeys;
  const key = choices[Math.floor(Math.random() * choices.length)];
  lastSurprise = key;
  openDestination(key);
});

modalClose?.addEventListener("click", closeDestination);

destinationModal?.addEventListener("click", (event) => {
  if (event.target === destinationModal) closeDestination();
});

destinationModal?.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeDestination();
});

destinationModal?.addEventListener("close", () => {
  window.clearTimeout(modalCloseTimer);
  modalCard?.classList.remove("is-entering", "is-leaving");
  document.body.classList.remove("modal-open");
});
const destinationRail = document.querySelector(".place-grid");
const filterButtons = document.querySelectorAll("[data-filter]");
const destinationCards = document.querySelectorAll(".place-card[data-region]");
const railPreviousBtn = document.querySelector(".rail-previous");
const railNextBtn = document.querySelector(".rail-next");
const railCounter = document.getElementById("rail-counter");
const railDotsContainer = document.getElementById("rail-dots");
const railAutoplayBtn = document.getElementById("rail-autoplay");
const railProgressBar = document.getElementById("rail-progress-bar");

let autoplayTimer = null;
let isAutoplaying = false;

function getVisibleCards() {
  return [...destinationCards].filter((card) => !card.hidden);
}

function getCurrentSlideIndex(visibleCards) {
  if (!destinationRail || visibleCards.length === 0) return 0;
  const maxScroll = Math.max(0, destinationRail.scrollWidth - destinationRail.clientWidth);
  if (maxScroll <= 5) return 0;
  if (destinationRail.scrollLeft >= maxScroll - 5) return visibleCards.length - 1;

  const cardStep = (visibleCards[0]?.getBoundingClientRect().width ?? 360) + 18;
  return Math.min(
    visibleCards.length - 1,
    Math.max(0, Math.round(destinationRail.scrollLeft / cardStep)),
  );
}

function renderRailDots() {
  if (!railDotsContainer) return;
  const visibleCards = getVisibleCards();
  railDotsContainer.innerHTML = "";

  visibleCards.forEach((card, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = index === 0 ? "rail-dot is-active" : "rail-dot";
    const placeName = card.dataset.place || `Slide ${index + 1}`;
    dot.setAttribute("aria-label", `Go to ${placeName}`);
    dot.addEventListener("click", () => {
      stopAutoplay();
      destinationRail?.scrollTo({
        left: card.offsetLeft - destinationRail.offsetLeft,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
    railDotsContainer.appendChild(dot);
  });
}

function updateRailControls() {
  if (!destinationRail) return;
  const visibleCards = getVisibleCards();
  const total = visibleCards.length;

  if (total === 0) {
    if (railCounter) railCounter.textContent = "0 / 0";
    if (railProgressBar) railProgressBar.style.width = "0%";
    if (railPreviousBtn) railPreviousBtn.disabled = true;
    if (railNextBtn) railNextBtn.disabled = true;
    return;
  }

  const activeIndex = getCurrentSlideIndex(visibleCards);
  const maxScroll = Math.max(0, destinationRail.scrollWidth - destinationRail.clientWidth);

  if (railCounter) {
    railCounter.textContent = `${activeIndex + 1} / ${total}`;
  }

  if (railProgressBar) {
    const ratio = maxScroll > 0 ? destinationRail.scrollLeft / maxScroll : 1;
    const minPercent = Math.round((1 / total) * 100);
    const fillPercent = Math.min(100, Math.max(minPercent, Math.round(minPercent + ratio * (100 - minPercent))));
    railProgressBar.style.width = `${fillPercent}%`;
  }

  const dots = railDotsContainer?.querySelectorAll(".rail-dot") ?? [];
  dots.forEach((dot, idx) => {
    dot.classList.toggle("is-active", idx === activeIndex);
  });

  if (railPreviousBtn) {
    railPreviousBtn.disabled = destinationRail.scrollLeft <= 5;
  }
  if (railNextBtn) {
    railNextBtn.disabled = destinationRail.scrollLeft >= maxScroll - 5;
  }
}

function scrollDestinations(direction, wrapAround = false) {
  if (!destinationRail) return;
  const visibleCards = getVisibleCards();
  if (visibleCards.length === 0) return;

  const maxScroll = Math.max(0, destinationRail.scrollWidth - destinationRail.clientWidth);

  if (wrapAround && direction > 0 && destinationRail.scrollLeft >= maxScroll - 5) {
    destinationRail.scrollTo({
      left: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    return;
  }

  const distance = (visibleCards[0]?.getBoundingClientRect().width ?? 360) + 18;
  destinationRail.scrollBy({
    left: distance * direction,
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
}

function stopAutoplay() {
  isAutoplaying = false;
  window.clearInterval(autoplayTimer);
  autoplayTimer = null;
  if (railAutoplayBtn) {
    railAutoplayBtn.setAttribute("aria-pressed", "false");
    railAutoplayBtn.textContent = "▶ Auto-wander";
  }
}

function startAutoplay() {
  if (prefersReducedMotion) return;
  isAutoplaying = true;
  if (railAutoplayBtn) {
    railAutoplayBtn.setAttribute("aria-pressed", "true");
    railAutoplayBtn.textContent = "❚❚ Pause";
  }
  window.clearInterval(autoplayTimer);
  autoplayTimer = window.setInterval(() => {
    scrollDestinations(1, true);
  }, 3200);
}

railAutoplayBtn?.addEventListener("click", () => {
  if (isAutoplaying) {
    stopAutoplay();
  } else {
    startAutoplay();
  }
});

if (destinationRail) {
  let isMouseDown = false;
  let startX = 0;
  let initialScrollLeft = 0;
  let hasDragged = false;

  destinationRail.addEventListener("mousedown", (event) => {
    if (event.button !== 0) return;
    isMouseDown = true;
    hasDragged = false;
    startX = event.pageX - destinationRail.offsetLeft;
    initialScrollLeft = destinationRail.scrollLeft;
    destinationRail.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", (event) => {
    if (!isMouseDown) return;
    const x = event.pageX - destinationRail.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 6) {
      hasDragged = true;
      stopAutoplay();
    }
    destinationRail.scrollLeft = initialScrollLeft - walk;
  });

  window.addEventListener("mouseup", () => {
    if (!isMouseDown) return;
    isMouseDown = false;
    destinationRail.classList.remove("is-dragging");
  });

  destinationRail.addEventListener(
    "click",
    (event) => {
      if (hasDragged) {
        event.stopPropagation();
        hasDragged = false;
      }
    },
    true,
  );
}

destinationRail?.addEventListener("mouseenter", () => {
  if (isAutoplaying) window.clearInterval(autoplayTimer);
});

destinationRail?.addEventListener("mouseleave", () => {
  if (isAutoplaying) startAutoplay();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });

    destinationCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.region !== filter;
    });

    destinationRail?.scrollTo({ left: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    renderRailDots();
    updateRailControls();
  });
});

railPreviousBtn?.addEventListener("click", () => {
  stopAutoplay();
  scrollDestinations(-1);
});

railNextBtn?.addEventListener("click", () => {
  stopAutoplay();
  scrollDestinations(1);
});

destinationRail?.addEventListener("keydown", (event) => {
  if (event.target !== destinationRail) return;
  if (event.key === "ArrowRight") {
    event.preventDefault();
    stopAutoplay();
    scrollDestinations(1);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    stopAutoplay();
    scrollDestinations(-1);
  }
});

destinationRail?.addEventListener("scroll", updateRailControls, { passive: true });
window.addEventListener("resize", updateRailControls);

renderRailDots();
updateRailControls();
const statistics = document.querySelectorAll("[data-count]");

function showFinalStatistic(statistic) {
  const decimals = Number(statistic.dataset.decimals ?? 0);
  const target = Number(statistic.dataset.count);
  statistic.textContent = `${target.toFixed(decimals)}${statistic.dataset.suffix ?? ""}`;
}

function animateStatistic(statistic) {
  if (statistic.dataset.animated === "true") return;
  statistic.dataset.animated = "true";

  const target = Number(statistic.dataset.count);
  const decimals = Number(statistic.dataset.decimals ?? 0);
  const suffix = statistic.dataset.suffix ?? "";

  if (prefersReducedMotion || target === 0) {
    showFinalStatistic(statistic);
    return;
  }

  const started = performance.now();
  const duration = 1300;

  function update(now) {
    const progress = Math.min((now - started) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    statistic.textContent = `${(target * easedProgress).toFixed(decimals)}${suffix}`;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  statistics.forEach(showFinalStatistic);
} else {
  const statisticObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateStatistic(entry.target);
        statisticObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.55 },
  );
  statistics.forEach((statistic) => statisticObserver.observe(statistic));
}

const backToTop = document.querySelector(".back-to-top");

function updateBackToTop() {
  backToTop?.classList.toggle("is-visible", window.scrollY > 600);
}

window.addEventListener("scroll", updateBackToTop, { passive: true });
backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
});
updateBackToTop();

const revealItems = document.querySelectorAll(".reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
  );

  revealItems.forEach((item) => observer.observe(item));
}

// live location + image explorer (uses Open-Meteo, Nominatim, Wikipedia, Wikimedia)

const SURPRISE_EXPLORER_PLACES = [
  "Kyoto, Japan",
  "Amalfi, Italy",
  "Taj Mahal, India",
  "Reykjavik, Iceland",
  "Ubud, Bali",
  "Cape Town, South Africa",
  "Banff, Canada",
  "Lisbon, Portugal",
  "Oaxaca, Mexico",
  "Santorini, Greece",
  "Hallstatt, Austria",
];

const FALLBACK_IMAGE = "assets/alpine-lake.png";

// keep track of latest search so slow replies dont overwrite newer ones
let activeRequestId = 0;

// turn decimal lat/lon into readable coordiantes
function formatCoordinates(latitude, longitude) {
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return "Coordinates unavailable";
  }

  const latDir = latitude >= 0 ? "N" : "S";
  const lonDir = longitude >= 0 ? "E" : "W";

  return `${Math.abs(latitude).toFixed(2)}° ${latDir} · ${Math.abs(longitude).toFixed(2)}° ${lonDir}`;
}

// strip html tags from wikimedia author strings
function stripHtmlTags(rawText) {
  if (!rawText) return "";

  return rawText
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// simple fetch wrapper
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
}

// split "Amalfi, Italy" so we can match the right country seperate from city name
function parseSearchQuery(rawQuery) {
  const parts = rawQuery
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    fullQuery: rawQuery.trim(),
    placeName: parts[0] || rawQuery.trim(),
    regionHint: parts.slice(1).join(" ").toLowerCase(),
  };
}

// get location coords/region from Open-Meteo, or Nominatim as backup
async function fetchLocationDetails(rawQuery) {
  const { fullQuery, placeName, regionHint } = parseSearchQuery(rawQuery);

  const openMeteoUrl =
    `https://geocoding-api.open-meteo.com/v1/search` +
    `?name=${encodeURIComponent(placeName)}&count=5&language=en&format=json`;

  const geoData = await fetchJson(openMeteoUrl);

  if (Array.isArray(geoData.results) && geoData.results.length > 0) {
    const matchedPlace =
      (regionHint &&
        geoData.results.find((item) => {
          const combined = `${item.country || ""} ${item.admin1 || ""}`.toLowerCase();
          return combined.includes(regionHint);
        })) ||
      geoData.results[0];

    const regionParts = [matchedPlace.admin1, matchedPlace.country].filter(Boolean);
    const extraParts = [];

    if (typeof matchedPlace.elevation === "number") {
      extraParts.push(`Elevation ${Math.round(matchedPlace.elevation)} m`);
    }
    if (matchedPlace.timezone) {
      extraParts.push(matchedPlace.timezone.replace(/_/g, " "));
    }

    return {
      name: matchedPlace.name,
      country: matchedPlace.country || "",
      regionLabel: regionParts.join(" · ") || "World Destination",
      displayTitle: matchedPlace.country
        ? `${matchedPlace.name}, ${matchedPlace.country}`
        : matchedPlace.name,
      latitude: matchedPlace.latitude,
      longitude: matchedPlace.longitude,
      extraInfo: extraParts.join(" · ") || "Explore at your own pace",
    };
  }

  // backup lookup for landmarks like Taj Mahal or Dolomites
  const nominatimUrl =
    `https://nominatim.openstreetmap.org/search` +
    `?q=${encodeURIComponent(fullQuery)}&format=jsonv2&limit=1&addressdetails=1&accept-language=en`;

  const osmResults = await fetchJson(nominatimUrl);

  if (Array.isArray(osmResults) && osmResults.length > 0) {
    const place = osmResults[0];
    const address = place.address || {};
    const shortName = place.name || fullQuery.split(",")[0].trim();
    const country = address.country || "";
    const stateOrRegion = address.state || address.region || "";

    return {
      name: shortName,
      country,
      regionLabel: [stateOrRegion, country].filter(Boolean).join(" · ") || "World Destination",
      displayTitle: country && shortName !== country ? `${shortName}, ${country}` : shortName,
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      extraInfo: place.type ? `Place type · ${place.type.replace(/_/g, " ")}` : "Landmark",
    };
  }

  return null;
}

// grab short summary + main photo from wikipedia
async function fetchPlaceStory(searchTerm) {
  const searchUrl =
    `https://en.wikipedia.org/w/api.php` +
    `?action=query&list=search&srsearch=${encodeURIComponent(searchTerm)}` +
    `&srlimit=1&format=json&origin=*`;

  const searchData = await fetchJson(searchUrl);
  const topHit = searchData?.query?.search?.[0];

  if (!topHit) return null;

  const summaryUrl =
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topHit.title)}`;

  const summaryData = await fetchJson(summaryUrl);
  const leadImageUrl =
    summaryData.originalimage?.source || summaryData.thumbnail?.source || null;

  return {
    title: summaryData.title || topHit.title,
    summary: summaryData.extract || "",
    imageUrl: leadImageUrl,
    pageUrl:
      summaryData.content_urls?.desktop?.page ||
      `https://en.wikipedia.org/wiki/${encodeURIComponent(topHit.title)}`,
  };
}

// filter out maps, flags and svg icons
function isUsableLocationPhoto(page) {
  const info = page?.imageinfo?.[0];
  if (!info || !info.url) return false;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(info.mime)) return false;

  const titleLower = (page.title || "").toLowerCase();
  const skipWords = ["map", "flag", "coat_of_arms", "coat of arms", "logo", "locator", "seal"];
  return !skipWords.some((word) => titleLower.includes(word));
}

// fetch up to 4 photos from wikimedia commons
async function fetchLocationPhotos(placeLabel) {
  const photos = [];
  const seenUrls = new Set();

  try {
    const commonsUrl =
      `https://commons.wikimedia.org/w/api.php` +
      `?action=query&generator=search&gsrnamespace=6` +
      `&gsrsearch=${encodeURIComponent(placeLabel)}` +
      `&gsrlimit=10&prop=imageinfo&iiprop=url|mime|extmetadata` +
      `&iiurlwidth=1200&format=json&origin=*`;

    const commonsData = await fetchJson(commonsUrl);
    const pages = Object.values(commonsData?.query?.pages || {});

    for (const page of pages) {
      if (photos.length >= 4) break;
      if (!isUsableLocationPhoto(page)) continue;

      const info = page.imageinfo[0];
      const photoUrl = info.thumburl || info.url;
      if (!photoUrl || seenUrls.has(photoUrl)) continue;

      const artist = stripHtmlTags(info.extmetadata?.Artist?.value);
      const cleanTitle = (page.title || "")
        .replace(/^File:/i, "")
        .replace(/\.[^.]+$/, "")
        .replace(/_/g, " ");

      photos.push({
        url: photoUrl,
        alt: cleanTitle ? `${cleanTitle} (${placeLabel})` : `View of ${placeLabel}`,
        credit: artist ? `Photo via Wikimedia · ${artist}` : `Photo via Wikimedia · ${placeLabel}`,
      });
      seenUrls.add(photoUrl);
    }
  } catch (error) {
    console.warn("Wikimedia photo search unavailable:", error);
  }

  return photos;
}

// combine wiki main photo + commons photos, or use local image if none found
function buildPhotoGallery(placeLabel, leadImageUrl, commonsPhotos) {
  const photos = [];
  const seen = new Set();

  if (leadImageUrl) {
    photos.push({
      url: leadImageUrl,
      alt: `View of ${placeLabel}`,
      credit: `Wikipedia featured photo · ${placeLabel}`,
    });
    seen.add(leadImageUrl);
  }

  for (const photo of commonsPhotos) {
    if (photos.length >= 4) break;
    if (!seen.has(photo.url)) {
      photos.push(photo);
      seen.add(photo.url);
    }
  }

  if (photos.length === 0) {
    photos.push({
      url: FALLBACK_IMAGE,
      alt: `Scenic fallback view for ${placeLabel}`,
      credit: `Local fallback view · ${placeLabel}`,
    });
  }

  return photos;
}

function setFeaturedPhoto(elements, photo) {
  elements.image.onerror = () => {
    elements.image.onerror = null;
    elements.image.src = FALLBACK_IMAGE;
    elements.credit.textContent = "Fallback view · Image could not be loaded";
  };

  elements.image.src = photo.url;
  elements.image.alt = photo.alt;
  elements.credit.textContent = photo.credit;
}

function highlightActiveThumbnail(galleryElement, activeIndex) {
  const allThumbs = galleryElement.querySelectorAll(".result-thumb");
  allThumbs.forEach((btn, index) => {
    btn.classList.toggle("is-active", index === activeIndex);
  });
}

function renderGalleryThumbnails(elements, photos, onSelectPhoto) {
  elements.gallery.innerHTML = "";
  if (photos.length <= 1) return;

  photos.forEach((photo, index) => {
    const thumbButton = document.createElement("button");
    thumbButton.type = "button";
    thumbButton.className = index === 0 ? "result-thumb is-active" : "result-thumb";
    thumbButton.setAttribute("aria-label", `Show photo ${index + 1} of ${photos.length}`);

    const thumbImg = document.createElement("img");
    thumbImg.src = photo.url;
    thumbImg.alt = photo.alt;
    thumbImg.loading = "lazy";

    thumbButton.appendChild(thumbImg);
    thumbButton.addEventListener("click", () => onSelectPhoto(index));

    elements.gallery.appendChild(thumbButton);
  });
}

function renderDestination(elements, location, story, photos, onSelectPhoto) {
  elements.region.textContent = location.regionLabel;
  elements.title.textContent = location.displayTitle;
  elements.coords.textContent = formatCoordinates(location.latitude, location.longitude);
  elements.extra.textContent = location.extraInfo;

  elements.summary.textContent =
    story?.summary ||
    `${location.displayTitle} is waiting to be explored. Follow the map or Wikipedia link below to dive deeper into its history and landscapes.`;

  elements.wikiLink.href =
    story?.pageUrl ||
    `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(location.displayTitle)}`;

  elements.mapLink.href =
    `https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}` +
    `#map=11/${location.latitude}/${location.longitude}`;

  setFeaturedPhoto(elements, photos[0]);
  renderGalleryThumbnails(elements, photos, onSelectPhoto);
}

function setExplorerStatus(elements, message, isError = false) {
  elements.status.textContent = message;
  elements.status.classList.toggle("is-error", isError);
}

function setLoadingState(elements, isLoading) {
  elements.resultCard.classList.toggle("is-loading", isLoading);
  elements.searchBtn.disabled = isLoading;
  elements.surpriseBtn.disabled = isLoading;
}

function updateActiveChip(chips, query) {
  const normalized = query.trim().toLowerCase();
  chips.forEach((chip) => {
    const chipPlace = (chip.dataset.place || "").toLowerCase();
    const isMatch =
      chipPlace === normalized || chip.textContent.trim().toLowerCase() === normalized;
    chip.classList.toggle("is-active", isMatch);
  });
}

// keep zoom between 1x and 3x
function clampZoomLevel(zoomValue, minZoom = 1, maxZoom = 3) {
  return Math.min(maxZoom, Math.max(minZoom, Number(zoomValue.toFixed(2))));
}

// handles the popup viewer (left/right arrows, zoom in/out, drag when zoomed)
function createPhotoLightbox(lightboxElements, onPhotoChange) {
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 3;
  const ZOOM_STEP = 0.25;

  let photos = [];
  let currentIndex = 0;
  let zoom = MIN_ZOOM;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let didDragMove = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let returnFocusTo = null;

  function applyTransform() {
    if (zoom <= MIN_ZOOM) {
      panX = 0;
      panY = 0;
    }

    lightboxElements.image.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    lightboxElements.zoomLevel.textContent = `${Math.round(zoom * 100)}%`;
    lightboxElements.zoomOutBtn.disabled = zoom <= MIN_ZOOM;
    lightboxElements.zoomInBtn.disabled = zoom >= MAX_ZOOM;
    lightboxElements.resetBtn.disabled = zoom <= MIN_ZOOM && panX === 0 && panY === 0;
    lightboxElements.viewport.classList.toggle("is-zoomed", zoom > MIN_ZOOM);
  }

  function resetZoom() {
    zoom = MIN_ZOOM;
    panX = 0;
    panY = 0;
    applyTransform();
  }

  function setZoom(nextZoom) {
    zoom = clampZoomLevel(nextZoom, MIN_ZOOM, MAX_ZOOM);
    applyTransform();
  }

  function showPhotoAt(index) {
    if (photos.length === 0) return;

    currentIndex = ((index % photos.length) + photos.length) % photos.length;
    const activePhoto = photos[currentIndex];

    lightboxElements.image.onerror = () => {
      lightboxElements.image.onerror = null;
      lightboxElements.image.src = FALLBACK_IMAGE;
      lightboxElements.caption.textContent = "Fallback view · Image could not be loaded";
    };

    lightboxElements.image.src = activePhoto.url;
    lightboxElements.image.alt = activePhoto.alt;
    lightboxElements.caption.textContent = activePhoto.credit || activePhoto.alt;
    lightboxElements.counter.textContent = `${currentIndex + 1} / ${photos.length}`;

    const hasMultiple = photos.length > 1;
    lightboxElements.prevBtn.hidden = !hasMultiple;
    lightboxElements.nextBtn.hidden = !hasMultiple;

    resetZoom();

    if (typeof onPhotoChange === "function") {
      onPhotoChange(currentIndex);
    }
  }

  function open(index = currentIndex, triggerElement = null) {
    if (photos.length === 0) return;

    returnFocusTo = triggerElement;
    showPhotoAt(index);
    lightboxElements.root.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxElements.closeBtn.focus();
  }

  function close() {
    if (lightboxElements.root.hidden) return;

    lightboxElements.root.hidden = true;
    document.body.style.overflow = "";
    resetZoom();

    if (returnFocusTo && typeof returnFocusTo.focus === "function") {
      returnFocusTo.focus();
    }
  }

  function setPhotos(nextPhotos, startIndex = 0) {
    photos = Array.isArray(nextPhotos) ? nextPhotos : [];
    currentIndex = startIndex;
  }

  lightboxElements.closeBtn.addEventListener("click", close);
  lightboxElements.prevBtn.addEventListener("click", () => showPhotoAt(currentIndex - 1));
  lightboxElements.nextBtn.addEventListener("click", () => showPhotoAt(currentIndex + 1));
  lightboxElements.zoomInBtn.addEventListener("click", () => setZoom(zoom + ZOOM_STEP));
  lightboxElements.zoomOutBtn.addEventListener("click", () => setZoom(zoom - ZOOM_STEP));
  lightboxElements.resetBtn.addEventListener("click", resetZoom);

  // double click to quickly toggle zoom
  lightboxElements.image.addEventListener("dblclick", () => {
    setZoom(zoom > MIN_ZOOM ? MIN_ZOOM : 2);
  });

  // scroll wheel zoom
  lightboxElements.viewport.addEventListener(
    "wheel",
    (event) => {
      if (lightboxElements.root.hidden) return;
      event.preventDefault();
      const delta = event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
      setZoom(zoom + delta);
    },
    { passive: false },
  );

  // drag around when zoomed in
  lightboxElements.viewport.addEventListener("pointerdown", (event) => {
    if (zoom <= MIN_ZOOM) return;
    isDragging = true;
    didDragMove = false;
    dragStartX = event.clientX - panX;
    dragStartY = event.clientY - panY;
    lightboxElements.viewport.classList.add("is-dragging");
    lightboxElements.viewport.setPointerCapture(event.pointerId);
  });

  lightboxElements.viewport.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    didDragMove = true;
    panX = event.clientX - dragStartX;
    panY = event.clientY - dragStartY;
    applyTransform();
  });

  function stopDragging() {
    if (!isDragging) return;
    isDragging = false;
    lightboxElements.viewport.classList.remove("is-dragging");
  }

  lightboxElements.viewport.addEventListener("pointerup", stopDragging);
  lightboxElements.viewport.addEventListener("pointercancel", stopDragging);

  // close when clicking dark area outside image
  lightboxElements.root.addEventListener("click", (event) => {
    if (didDragMove) {
      didDragMove = false;
      return;
    }
    if (event.target === lightboxElements.root || event.target === lightboxElements.viewport) {
      close();
    }
  });

  // keyboard controls while popup is open
  document.addEventListener("keydown", (event) => {
    if (lightboxElements.root.hidden) return;

    if (event.key === "Escape") {
      close();
    } else if (event.key === "ArrowLeft" && photos.length > 1) {
      showPhotoAt(currentIndex - 1);
    } else if (event.key === "ArrowRight" && photos.length > 1) {
      showPhotoAt(currentIndex + 1);
    } else if (event.key === "+" || event.key === "=") {
      setZoom(zoom + ZOOM_STEP);
    } else if (event.key === "-" || event.key === "_") {
      setZoom(zoom - ZOOM_STEP);
    } else if (event.key === "0") {
      resetZoom();
    }
  });

  return { open, close, setPhotos, showPhotoAt };
}

function initLiveExplorer() {
  const form = document.getElementById("location-form");
  const input = document.getElementById("location-input");
  if (!form || !input) return;

  const elements = {
    form,
    input,
    searchBtn: document.getElementById("search-btn"),
    surpriseBtn: document.getElementById("explorer-surprise-btn"),
    status: document.getElementById("explorer-status"),
    resultCard: document.getElementById("destination-result"),
    imageTrigger: document.getElementById("result-image-trigger"),
    image: document.getElementById("result-image"),
    credit: document.getElementById("result-credit"),
    gallery: document.getElementById("result-gallery"),
    region: document.getElementById("result-region"),
    title: document.getElementById("result-title"),
    coords: document.getElementById("result-coords"),
    extra: document.getElementById("result-extra"),
    summary: document.getElementById("result-summary"),
    wikiLink: document.getElementById("result-wiki-link"),
    mapLink: document.getElementById("result-map-link"),
    saveBtn: document.getElementById("save-place-btn"),
  };

  function syncResultSaveButton() {
    if (!window.AtlasStore || !elements.saveBtn) return;
    window.AtlasStore.updateSaveButtonState(
      elements.saveBtn,
      window.AtlasStore.isPlaceSaved(elements.title.textContent),
    );
  }

  window.AtlasStore?.syncSavedNavBadge();
  syncResultSaveButton();

  elements.saveBtn?.addEventListener("click", () => {
    if (!window.AtlasStore) return;
    const activePhoto = currentPhotos[activePhotoIndex] || currentPhotos[0];
    const result = window.AtlasStore.toggleSavedPlace({
      title: elements.title.textContent,
      region: elements.region.textContent,
      coords: elements.coords.textContent,
      extra: elements.extra.textContent,
      summary: elements.summary.textContent,
      imageUrl: activePhoto?.url || elements.image.getAttribute("src") || FALLBACK_IMAGE,
      imageAlt: activePhoto?.alt || elements.image.alt,
      wikiUrl: elements.wikiLink.href,
      mapUrl: elements.mapLink.href,
    });
    window.AtlasStore.updateSaveButtonState(elements.saveBtn, result.saved);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "atlas-saved-places") {
      window.AtlasStore?.syncSavedNavBadge();
      syncResultSaveButton();
    }
  });

  const lightboxElements = {
    root: document.getElementById("photo-lightbox"),
    viewport: document.getElementById("lightbox-viewport"),
    image: document.getElementById("lightbox-image"),
    caption: document.getElementById("lightbox-caption"),
    counter: document.getElementById("lightbox-counter"),
    zoomLevel: document.getElementById("lightbox-zoom-level"),
    zoomInBtn: document.getElementById("lightbox-zoom-in"),
    zoomOutBtn: document.getElementById("lightbox-zoom-out"),
    resetBtn: document.getElementById("lightbox-zoom-reset"),
    closeBtn: document.getElementById("lightbox-close"),
    prevBtn: document.getElementById("lightbox-prev"),
    nextBtn: document.getElementById("lightbox-next"),
  };

  let currentPhotos = [
    {
      url: elements.image.getAttribute("src") || FALLBACK_IMAGE,
      alt: elements.image.alt || "Featured destination photo",
      credit: elements.credit.textContent || "Featured photo",
    },
  ];
  let activePhotoIndex = 0;

  function selectGalleryPhoto(index) {
    if (index < 0 || index >= currentPhotos.length) return;
    activePhotoIndex = index;
    setFeaturedPhoto(elements, currentPhotos[index]);
    highlightActiveThumbnail(elements.gallery, index);
  }

  const lightbox = lightboxElements.root
    ? createPhotoLightbox(lightboxElements, (newIndex) => {
        selectGalleryPhoto(newIndex);
      })
    : null;

  if (lightbox) {
    lightbox.setPhotos(currentPhotos, activePhotoIndex);
  }

  if (elements.imageTrigger && lightbox) {
    elements.imageTrigger.addEventListener("click", () => {
      lightbox.open(activePhotoIndex, elements.imageTrigger);
    });
  }

  const quickChips = document.querySelectorAll(".pick-chip");
  const placeCards = document.querySelectorAll(".place-card[data-place]");

  async function explorePlace(query, shouldScroll = false) {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      setExplorerStatus(elements, "Please enter a city, island, or country name.", true);
      return;
    }

    const requestId = ++activeRequestId;
    updateActiveChip(quickChips, cleanQuery);
    setLoadingState(elements, true);
    setExplorerStatus(elements, `Finding "${cleanQuery}" and gathering location photos...`);

    try {
      const location = await fetchLocationDetails(cleanQuery);
      if (requestId !== activeRequestId) return;

      if (!location) {
        setExplorerStatus(
          elements,
          `We couldn't find "${cleanQuery}". Try a city or landmark like "Kyoto" or "Reykjavik".`,
          true,
        );
        return;
      }

      const [story, commonsPhotos] = await Promise.all([
        fetchPlaceStory(location.displayTitle).catch(() => null),
        fetchLocationPhotos(location.displayTitle),
      ]);

      if (requestId !== activeRequestId) return;

      currentPhotos = buildPhotoGallery(location.displayTitle, story?.imageUrl, commonsPhotos);
      activePhotoIndex = 0;

      if (lightbox) {
        lightbox.setPhotos(currentPhotos, activePhotoIndex);
      }

      renderDestination(elements, location, story, currentPhotos, selectGalleryPhoto);
      syncResultSaveButton();
      setExplorerStatus(elements, `Showing live location details and photos for ${location.displayTitle}.`);

      if (shouldScroll) {
        elements.resultCard.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "nearest",
        });
      }
    } catch (error) {
      if (requestId !== activeRequestId) return;
      console.error("Explorer error:", error);
      setExplorerStatus(
        elements,
        "Unable to reach the location API right now. Please check your connection and try again.",
        true,
      );
    } finally {
      if (requestId === activeRequestId) {
        setLoadingState(elements, false);
      }
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    explorePlace(input.value);
  });

  elements.surpriseBtn.addEventListener("click", () => {
    const currentTitle = elements.title.textContent.toLowerCase();
    const candidates = SURPRISE_EXPLORER_PLACES.filter(
      (place) => place.toLowerCase() !== currentTitle,
    );
    const randomPlace = candidates[Math.floor(Math.random() * candidates.length)];

    input.value = randomPlace;
    explorePlace(randomPlace);
  });

  quickChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const place = chip.dataset.place || chip.textContent;
      input.value = place;
      explorePlace(place);
    });
  });

  placeCards.forEach((card) => {
    const triggerCard = () => {
      const place = card.dataset.place;
      if (!place) return;
      input.value = place;
      explorePlace(place, true);
    };

    card.addEventListener("click", (event) => {
      // Preserve the card's modal button ("Wander here →" / "Take a look →")
      if (event.target instanceof Element && event.target.closest(".place-link")) {
        return;
      }
      triggerCard();
    });

    card.addEventListener("keydown", (event) => {
      if (event.target !== card) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        triggerCard();
      }
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLiveExplorer);
} else {
  initLiveExplorer();
}
