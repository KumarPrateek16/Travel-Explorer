// daydream board page logic (renders bookmarked places + editable notes)

function filterSavedList(places, continentFilter, searchTerm) {
  const cleanSearch = searchTerm.trim().toLowerCase();

  return places.filter((place) => {
    const matchesRegion =
      continentFilter === "all" || (place.continent || "other") === continentFilter;

    if (!matchesRegion) return false;
    if (!cleanSearch) return true;

    const haystack = `${place.title} ${place.region} ${place.note || ""}`.toLowerCase();
    return haystack.includes(cleanSearch);
  });
}

function initSavedPage() {
  if (!window.AtlasStore) return;
  window.AtlasStore.initSubpageShell();

  const grid = document.getElementById("saved-grid");
  const emptyState = document.getElementById("saved-empty");
  const searchInput = document.getElementById("saved-search");
  const clearBtn = document.getElementById("clear-saved-btn");
  const filterButtons = document.querySelectorAll("[data-saved-filter]");

  let activeFilter = "all";
  let searchQuery = "";

  function renderSavedGrid() {
    const allSaved = window.AtlasStore.getSavedPlaces();
    const filtered = filterSavedList(allSaved, activeFilter, searchQuery);

    if (clearBtn) {
      clearBtn.hidden = allSaved.length === 0;
    }

    grid.innerHTML = "";

    if (filtered.length === 0) {
      grid.hidden = true;
      emptyState.hidden = false;
      return;
    }

    grid.hidden = false;
    emptyState.hidden = true;

    filtered.forEach((place) => {
      const card = document.createElement("article");
      card.className = "saved-card";

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "saved-card-media";

      const fallbackUrl = window.AtlasStore.getAssetPath("alpine-lake.png");
      const img = document.createElement("img");
      img.src = window.AtlasStore.resolveAssetUrl(place.imageUrl);
      img.alt = place.imageAlt || place.title;
      img.loading = "lazy";
      img.onerror = () => {
        img.onerror = null;
        img.src = fallbackUrl;
      };
      mediaWrap.appendChild(img);

      const body = document.createElement("div");
      body.className = "saved-card-body";

      const kicker = document.createElement("p");
      kicker.className = "kicker";
      kicker.style.marginBottom = "4px";
      kicker.textContent = place.region || "World Destination";

      const title = document.createElement("h3");
      title.textContent = place.title;

      const metaRow = document.createElement("div");
      metaRow.className = "result-meta";
      metaRow.style.marginTop = "4px";

      if (place.coords) {
        const coordsPill = document.createElement("span");
        coordsPill.className = "meta-pill";
        coordsPill.textContent = place.coords;
        metaRow.appendChild(coordsPill);
      }

      if (place.extra) {
        const extraPill = document.createElement("span");
        extraPill.className = "meta-pill";
        extraPill.textContent = place.extra;
        metaRow.appendChild(extraPill);
      }

      const noteLabel = document.createElement("label");
      noteLabel.className = "saved-note-label";
      noteLabel.setAttribute("for", `note-${place.id}`);
      noteLabel.textContent = "Your daydream note";

      const noteInput = document.createElement("textarea");
      noteInput.id = `note-${place.id}`;
      noteInput.className = "saved-note-input";
      noteInput.placeholder = "Jot down why you want to visit or a season to go...";
      noteInput.value = place.note || "";

      noteInput.addEventListener("input", () => {
        window.AtlasStore.updateSavedNote(place.id, noteInput.value);
      });

      const actions = document.createElement("div");
      actions.className = "saved-card-actions";

      const linkGroup = document.createElement("div");
      linkGroup.style.display = "flex";
      linkGroup.style.gap = "14px";

      if (place.wikiUrl) {
        const wikiLink = document.createElement("a");
        wikiLink.className = "text-link";
        wikiLink.href = place.wikiUrl;
        wikiLink.target = "_blank";
        wikiLink.rel = "noopener noreferrer";
        wikiLink.textContent = "Wiki ↗";
        linkGroup.appendChild(wikiLink);
      }

      if (place.mapUrl) {
        const mapLink = document.createElement("a");
        mapLink.className = "text-link";
        mapLink.href = place.mapUrl;
        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";
        mapLink.textContent = "Map ↗";
        linkGroup.appendChild(mapLink);
      }

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "pick-chip";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        window.AtlasStore.removeSavedPlace(place.id);
        renderSavedGrid();
      });

      actions.appendChild(linkGroup);
      actions.appendChild(removeBtn);

      body.appendChild(kicker);
      body.appendChild(title);
      if (metaRow.childElementCount > 0) body.appendChild(metaRow);
      body.appendChild(noteLabel);
      body.appendChild(noteInput);
      body.appendChild(actions);

      card.appendChild(mediaWrap);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.savedFilter || "all";
      filterButtons.forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      renderSavedGrid();
    });
  });

  searchInput?.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderSavedGrid();
  });

  clearBtn?.addEventListener("click", () => {
    window.AtlasStore.clearSavedPlaces();
    renderSavedGrid();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "atlas-saved-places") {
      window.AtlasStore.syncSavedNavBadge();
      renderSavedGrid();
    }
  });

  renderSavedGrid();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSavedPage);
  } else {
    initSavedPage();
  }
}
