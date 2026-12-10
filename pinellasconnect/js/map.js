/* =========================================================
   map.js
   The Map page. Every location gets a pin. The list next to
   the map has the same places, so people who can't use the map
   (keyboard users, screen readers, or no internet) still see everything.
   ========================================================= */

// The parts of the page that this file fills in
const mapApp = document.getElementById("map-app");
const mapSearch = document.getElementById("map-search");
const mapCategory = document.getElementById("map-category");
const mapCity = document.getElementById("map-city");
const mapList = document.getElementById("map-list");
const mapCount = document.getElementById("map-count");
const mapExtra = document.getElementById("map-extra");
const preview = document.getElementById("map-preview");
const previewBody = document.getElementById("preview-body");

// Leaflet (the map library) loads from the internet. If it didn't load,
// "L" won't exist, so we just show the list instead.
const mapLoaded = typeof L !== "undefined";
let map = null;
let pinLayer = null;
let pins = [];          // pins[i] goes with shownPlaces[i]
let shownPlaces = [];   // the places that match the filters right now


/* ---------- 1. Which places match the filters? ---------- */
// Gets every place that matches the search box, category, and city
function getMatchingPlaces() {
  const searchText = mapSearch.value.trim().toLowerCase();
  const category = mapCategory.value;
  const city = mapCity.value;

  return allLocations().filter(function (place) {
    const resource = place.resource;
    const text = (resource.name + " " + resource.description + " " + place.location.address).toLowerCase();

    const matchesSearch = searchText === "" || text.includes(searchText);
    const matchesCategory = category === "all" || resource.categories.includes(category);
    const matchesCity = city === "all" || place.location.city === city;
    return matchesSearch && matchesCategory && matchesCity;
  });
}


/* ---------- 2. The card that opens when you pick a place ---------- */
// Fills in the card for one place and then shows it
function showPreview(index) {
  const place = shownPlaces[index];
  const resource = place.resource;
  const category = getCategory(resource.categories[0]);
  const phone = resource.phones[0].number;

  previewBody.innerHTML = `
    <div class="preview-item">
      <span class="badge">${category.short}</span>
      <h3>${resource.name}</h3>
      <p><strong>${place.location.label}</strong><br>${place.location.address}</p>
      <p>${resource.hours}</p>
      <div class="preview-actions">
        <a class="button button-small button-secondary" href="${telHref(phone)}">Call</a>
        <button class="button button-small button-secondary details-button" type="button" data-id="${resource.id}">Details</button>
      </div>
    </div>`;
  preview.hidden = false;

  // Highlight the pin and the list item that go with it
  document.querySelectorAll(".pin.is-active").forEach(function (pin) {
    pin.classList.remove("is-active");
  });
  if (pins[index] && pins[index].getElement()) {
    pins[index].getElement().querySelector(".pin").classList.add("is-active");
  }
  document.querySelectorAll(".map-list-item").forEach(function (item) {
    item.classList.toggle("is-active", item.dataset.index === String(index));
  });
}

// The X button closes the card and turns off the pin's highlight
document.getElementById("preview-close").addEventListener("click", function () {
  preview.hidden = true;
  document.querySelectorAll(".pin.is-active").forEach(function (pin) {
    pin.classList.remove("is-active");
  });
});


/* ---------- 3. Draw the list and the pins ---------- */
// Shows the list and the pins again whenever a filter changes
function render() {
  shownPlaces = getMatchingPlaces();

  // First, the list
  let listHTML = "";
  shownPlaces.forEach(function (place, index) {
    const resource = place.resource;
    const category = getCategory(resource.categories[0]);

    // Only add a "Show on Map" button if the map actually loaded
    let showOnMapButton = "";
    if (mapLoaded) {
      showOnMapButton = `<button type="button" data-show="${index}">Show on Map<span class="visually-hidden">: ${resource.name}</span></button>`;
    }

    listHTML += `
      <li class="map-list-item" data-index="${index}">
        <p>${category.short}</p>
        <h3>${resource.name}</h3>
        <p>${place.location.address}</p>
        <div class="map-list-actions">
          ${showOnMapButton}
          <button type="button" class="details-button" data-id="${resource.id}">Details<span class="visually-hidden"> for ${resource.name}</span></button>
        </div>
      </li>`;
  });
  if (shownPlaces.length === 0) {
    listHTML = '<li class="empty-state"><p>No mapped places match.</p></li>';
  }
  mapList.innerHTML = listHTML;

  // Say "1 location" or "12 locations" so it sounds right
  if (shownPlaces.length === 1) {
    mapCount.textContent = "1 location";
  } else {
    mapCount.textContent = shownPlaces.length + " locations";
  }

  // Some places don't have a building (you just call them), so they can't go
  // on the map. We mention them under the list so people know they exist.
  const phoneOnly = resources.filter(function (resource) {
    const matchesCategory = mapCategory.value === "all" || resource.categories.includes(mapCategory.value);
    return resource.locations.length === 0 && matchesCategory;
  });
  if (phoneOnly.length > 0) {
    let serviceWord = " countywide services";
    if (phoneOnly.length === 1) {
      serviceWord = " countywide service";
    }
    mapExtra.innerHTML = "Plus " + phoneOnly.length + serviceWord + " by phone. " +
      '<a href="resources.html">See All Resources</a>';
  } else {
    mapExtra.innerHTML = "";
  }

  // Now the pins
  if (!mapLoaded) {
    return;
  }
  // Take off the old pins, then add a new one for each place
  pinLayer.clearLayers();
  pins = [];
  preview.hidden = true;

  shownPlaces.forEach(function (place, index) {
    const category = getCategory(place.resource.categories[0]);
    const pin = L.marker([place.location.lat, place.location.lng], {
      icon: pinIcon(category),
      title: place.resource.name,
      alt: place.resource.name
    });
    // Clicking a pin (or pressing Enter on it) opens its card
    pin.on("click", function () {
      showPreview(index);
    });
    pin.on("keypress", function (event) {
      if (event.originalEvent.key === "Enter") {
        showPreview(index);
      }
    });
    pin.addTo(pinLayer);
    pins.push(pin);
  });

  // Zoom the map so all the pins fit
  if (shownPlaces.length > 0) {
    fitPins();
  }
}


// Fits all the pins on the screen with a little space around the edges
function fitPins() {
  map.fitBounds(pinLayer.getBounds(), {
    padding: [40, 40],
    maxZoom: 14
  });
}


/* ---------- 4. If the map can't load, show the list ---------- */
// Shows a message saying the map didn't load, and switches to the list
function showListInstead() {
  document.getElementById("map-fallback").hidden = false;
  document.getElementById("map-offline").hidden = false;
  switchView("list");
}

// maptools.js runs this if the map pictures (tiles) don't load
function onTilesFailed() {
  showListInstead();
}


/* ---------- 5. Map / List switch (phones and tablets) ---------- */
// Shows the map or the list (view is either "map" or "list")
function switchView(view) {
  mapApp.dataset.view = view;
  document.querySelectorAll("[data-view-button]").forEach(function (button) {
    button.setAttribute("aria-pressed", button.dataset.viewButton === view);
  });
  // Leaflet has to measure the map again once it's showing, or it looks broken
  if (view === "map" && map) {
    setTimeout(function () {
      map.invalidateSize();
    }, 50);
  }
}

// The Map and List buttons switch between the two
document.querySelectorAll("[data-view-button]").forEach(function (button) {
  button.addEventListener("click", function () {
    switchView(button.dataset.viewButton);
  });
});


/* ---------- 6. Set up the map ---------- */
if (mapLoaded) {
  // If someone's device is set to reduce motion, turn off the zoom animations
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  map = L.map("map", {
    zoomAnimation: !reduceMotion,
    fadeAnimation: !reduceMotion,
    markerZoomAnimation: !reduceMotion
  });
  addBaseTiles(map);
  // Pins that are really close together turn into one circle with a number.
  // Clicking the circle zooms in so you can pick each pin.
  if (L.markerClusterGroup) {
    pinLayer = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 40 });
  } else {
    pinLayer = L.featureGroup();
  }
  pinLayer.addTo(map);
  map.setView([27.9, -82.73], 10); // start on Pinellas County
} else {
  showListInstead();
}


/* ---------- 7. Filters and buttons ---------- */
// Update the map as you type or change a dropdown
mapSearch.addEventListener("input", render);

mapCategory.addEventListener("change", function () {
  trackEvent("filtersUsed");
  render();
});

mapCity.addEventListener("change", function () {
  trackEvent("filtersUsed");
  render();
});

// Pressing Enter in the search box shouldn't reload the page
document.getElementById("map-form").addEventListener("submit", function (event) {
  event.preventDefault();
});

// The "Show on Map" buttons in the list
mapList.addEventListener("click", function (event) {
  const button = event.target.closest("[data-show]");
  if (!button || !map) {
    return;
  }
  const index = Number(button.dataset.show);
  const place = shownPlaces[index];

  switchView("map");
  // If the pin is hiding inside a numbered circle, zoom in until you can see it
  if (pinLayer.zoomToShowLayer) {
    pinLayer.zoomToShowLayer(pins[index], function () {
      showPreview(index);
    });
  } else {
    map.setView([place.location.lat, place.location.lng], 15);
    showPreview(index);
  }
});

// A link like map.html?city=Largo opens the map with that city already picked
const mapParams = new URLSearchParams(window.location.search);
if (getCategory(mapParams.get("category"))) {
  mapCategory.value = mapParams.get("category");
}
if (cities.includes(mapParams.get("city"))) {
  mapCity.value = mapParams.get("city");
}

// Show everything as soon as the page loads
render();
