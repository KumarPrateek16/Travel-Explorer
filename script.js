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
const themeLabel = themeToggle?.querySelector(".theme-label");

function getSavedTheme() {
  try {
    return localStorage.getItem("atlas-theme");
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle?.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggle?.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
  if (themeLabel) themeLabel.textContent = theme === "dark" ? "Light" : "Dark";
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
let lastSurprise;
let modalCloseTimer;

function openDestination(key) {
  const destination = destinations[key];
  if (!destination || !(destinationModal instanceof HTMLDialogElement)) return;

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

  document.body.classList.add("modal-open");
  destinationModal.showModal();
  modalImage.src = destination.image;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => modalCard?.classList.remove("is-entering"));
  });
}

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
  });
});

function scrollDestinations(direction) {
  if (!destinationRail) return;
  const card = destinationRail.querySelector(".place-card");
  const distance = (card?.getBoundingClientRect().width ?? 360) + 18;
  destinationRail.scrollBy({ left: distance * direction, behavior: "smooth" });
}

document.querySelector(".rail-previous")?.addEventListener("click", () => scrollDestinations(-1));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelector(".rail-next")?.addEventListener("click", () => scrollDestinations(1));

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
