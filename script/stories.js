// explorer stories & photo reviews backed by localStorage with canvas image compression

const STORIES_STORAGE_KEY = "atlas-explorer-stories";
const STORIES_FALLBACK_IMAGE = "../assets/alpine-lake.png";
const MAX_STORY_PHOTOS = 4;

const INITIAL_STORIES = [
  {
    id: "seed-kyoto",
    name: "Maya R.",
    place: "Kyoto, Japan",
    rating: 5,
    text: "Walking through quiet side streets before sunrise made the city feel unhurried. Every garden and wooden facade seemed to hold a small ritual.",
    photos: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80",
    ],
    createdAt: "Featured note",
    isSeed: true,
  },
  {
    id: "seed-amalfi",
    name: "Liam K.",
    place: "Amalfi, Italy",
    rating: 5,
    text: "Following the coastal paths above the water gave us views without any rush. Stopping for espresso and lemons along the way turned a simple walk into the highlight.",
    photos: [
      "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1000&q=80",
    ],
    createdAt: "Featured note",
    isSeed: true,
  },
];

let activePhotoBatchId = 0;

function getStoredStories() {
  try {
    const raw = localStorage.getItem(STORIES_STORAGE_KEY);
    if (!raw) return [...INITIAL_STORIES];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...INITIAL_STORIES];
  } catch {
    return [...INITIAL_STORIES];
  }
}

function writeStoredStories(stories) {
  try {
    localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(stories));
    return true;
  } catch {
    return false;
  }
}

function formatStarRating(rating) {
  const safe = Math.min(5, Math.max(1, Number(rating) || 5));
  return `${"★".repeat(safe)}${"☆".repeat(5 - safe)}`;
}

function filterStoriesList(stories, searchTerm) {
  const cleanSearch = searchTerm.trim().toLowerCase();
  if (!cleanSearch) return stories;

  return stories.filter((story) => {
    const haystack = `${story.place} ${story.name} ${story.text}`.toLowerCase();
    return haystack.includes(cleanSearch);
  });
}

// downscale and compress uploaded images via canvas so localStorage stays compact
function compressImageToDataUrl(file, maxDimension = 800, quality = 0.76) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const longestSide = Math.max(img.width || 1, img.height || 1);
        const scale = Math.min(1, maxDimension / longestSide);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Canvas unavailable"));
          return;
        }

        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = String(event.target?.result || "");
    };

    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

function initStoriesPage() {
  if (typeof document === "undefined") return;
  window.AtlasStore?.initSubpageShell();

  const form = document.getElementById("story-form");
  const nameInput = document.getElementById("story-name");
  const placeInput = document.getElementById("story-place");
  const ratingSelect = document.getElementById("story-rating");
  const textInput = document.getElementById("story-text");
  const photoInput = document.getElementById("story-photos");
  const publishBtn = document.getElementById("publish-story-btn");
  const previewStrip = document.getElementById("photo-preview-strip");
  const statusEl = document.getElementById("story-status");
  const grid = document.getElementById("stories-grid");
  const emptyState = document.getElementById("stories-empty");
  const searchInput = document.getElementById("story-search");

  if (!form || !grid) return;

  let pendingPhotos = [];
  let searchQuery = "";

  function setStatus(message, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle("is-error", isError);
  }

  function renderPendingPreviews() {
    if (!previewStrip) return;
    previewStrip.innerHTML = "";
    previewStrip.hidden = pendingPhotos.length === 0;

    pendingPhotos.forEach((dataUrl, index) => {
      const wrap = document.createElement("div");
      wrap.className = "preview-thumb-wrap";

      const img = document.createElement("img");
      img.src = dataUrl;
      img.alt = `Selected photo preview ${index + 1}`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "preview-remove-btn";
      removeBtn.setAttribute("aria-label", `Remove photo ${index + 1}`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => {
        pendingPhotos.splice(index, 1);
        renderPendingPreviews();
        setStatus(
          pendingPhotos.length > 0
            ? `${pendingPhotos.length} of ${MAX_STORY_PHOTOS} photos attached.`
            : "",
        );
      });

      wrap.appendChild(img);
      wrap.appendChild(removeBtn);
      previewStrip.appendChild(wrap);
    });
  }

  photoInput?.addEventListener("change", async () => {
    const selected = Array.from(photoInput.files || []);
    photoInput.value = "";
    if (selected.length === 0) return;

    const slotsLeft = MAX_STORY_PHOTOS - pendingPhotos.length;
    if (slotsLeft <= 0) {
      setStatus(`Maximum of ${MAX_STORY_PHOTOS} photos reached for this story.`, true);
      return;
    }

    const batchId = ++activePhotoBatchId;
    const filesToProcess = selected.slice(0, slotsLeft);
    if (publishBtn) publishBtn.disabled = true;
    setStatus(`Preparing ${filesToProcess.length} photo(s)...`);

    try {
      const compressed = await Promise.all(
        filesToProcess.map((file) => compressImageToDataUrl(file)),
      );
      if (batchId !== activePhotoBatchId) return;

      pendingPhotos = [...pendingPhotos, ...compressed];
      renderPendingPreviews();
      setStatus(
        selected.length > slotsLeft
          ? `Attached ${filesToProcess.length} photo(s) (limit is ${MAX_STORY_PHOTOS}).`
          : `${pendingPhotos.length} of ${MAX_STORY_PHOTOS} photos ready.`,
      );
    } catch {
      if (batchId !== activePhotoBatchId) return;
      setStatus("Could not process one of the selected images. Try another file.", true);
    } finally {
      if (batchId === activePhotoBatchId && publishBtn) {
        publishBtn.disabled = false;
      }
    }
  });

  function renderStoriesFeed() {
    const allStories = getStoredStories();
    const visibleStories = filterStoriesList(allStories, searchQuery);

    grid.innerHTML = "";

    if (visibleStories.length === 0) {
      grid.hidden = true;
      if (emptyState) emptyState.hidden = false;
      return;
    }

    grid.hidden = false;
    if (emptyState) emptyState.hidden = true;

    visibleStories.forEach((story) => {
      const card = document.createElement("article");
      card.className = "saved-card";

      const photos = Array.isArray(story.photos) && story.photos.length > 0
        ? story.photos
        : [STORIES_FALLBACK_IMAGE];

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "saved-card-media";

      const mainImg = document.createElement("img");
      mainImg.src = photos[0];
      mainImg.alt = `Photo from ${story.place}`;
      mainImg.loading = "lazy";
      mainImg.onerror = () => {
        mainImg.onerror = null;
        mainImg.src = STORIES_FALLBACK_IMAGE;
      };
      mediaWrap.appendChild(mainImg);

      if (photos.length > 1) {
        const thumbRow = document.createElement("div");
        thumbRow.className = "story-card-thumbs";

        photos.forEach((photoSrc, idx) => {
          const thumbBtn = document.createElement("button");
          thumbBtn.type = "button";
          thumbBtn.className = idx === 0 ? "result-thumb is-active" : "result-thumb";
          thumbBtn.style.width = "46px";
          thumbBtn.style.height = "34px";
          thumbBtn.setAttribute("aria-label", `View photo ${idx + 1} of ${story.place}`);

          const thumbImg = document.createElement("img");
          thumbImg.src = photoSrc;
          thumbImg.alt = `${story.place} thumbnail ${idx + 1}`;
          thumbImg.loading = "lazy";
          thumbBtn.appendChild(thumbImg);

          thumbBtn.addEventListener("click", () => {
            mainImg.src = photoSrc;
            thumbRow.querySelectorAll(".result-thumb").forEach((btn, i) => {
              btn.classList.toggle("is-active", i === idx);
            });
          });

          thumbRow.appendChild(thumbBtn);
        });

        mediaWrap.appendChild(thumbRow);
      }

      const body = document.createElement("div");
      body.className = "saved-card-body";

      const kicker = document.createElement("p");
      kicker.className = "kicker";
      kicker.style.marginBottom = "4px";
      kicker.textContent = `${formatStarRating(story.rating)} · ${story.createdAt || "Explorer"}`;

      const title = document.createElement("h3");
      title.textContent = story.place;

      const copy = document.createElement("p");
      copy.className = "result-summary";
      copy.style.margin = "6px 0 14px";
      copy.textContent = `“${story.text}”`;

      const actions = document.createElement("div");
      actions.className = "saved-card-actions";
      actions.style.marginTop = "auto";

      const author = document.createElement("span");
      author.style.fontSize = "12px";
      author.style.fontWeight = "700";
      author.textContent = `— ${story.name}`;
      actions.appendChild(author);

      if (!story.isSeed) {
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "pick-chip";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
          const next = getStoredStories().filter((item) => item.id !== story.id);
          writeStoredStories(next);
          renderStoriesFeed();
        });
        actions.appendChild(removeBtn);
      }

      body.appendChild(kicker);
      body.appendChild(title);
      body.appendChild(copy);
      body.appendChild(actions);

      card.appendChild(mediaWrap);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const cleanName = nameInput.value.trim();
    const cleanPlace = placeInput.value.trim();
    const cleanText = textInput.value.trim();

    if (!cleanName || !cleanPlace || !cleanText) {
      setStatus("Please fill in your name, destination, and experience.", true);
      return;
    }

    const entry = {
      id: `story-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      place: cleanPlace,
      rating: Number(ratingSelect.value) || 5,
      text: cleanText,
      photos: pendingPhotos.length > 0 ? [...pendingPhotos] : [STORIES_FALLBACK_IMAGE],
      createdAt: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      isSeed: false,
    };

    const nextList = [entry, ...getStoredStories()];
    if (!writeStoredStories(nextList)) {
      setStatus("Browser storage limit reached—try removing a photo and publishing again.", true);
      return;
    }

    form.reset();
    pendingPhotos = [];
    renderPendingPreviews();
    setStatus(`Published your story for ${cleanPlace}.`);
    renderStoriesFeed();
  });

  searchInput?.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderStoriesFeed();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "atlas-saved-places") {
      window.AtlasStore?.syncSavedNavBadge();
    } else if (event.key === STORIES_STORAGE_KEY) {
      renderStoriesFeed();
    }
  });

  renderStoriesFeed();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStoriesPage);
  } else {
    initStoriesPage();
  }
}