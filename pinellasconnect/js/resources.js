/* =========================================================
   resources.js
   The search and filters on the Resources page. The search box,
   the dropdowns, and the "Show Only" checkboxes all work together.
   Any filter that's on shows up as a small button you can click
   to turn it off.
   ========================================================= */

// The search box, the dropdowns, and the checkboxes
const form = document.getElementById("filter-form");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const citySelect = document.getElementById("city");
const freeCheckbox = document.getElementById("free-only");
const countywideCheckbox = document.getElementById("countywide-only");
const ageSelect = document.getElementById("age");
const weekendCheckbox = document.getElementById("weekend-only");
const inPersonCheckbox = document.getElementById("in-person-only");

// The names that show on the filter buttons for each age group
const ageNames = {
  children: "Children",
  teens: "Teens",
  adults: "Adults",
  seniors: "Seniors"
};

// We count a place as open on weekends if its hours say Sat, Sun, or "Daily"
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
let statusTimer = null;   // lets us wait until someone stops typing


/* ---------- 1. Does a resource match the filters? ---------- */
function matchesFilters(resource) {
  // Every word you type has to show up somewhere, so "pantry largo" works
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

  // Then check each filter. If even one doesn't match, we hide the resource.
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
  // Some places only help over the phone, so they don't have a location
  if (inPersonCheckbox.checked && resource.locations.length === 0) {
    return false;
  }
  return true;
}


/* ---------- 2. Show the results ---------- */
function showResults() {
  const matches = resources.filter(matchesFilters);

  // Sort them A to Z by name
  matches.sort(function (a, b) {
    return a.name.localeCompare(b.name);
  });

  // Make a card for each one that matches and put them on the page
  let html = "";
  matches.forEach(function (resource) {
    html += createResourceCard(resource, "h2");
  });
  resultsList.innerHTML = html;

  // Say "Showing all 19" or "Showing 4 of 19"
  if (matches.length === resources.length) {
    resultsCount.textContent = "Showing all " + resources.length + " sample resources";
  } else {
    resultsCount.textContent = "Showing " + matches.length + " of " + resources.length + " sample resources";
  }

  // Tell screen readers the new count, but wait until the person stops
  // typing so they don't hear a new number after every single letter.
  clearTimeout(statusTimer);
  statusTimer = setTimeout(function () {
    document.getElementById("results-status").textContent = resultsCount.textContent;
  }, 700);

  // If a city is picked, explain why countywide places still show up
  if (citySelect.value === "all") {
    resultsNote.textContent = "";
  } else {
    resultsNote.textContent = "Includes countywide services plus places in " + citySelect.value + ".";
  }

  // Only show the "No Matches" message if nothing matches
  noResults.hidden = matches.length > 0;
  showActiveFilters();
  updateAddressBar();

  return matches.length;
}


/* ---------- 3. Active filter buttons ---------- */
function showActiveFilters() {
  // Each item is [which filter it is, the words to show on the button]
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

  // Make a small button for each filter that's on
  let html = "";
  active.forEach(function (item) {
    html += `<li><button class="active-chip" type="button" data-clear="${item[0]}">${escapeHTML(item[1])} <span aria-hidden="true">×</span><span class="visually-hidden">, remove filter</span></button></li>`;
  });
  activeList.innerHTML = html;
  resetButton.hidden = active.length === 0;

  // Show how many checkboxes are checked, like "Show Only (1)"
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

// Clicking one of the filter buttons turns that filter off
activeList.addEventListener("click", function (event) {
  const chip = event.target.closest("[data-clear]");
  if (!chip) {
    return;
  }

  // Figure out which filter the button is for and turn it off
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

  // Move keyboard focus somewhere close by so you don't lose your place
  const nextChip = activeList.querySelector("button");
  if (nextChip) {
    nextChip.focus();
  } else {
    searchInput.focus();
  }
});


/* ---------- 4. Keep the web address up to date ---------- */
// That way you can bookmark or share a filtered list, like resources.html?category=food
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

  // If there aren't any filters, just use the plain address
  let newAddress = window.location.pathname;
  if (params.toString() !== "") {
    newAddress = "?" + params.toString();
  }

  try {
    history.replaceState(null, "", newAddress);
  } catch (error) {
    // Some browsers don't allow this when you open the file straight from your computer.
  }
}


/* ---------- 5. Buttons and inputs ---------- */
// Clears the search box and every filter
function resetFilters() {
  form.reset();
  showResults();
  searchInput.focus();
}

// Update the results every time a letter is typed
searchInput.addEventListener("input", showResults);

// When someone finishes typing a search, count it for the About page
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

// When the category, city, age, or a checkbox changes, update the results
form.addEventListener("change", function (event) {
  if (event.target === searchInput) {
    return;
  }
  trackEvent("filtersUsed");
  showResults();
});

// Both Reset buttons (the one above the results and the one in the "No Matches" box)
resetButton.addEventListener("click", resetFilters);
document.getElementById("reset-button-2").addEventListener("click", resetFilters);


/* ---------- 6. Start with any filters in the web address ---------- */
// Like resources.html?category=food&city=Largo or ?search=pantry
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

// Show the results as soon as the page loads
const startingCount = showResults();
if (startingCount === 0 && urlSettings.get("search")) {
  trackEvent("searchesWithNoResults");
}
