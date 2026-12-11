/* =========================================
   ATLAS.LY - SMART PACKING ASSISTANT
   ========================================= */

// HTML elements
const tripForm = document.getElementById("trip-form");
const destinationInput = document.getElementById("destination");
const durationInput = document.getElementById("duration");
const travelTypeInput = document.getElementById("travel-type");

const weatherPanel = document.getElementById("weather-panel");
const weatherLocation = document.getElementById("weather-location");
const weatherStatus = document.getElementById("weather-status");
const weatherIcon = document.getElementById("weather-icon");
const weatherTemperature = document.getElementById("weather-temperature");
const weatherDescription = document.getElementById("weather-description");

const packingResults = document.getElementById("packing-results");
const packingDestination = document.getElementById("packing-destination");
const packingCategories = document.getElementById("packing-categories");

const progressCount = document.getElementById("progress-count");
const progressPercentage = document.getElementById("progress-percentage");
const progressFill = document.getElementById("progress-fill");
const progressBar = document.getElementById("progress-bar");
const progressMessage = document.getElementById("progress-message");

const customItemForm = document.getElementById("custom-item-form");
const customItemInput = document.getElementById("custom-item");
const customCategoryInput = document.getElementById("custom-category");

const saveTripButton = document.getElementById("save-trip");
const newTripButton = document.getElementById("new-trip");
const savedPackingLists = document.getElementById("saved-packing-lists");

// Initialize shared Atlas.ly theme and navigation
window.AtlasStore?.initSubpageShell();
window.addEventListener("storage", (event) => {
  if (event.key === "atlas-saved-places") {
    window.AtlasStore?.syncSavedNavBadge();
  }
});


// Application data
let currentTrip = null;

const STORAGE_KEY = "atlasly-packing-lists";


// Generate unique IDs
function generateId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return Date.now().toString() + Math.random().toString(36).slice(2);
}


// =========================================
// 1. GENERATE PACKING CHECKLIST
// =========================================

function generatePackingItems(days, travelType) {

  const clothingDays = Math.min(days, 7);

  const categories = {
    "Clothing": [
      "T-shirts / Tops",
      "Bottom wear",
      "Undergarments",
      "Sleepwear",
      "Comfortable footwear",
      "Extra outfit"
    ],

    "Toiletries": [
      "Toothbrush and toothpaste",
      "Shampoo and conditioner",
      "Face wash",
      "Moisturiser",
      "Sunscreen",
      "Comb"
    ],

    "Documents": [
      "Identity proof",
      "Travel tickets",
      "Hotel booking details",
      "Emergency contact information"
    ],

    "Electronics": [
      "Mobile phone",
      "Phone charger",
      "Power bank",
      "Earphones"
    ],

    "Accessories": [
      "Wallet",
      "Sunglasses",
      "Water bottle",
      "Small backpack"
    ]
  };

  // Adjust clothing suggestions based on trip duration
  categories["Clothing"].push(
    `${clothingDays} day(s) worth of clothing`
  );

  // Add items based on travel type
  if (travelType === "adventure") {
    categories["Accessories"].push(
      "Comfortable hiking shoes",
      "Small first-aid kit",
      "Reusable water bottle"
    );
  }

  if (travelType === "beach") {
    categories["Clothing"].push(
      "Swimwear",
      "Lightweight clothes"
    );

    categories["Accessories"].push(
      "Beach towel",
      "Sunglasses"
    );
  }

  if (travelType === "business") {
    categories["Clothing"].push(
      "Formal clothes",
      "Formal shoes"
    );

    categories["Documents"].push(
      "Work-related documents"
    );

    categories["Electronics"].push(
      "Laptop",
      "Laptop charger"
    );
  }

  // Convert categories into an array of items
  const items = [];

  Object.entries(categories).forEach(([category, names]) => {

    names.forEach(name => {
      items.push({
        id: generateId(),
        name: name,
        category: category,
        packed: false,
        custom: false
      });
    });

  });

  return items;
}


// =========================================
// 2. GENERATE A NEW TRIP
// =========================================

tripForm.addEventListener("submit", async function (event) {

  event.preventDefault();

  const destination = destinationInput.value.trim();
  const days = Number(durationInput.value);
  const travelType = travelTypeInput.value;

  if (!destination || !Number.isInteger(days) || days < 1 || days > 30) {
    alert("Please enter a valid destination and trip duration.");
    return;
  }

  currentTrip = {
    id: generateId(),
    destination: destination,
    days: days,
    travelType: travelType,
    items: generatePackingItems(days, travelType)
  };

  packingDestination.textContent =
    `${destination} · ${days} day(s)`;

  packingResults.hidden = false;

  renderPackingList();
  updateProgress();

  weatherPanel.hidden = false;

  weatherStatus.textContent = "Checking destination weather...";
  weatherLocation.textContent = `Weather in ${destination}`;
  weatherIcon.textContent = "⏳";
  weatherTemperature.textContent = "--°C";
  weatherDescription.textContent = "Loading...";

  // Fetch weather without preventing checklist generation
  await fetchWeather(destination, days);

  packingResults.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

});


// =========================================
// 3. WEATHER INTEGRATION
// Open-Meteo API
// =========================================

async function fetchWeather(destination, days) {

  try {

    // Step 1: Find destination coordinates
    const geoURL =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`;

    const geoResponse = await fetch(geoURL);

    if (!geoResponse.ok) {
      throw new Error("Could not find destination.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Destination not found.");
    }

    const place = geoData.results[0];

    const latitude = place.latitude;
    const longitude = place.longitude;

    // Step 2: Get weather forecast
    const forecastDays = Math.min(days, 16);

    const weatherURL =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&forecast_days=${forecastDays}&timezone=auto`;

    const weatherResponse = await fetch(weatherURL);

    if (!weatherResponse.ok) {
      throw new Error("Weather information unavailable.");
    }

    const weatherData = await weatherResponse.json();

    // Step 3: Display weather
    const temperature = weatherData.current.temperature_2m;
    const weatherCode = weatherData.current.weather_code;

    const description = getWeatherDescription(weatherCode);
    const icon = getWeatherIcon(weatherCode);

    weatherLocation.textContent =
      `Weather in ${place.name}${place.country ? ", " + place.country : ""}`;

    weatherTemperature.textContent = `${Math.round(temperature)}°C`;
    weatherDescription.textContent = description;
    weatherIcon.textContent = icon;

    weatherStatus.textContent =
      `Current conditions · Forecast checked for ${forecastDays} day(s).`;

    // Step 4: Generate weather-based packing suggestions
    addWeatherSuggestions(weatherData.daily);

  } catch (error) {

    console.error("Weather error:", error);

    weatherIcon.textContent = "🌍";
    weatherTemperature.textContent = "--°C";
    weatherDescription.textContent = "Weather unavailable";

    weatherStatus.textContent =
      "We couldn't fetch the forecast. Your general packing list is still ready.";

  }

}


// =========================================
// 4. WEATHER DESCRIPTION AND ICON
// =========================================

function getWeatherDescription(code) {

  if (code === 0) return "Clear sky";

  if ([1, 2, 3].includes(code)) {
    return "Partly cloudy";
  }

  if ([45, 48].includes(code)) {
    return "Foggy";
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return "Drizzle";
  }

  if ([61, 63, 65, 66, 67].includes(code)) {
    return "Rain";
  }

  if ([71, 73, 75, 77].includes(code)) {
    return "Snow";
  }

  if ([80, 81, 82].includes(code)) {
    return "Rain showers";
  }

  if ([85, 86].includes(code)) {
    return "Snow showers";
  }

  if ([95, 96, 99].includes(code)) {
    return "Thunderstorm";
  }

  return "Weather conditions";
}


function getWeatherIcon(code) {

  if (code === 0) return "☀️";

  if ([1, 2, 3].includes(code)) return "⛅";

  if ([45, 48].includes(code)) return "🌫️";

  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";

  if ([61, 63, 65, 66, 67].includes(code)) return "🌧️";

  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";

  if ([80, 81, 82].includes(code)) return "🌦️";

  if ([95, 96, 99].includes(code)) return "⛈️";

  return "🌍";
}


// =========================================
// 5. WEATHER-BASED PACKING SUGGESTIONS
// =========================================

function addWeatherSuggestions(dailyWeather) {

  if (!currentTrip || !dailyWeather) return;

  const suggestions = [];

  const minimumTemperatures = dailyWeather.temperature_2m_min || [];
  const rainProbabilities = dailyWeather.precipitation_probability_max || [];

  const lowestTemperature = Math.min(...minimumTemperatures);
  const highestRainProbability = Math.max(...rainProbabilities);

  if (lowestTemperature <= 12) {
    suggestions.push({
      name: "Warm jacket",
      category: "Clothing"
    });

    suggestions.push({
      name: "Warm socks",
      category: "Clothing"
    });
  }

  if (highestRainProbability >= 40) {
    suggestions.push({
      name: "Umbrella or raincoat",
      category: "Accessories"
    });

    suggestions.push({
      name: "Waterproof bag cover",
      category: "Accessories"
    });
  }

  suggestions.forEach(suggestion => {

    const alreadyExists = currentTrip.items.some(item =>
      item.name.toLowerCase() === suggestion.name.toLowerCase()
    );

    if (!alreadyExists) {
      currentTrip.items.push({
        id: generateId(),
        name: suggestion.name,
        category: suggestion.category,
        packed: false,
        custom: false
      });
    }

  });

  renderPackingList();
  updateProgress();

}


// =========================================
// 6. DISPLAY PACKING CHECKLIST
// =========================================

function renderPackingList() {

  if (!currentTrip) return;

  packingCategories.replaceChildren();

  const categories = [
    "Clothing",
    "Toiletries",
    "Documents",
    "Electronics",
    "Accessories",
    "Personal"
  ];

  categories.forEach(category => {

    const categoryItems = currentTrip.items.filter(
      item => item.category === category
    );

    if (categoryItems.length === 0) return;

    const categoryCard = document.createElement("div");
    categoryCard.className = "packing-category";

    const heading = document.createElement("h3");
    heading.textContent = category;

    categoryCard.appendChild(heading);

    categoryItems.forEach(item => {

      const itemRow = document.createElement("div");
      itemRow.className = "packing-item";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.packed;
      checkbox.id = `item-${item.id}`;
      checkbox.dataset.itemId = item.id;

      const label = document.createElement("label");
      label.htmlFor = checkbox.id;
      label.textContent = item.name;

      itemRow.appendChild(checkbox);
      itemRow.appendChild(label);

      // Only custom items can be removed
      if (item.custom) {

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-item";
        removeButton.textContent = "✕";
        removeButton.setAttribute("aria-label", `Remove ${item.name}`);
        removeButton.dataset.removeId = item.id;

        itemRow.appendChild(removeButton);

      }

      categoryCard.appendChild(itemRow);

    });

    packingCategories.appendChild(categoryCard);

  });

}


// =========================================
// 7. PACKING PROGRESS TRACKER
// =========================================

function updateProgress() {

  if (!currentTrip) return;

  const totalItems = currentTrip.items.length;

  const packedItems = currentTrip.items.filter(
    item => item.packed
  ).length;

  const percentage = totalItems === 0
    ? 0
    : Math.round((packedItems / totalItems) * 100);

  progressCount.textContent =
    `${packedItems} / ${totalItems} packed`;

  progressPercentage.textContent = `${percentage}%`;

  progressFill.style.width = `${percentage}%`;

  progressBar.setAttribute("aria-valuenow", percentage);

  if (percentage === 100) {
    progressMessage.textContent =
      "Everything is packed. You're ready for your journey!";
  } else if (percentage >= 50) {
    progressMessage.textContent =
      "Great progress! You're getting closer.";
  } else if (percentage > 0) {
    progressMessage.textContent =
      "Good start! Keep packing your essentials.";
  } else {
    progressMessage.textContent =
      "Your journey starts here!";
  }

}


// Handle checkbox changes and custom item removal
packingCategories.addEventListener("change", function (event) {

  if (!currentTrip) return;

  if (event.target.matches('input[type="checkbox"]')) {

    const itemId = event.target.dataset.itemId;

    const item = currentTrip.items.find(
      item => item.id === itemId
    );

    if (item) {
      item.packed = event.target.checked;
      updateProgress();
    }

  }

});


packingCategories.addEventListener("click", function (event) {

  if (!currentTrip) return;

  const removeButton = event.target.closest("[data-remove-id]");

  if (!removeButton) return;

  const itemId = removeButton.dataset.removeId;

  currentTrip.items = currentTrip.items.filter(
    item => item.id !== itemId
  );

  renderPackingList();
  updateProgress();

});


// =========================================
// 8. ADD CUSTOM PACKING ITEMS
// =========================================

customItemForm.addEventListener("submit", function (event) {

  event.preventDefault();

  if (!currentTrip) {
    alert("Please generate a packing list first.");
    return;
  }

  const itemName = customItemInput.value.trim();
  const category = customCategoryInput.value;

  if (!itemName) return;

  const duplicate = currentTrip.items.some(item =>
    item.name.toLowerCase() === itemName.toLowerCase()
  );

  if (duplicate) {
    alert("This item is already in your packing list.");
    return;
  }

  currentTrip.items.push({
    id: generateId(),
    name: itemName,
    category: category,
    packed: false,
    custom: true
  });

  customItemInput.value = "";

  renderPackingList();
  updateProgress();

});


// =========================================
// 9. LOCAL STORAGE
// Save and retrieve multiple packing lists
// =========================================

function getSavedLists() {

  try {
    const storedLists = localStorage.getItem(STORAGE_KEY);
    return storedLists ? JSON.parse(storedLists) : [];
  } catch (error) {
    console.error("Could not read saved lists:", error);
    return [];
  }

}


function storeSavedLists(lists) {

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
    return true;
  } catch (error) {
    console.error("Could not save packing lists:", error);
    alert("Unable to save. Your browser storage may be full or unavailable.");
    return false;
  }

}


// Save current packing list
saveTripButton.addEventListener("click", function () {

  if (!currentTrip) {
    alert("Generate a packing list first.");
    return;
  }

  const savedLists = getSavedLists();

  const tripToSave = {
    ...currentTrip,
    savedAt: new Date().toLocaleDateString()
  };

  savedLists.push(tripToSave);

  if (storeSavedLists(savedLists)) {
    renderSavedLists();
    alert("Your packing list has been saved!");
  }

});


// =========================================
// 10. DISPLAY SAVED PACKING LISTS
// =========================================

function renderSavedLists() {

  const savedLists = getSavedLists();

  savedPackingLists.replaceChildren();

  if (savedLists.length === 0) {

    const emptyMessage = document.createElement("p");
    emptyMessage.className = "packing-empty";
    emptyMessage.textContent = "You haven't saved any packing lists yet.";

    savedPackingLists.appendChild(emptyMessage);
    return;

  }

  savedLists.forEach((trip, index) => {

    const card = document.createElement("div");
    card.className = "saved-packing-card";

    const heading = document.createElement("h3");
    heading.textContent = trip.destination;

    const details = document.createElement("p");

    const packedCount = trip.items.filter(
      item => item.packed
    ).length;

    details.textContent =
      `${trip.days} day(s) · ${packedCount}/${trip.items.length} packed · Saved ${trip.savedAt || ""}`;

    // Load button
    const loadButton = document.createElement("button");
    loadButton.type = "button";
    loadButton.className = "button button-dark";
    loadButton.textContent = "Open list";
    loadButton.dataset.loadIndex = index;

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button button-outline";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.deleteIndex = index;

    card.appendChild(heading);
    card.appendChild(details);
    card.appendChild(loadButton);
    card.appendChild(deleteButton);

    savedPackingLists.appendChild(card);

  });

}


// Handle saved list actions
savedPackingLists.addEventListener("click", function (event) {

  const loadButton = event.target.closest("[data-load-index]");
  const deleteButton = event.target.closest("[data-delete-index]");

  const savedLists = getSavedLists();

  // Load a saved list
  if (loadButton) {

    const index = Number(loadButton.dataset.loadIndex);
    const trip = savedLists[index];

    if (!trip) return;

    currentTrip = JSON.parse(JSON.stringify(trip));

    destinationInput.value = currentTrip.destination;
    durationInput.value = currentTrip.days;
    travelTypeInput.value = currentTrip.travelType;

    packingDestination.textContent =
      `${currentTrip.destination} · ${currentTrip.days} day(s)`;

    packingResults.hidden = false;
    weatherPanel.hidden = true;

    renderPackingList();
    updateProgress();

    packingResults.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }

  // Delete a saved list
  if (deleteButton) {

    const index = Number(deleteButton.dataset.deleteIndex);

    if (!confirm("Delete this saved packing list?")) return;

    savedLists.splice(index, 1);

    if (storeSavedLists(savedLists)) {
      renderSavedLists();
    }

  }

});


// =========================================
// 11. CREATE A NEW PACKING LIST
// =========================================

newTripButton.addEventListener("click", function () {

  currentTrip = null;

  tripForm.reset();

  durationInput.value = 5;

  packingResults.hidden = true;
  weatherPanel.hidden = true;

  packingCategories.replaceChildren();

  tripForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

});


// =========================================
// 12. INITIALIZE PAGE
// =========================================

renderSavedLists();