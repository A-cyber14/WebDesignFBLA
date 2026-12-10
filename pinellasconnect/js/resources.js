/* =========================================================
   resources.js
   Search and filters on the Resources page. The search box,
   the dropdowns, and the "Show Only" checkboxes all work together.
   Active filters show as small buttons you can click to remove.
   ========================================================= */

// The search box, dropdowns, and checkboxes
const form = document.getElementById("filter-form");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const citySelect = document.getElementById("city");
const freeCheckbox = document.getElementById("free-only");
const countywideCheckbox = document.getElementById("countywide-only");
const ageSelect = document.getElementById("age");
const weekendCheckbox = document.getElementById("weekend-only");
const inPersonCheckbox = document.getElementById("in-person-only");

// Names shown on the active filter buttons
const ageNames = {
  children: "Children",
  teens: "Teens",
  adults: "Adults",
  seniors: "Seniors"
};

// A place is open on weekends if its hours mention Saturday, Sunday, or "Daily"
function opensOnWeekends(resource) {
  const hours = resource.hours;
  return hours.includes("Sat") || hours.includes("Sun") || hours.includes("Daily");
}
// The parts of the page that show the results
const resultsList = document.getElementById("results");
const resultsCount = document.getElementById("results-count");
const resultsNote = document.getElementById("results-note");
const noResults = document.getElementById("no-results");
const activeList = document.getElementById("active-filters");
const resetButton = document.getElementById("reset-button");
let statusTimer = null;   // used to wait until typing pauses


/* ---------- 1. Does a resource match the filters? ---------- */
function matchesFilters(resource) {
  // Every word typed must appear somewhere, so "pantry largo" works
  const words = searchInput.value.trim().toLowerCase().split(" ");

  let text = resource.name + " " + resource.description + " " + (resource.areaNote || "");
  resource.categories.forEach(function (id) {
    text += " " + getCategory(id).name;
  });
  resource.locations.forEach(function (location) {
    text += " " + location.city;
  });
  text = text.toLowerCase();

  for (const word of words) {
    if (!text.includes(word)) {
      return false;
    }
  }

  // Then each filter. If any one doesn't match, the resource is hidden.
  if (categorySelect.value !== "all" && !resource.categories.includes(categorySelect.value)) {
    return false;
  }
  if (!servesCity(resource, citySelect.value)) {
    return false;
  }
  if (freeCheckbox.checked && !resource.free) {
    return false;
  }
  if (countywideCheckbox.checked && resource.area !== "countywide") {
    return false;
  }
  if (ageSelect.value !== "all" && !resource.ages.includes(ageSelect.value)) {
    return false;
  }
  if (weekendCheckbox.checked && !opensOnWeekends(resource)) {
    return false;
  }
  // Some services only help by phone, so they have no locations
  if (inPersonCheckbox.checked && resource.locations.length === 0) {
    return false;
  }
  return true;
}


/* ---------- 2. Show the results ---------- */
function showResults() {
  const matches = resources.filter(matchesFilters);

  // A to Z by name
  matches.sort(function (a, b) {
    return a.name.localeCompare(b.name);
  });

  // Build a card for each match and put them on the page
  let html = "";
  matches.forEach(function (resource) {
    html += createResourceCard(resource, "h2");
  });
  resultsList.innerHTML = html;

  // "Showing all 19" or "Showing 4 of 19"
  if (matches.length === resources.length) {
    resultsCount.textContent = "Showing all " + resources.length + " sample resources";
  } else {
    resultsCount.textContent = "Showing " + matches.length + " of " + resources.length + " sample resources";
  }

  // Tell screen readers the new count, but wait until typing pauses
  // so they don't hear a new number after every letter.
  clearTimeout(statusTimer);
  statusTimer = setTimeout(function () {
    document.getElementById("results-status").textContent = resultsCount.textContent;
  }, 700);

  // When a city is picked, explain why countywide services show up too
  if (citySelect.value === "all") {
    resultsNote.textContent = "";
  } else {
    resultsNote.textContent = "Includes countywide services plus places in " + citySelect.value + ".";
  }

  // Show the "No Matches" message only when nothing matches
  noResults.hidden = matches.length > 0;
  showActiveFilters();
  updateAddressBar();

  return matches.length;
}


/* ---------- 3. Active filter buttons ---------- */
function showActiveFilters() {
  // Each item is [which filter, the label to show]
  const active = [];
  if (searchInput.value.trim() !== "") {
    active.push(["search", "“" + searchInput.value.trim() + "”"]);
  }
  if (categorySelect.value !== "all") {
    active.push(["category", getCategory(categorySelect.value).short]);
  }
  if (citySelect.value !== "all") {
    active.push(["city", citySelect.value]);
  }
  if (ageSelect.value !== "all") {
    active.push(["age", ageNames[ageSelect.value]]);
  }
  if (freeCheckbox.checked) {
    active.push(["free", "Free"]);
  }
  if (countywideCheckbox.checked) {
    active.push(["countywide", "Countywide"]);
  }
  if (weekendCheckbox.checked) {
    active.push(["weekend", "Open Weekends"]);
  }
  if (inPersonCheckbox.checked) {
    active.push(["inperson", "Walk-In Location"]);
  }

  // One small button per filter that's on
  let html = "";
  active.forEach(function (item) {
    html += `<li><button class="active-chip" type="button" data-clear="${item[0]}">${escapeHTML(item[1])} <span aria-hidden="true">×</span><span class="visually-hidden">, remove filter</span></button></li>`;
  });
  activeList.innerHTML = html;
  resetButton.hidden = active.length === 0;

  // Show how many checkboxes are on, like "Show Only (1)"
  let moreCount = 0;
  if (freeCheckbox.checked) {
    moreCount++;
  }
  if (countywideCheckbox.checked) {
    moreCount++;
  }
  if (weekendCheckbox.checked) {
    moreCount++;
  }
  if (inPersonCheckbox.checked) {
    moreCount++;
  }
  if (moreCount > 0) {
    document.getElementById("more-count").textContent = " (" + moreCount + ")";
  } else {
    document.getElementById("more-count").textContent = "";
  }
}

// Clicking an active filter button removes that filter
activeList.addEventListener("click", function (event) {
  const chip = event.target.closest("[data-clear]");
  if (!chip) {
    return;
  }

  // Turn off the filter that button stands for
  const which = chip.dataset.clear;
  if (which === "search") {
    searchInput.value = "";
  } else if (which === "category") {
    categorySelect.value = "all";
  } else if (which === "city") {
    citySelect.value = "all";
  } else if (which === "free") {
    freeCheckbox.checked = false;
  } else if (which === "countywide") {
    countywideCheckbox.checked = false;
  } else if (which === "age") {
    ageSelect.value = "all";
  } else if (which === "weekend") {
    weekendCheckbox.checked = false;
  } else if (which === "inperson") {
    inPersonCheckbox.checked = false;
  }
  showResults();

  // Keep keyboard focus nearby
  const nextChip = activeList.querySelector("button");
  if (nextChip) {
    nextChip.focus();
  } else {
    searchInput.focus();
  }
});


/* ---------- 4. Keep the web address up to date ---------- */
// So a filtered list can be bookmarked or shared, like resources.html?category=food
function updateAddressBar() {
  const params = new URLSearchParams();
  if (searchInput.value.trim() !== "") {
    params.set("search", searchInput.value.trim());
  }
  if (categorySelect.value !== "all") {
    params.set("category", categorySelect.value);
  }
  if (citySelect.value !== "all") {
    params.set("city", citySelect.value);
  }

  // No filters means a plain address with nothing after it
  let newAddress = window.location.pathname;
  if (params.toString() !== "") {
    newAddress = "?" + params.toString();
  }

  try {
    history.replaceState(null, "", newAddress);
  } catch (error) {
    // Some browsers block this when opening the file directly.
  }
}


/* ---------- 5. Buttons and inputs ---------- */
// Clears the search and every filter
function resetFilters() {
  form.reset();
  showResults();
  searchInput.focus();
}

// Update the results with every letter typed
searchInput.addEventListener("input", showResults);

// When someone finishes typing a search, count it for the About page metrics
searchInput.addEventListener("change", function () {
  if (searchInput.value.trim() === "") {
    return;
  }
  trackEvent("searches");
  if (showResults() === 0) {
    trackEvent("searchesWithNoResults");
  }
});

// Pressing Enter shouldn't reload the page
form.addEventListener("submit", function (event) {
  event.preventDefault();
});

// Category, city, age, and the checkboxes
form.addEventListener("change", function (event) {
  if (event.target === searchInput) {
    return;
  }
  trackEvent("filtersUsed");
  showResults();
});

// Both Reset buttons (the one above the results and the one in "No Matches")
resetButton.addEventListener("click", resetFilters);
document.getElementById("reset-button-2").addEventListener("click", resetFilters);


/* ---------- 6. Start with any filters in the web address ---------- */
// For example resources.html?category=food&city=Largo or ?search=pantry
const urlSettings = new URLSearchParams(window.location.search);

if (urlSettings.get("search")) {
  searchInput.value = urlSettings.get("search");
  trackEvent("searches");
}
if (getCategory(urlSettings.get("category"))) {
  categorySelect.value = urlSettings.get("category");
}
if (cities.includes(urlSettings.get("city"))) {
  citySelect.value = urlSettings.get("city");
}

// Show the results when the page first loads
const startingCount = showResults();
if (startingCount === 0 && urlSettings.get("search")) {
  trackEvent("searchesWithNoResults");
}
