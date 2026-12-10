/* =========================================================
   main.js
   Code that every page uses. It loads after data.js and
   before each page's own file.
   ========================================================= */

// Tells the CSS that JavaScript is working
document.documentElement.classList.add("js");


/* ---------- 1. Saving to the browser ---------- */
// Some browsers turn off localStorage, so we wrap it in try/catch.
// If it doesn't work, the site still runs, it just won't remember anything.
function storageGet(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    if (value === null) {
      return fallback;
    }
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

// Saves something under a name, like "favorites" (it gets turned into text first)
function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage is off, so we just don't save.
  }
}


/* ---------- 2. Icons ---------- */
// Simple line icons we drew for this site
const ICONS = {
  food: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M9 7c0-1.5 1.5-1.5 1.5-3M13.5 7c0-1.5 1.5-1.5 1.5-3"/>',
  housing: '<path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
  health: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 8v8M8 12h8"/>',
  jobs: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
  education: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5Z"/><path d="M6.5 11v4.5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3V11M21.5 9v5"/>',
  seniors: '<circle cx="11" cy="5" r="2.2"/><path d="M11 8v6l-2.5 6.5M11 14l3 6.5M8 10.5l3-2 3 2.5 2 0"/><path d="M17.5 12v8.5"/>',
  transportation: '<rect x="4.5" y="3" width="15" height="14" rx="3"/><path d="M4.5 10.5h15M8 20.5V17M16 20.5V17"/>',
  disability: '<circle cx="12" cy="4.5" r="2"/><path d="M5 8.5l7 1.2 7-1.2M12 9.7v4.8M8.8 21l3.2-6.5 3.2 6.5"/>',
  family: '<circle cx="8" cy="6" r="2.4"/><circle cx="16.5" cy="8" r="1.9"/><path d="M3.5 20v-3.5A4.5 4.5 0 0 1 12.5 16.5V20M13 20v-3a3.5 3.5 0 0 1 7 0v3"/>',
  emergency: '<path d="M12 3.5 21.5 20h-19Z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  financial: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.4c0-1.3-1.2-2.2-2.8-2.2s-2.8.9-2.8 2.1c0 2.9 5.6 1.6 5.6 4.6 0 1.3-1.2 2.4-2.8 2.4s-2.8-1-2.8-2.3M12 5.8v1.4M12 16.3v1.6"/>',
  veterans: '<path d="m12 3.5 2.5 5.3 5.8.6-4.3 4 1.2 5.7L12 16.2l-5.2 2.9L8 13.4l-4.3-4 5.8-.6Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  bookmark: '<path d="M6.5 3.5h11v17l-5.5-4.2-5.5 4.2Z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>'
};

// Gives back the HTML for one icon
function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
}

// Finds every <span data-icon="name"></span> in the HTML and puts the icon in it
function fillStaticIcons() {
  document.querySelectorAll("[data-icon]").forEach(function (element) {
    element.innerHTML = icon(element.dataset.icon);
  });
}


/* ---------- 3. Small helpers ---------- */
// Makes text safe to put in the HTML. We use this on anything a user types
// so it can't mess up the page.
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Turns "(727) 555-0101" into "tel:7275550101" so tapping it calls the number
function telHref(number) {
  return "tel:" + number.replace(/[^0-9]/g, "");
}


// Pops up a short message at the bottom of the screen, like "Saved ...".
// It has role="status", so screen readers read it out loud too.
let toastTimer = null;

function announce(message, linkHTML) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.innerHTML = escapeHTML(message) + (linkHTML || "");
  toast.classList.add("is-visible");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 4000);
}


/* ---------- 4. Menu, accessibility panel, current page ---------- */
// The menu and the accessibility panel are both <dialog> elements.
// The browser keeps keyboard focus inside them, and Escape closes them.
// When one closes, we put focus back on the button that opened it.
function setupPanel(buttonId, dialogId) {
  const button = document.getElementById(buttonId);
  const dialog = document.getElementById(dialogId);
  if (!button || !dialog) {
    return;
  }

  button.addEventListener("click", function () {
    dialog.showModal();
    button.setAttribute("aria-expanded", "true");
  });

  dialog.addEventListener("close", function () {
    button.setAttribute("aria-expanded", "false");
    button.focus();
  });

  // Close it if you click the dark area outside it, or any "close" button inside
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog || event.target.closest("[data-close-dialog]")) {
      dialog.close();
    }
  });
}

// Each accessibility setting is just a class we add to the <html> tag
const A11Y_SETTINGS = ["large-text", "high-contrast", "reading-highlight", "reading-spacing"];

// Turns each setting on or off, and makes its checkbox match
function applyA11ySettings(settings) {
  A11Y_SETTINGS.forEach(function (name) {
    const isOn = settings[name] === true;
    document.documentElement.classList.toggle(name, isOn);

    const checkbox = document.querySelector('[data-pref="' + name + '"]');
    if (checkbox) {
      checkbox.checked = isOn;
    }
  });
}

// Load the settings someone saved before, and save them again whenever a box changes
function setupA11yPanel() {
  applyA11ySettings(storageGet("a11yPrefs", {}));

  document.querySelectorAll("[data-pref]").forEach(function (checkbox) {
    checkbox.addEventListener("change", function () {
      const settings = storageGet("a11yPrefs", {});
      settings[checkbox.dataset.pref] = checkbox.checked;
      storageSet("a11yPrefs", settings);
      applyA11ySettings(settings);
    });
  });

  // The Reset button turns all the settings back off
  const resetButton = document.getElementById("a11y-reset");
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      storageSet("a11yPrefs", {});
      applyA11ySettings({});
      announce("Accessibility settings reset.");
    });
  }
}

// Marks the link for the page you're on, so the CSS can highlight it
function markCurrentPage() {
  const page = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a, .saved-link, #menu-drawer a").forEach(function (link) {
    if (link.getAttribute("href") === page) {
      link.setAttribute("aria-current", "page");
    }
  });
}


/* ---------- 5. Saved resources ---------- */
// Saved resources are kept as a list of ids, like ["harbor-table-pantry"]
function getFavorites() {
  const saved = storageGet("favorites", []);
  if (!Array.isArray(saved)) {
    return [];
  }
  // Skip any ids that aren't in data.js anymore
  return saved.filter(function (id) {
    return getResource(id) !== undefined;
  });
}

// Checks if a resource is already saved
function isFavorite(id) {
  return getFavorites().includes(id);
}

// Saves the resource, or unsaves it if it was already saved
function toggleFavorite(id) {
  let favorites = getFavorites();
  if (favorites.includes(id)) {
    favorites = favorites.filter(function (savedId) {
      return savedId !== id;
    });
  } else {
    favorites.push(id);
    trackEvent("favoritesAdded");
  }
  storageSet("favorites", favorites);
  updateSavedCount();
}

// Updates the little number next to "Saved" in the header
function updateSavedCount() {
  const badge = document.getElementById("saved-count");
  if (!badge) {
    return;
  }
  const count = getFavorites().length;
  badge.textContent = count;
  badge.hidden = count === 0;
}


/* ---------- 6. Success metrics ---------- */
// Counts things people do, like searches (the About page shows these).
// It only counts in this browser. A real site would use an analytics tool.
function trackEvent(name) {
  const metrics = storageGet("metrics", {});
  metrics[name] = (metrics[name] || 0) + 1;
  storageSet("metrics", metrics);
}

// "Time to resource": how many seconds it takes from opening the site
// to opening a resource's details for the first time.
function recordTimeToResource() {
  try {
    if (sessionStorage.getItem("resourceFound")) {
      return;
    }
    sessionStorage.setItem("resourceFound", "yes");

    const start = Number(sessionStorage.getItem("sessionStart"));
    const seconds = Math.round((Date.now() - start) / 1000);

    const metrics = storageGet("metrics", {});
    metrics.timeToResource = (metrics.timeToResource || []).concat(seconds);
    storageSet("metrics", metrics);
  } catch (error) {
    // Storage is off, so we just skip this.
  }
}

// Remember when this visit started (sessionStorage gets cleared when you close the tab)
try {
  if (!sessionStorage.getItem("sessionStart")) {
    sessionStorage.setItem("sessionStart", String(Date.now()));
  }
} catch (error) {
  // Storage is off, so there's nothing to do.
}


/* ---------- 7. Looking things up in data.js ---------- */
// These find a category or a resource using its id
function getCategory(categoryId) {
  return categories.find(function (category) {
    return category.id === categoryId;
  });
}

function getResource(id) {
  return resources.find(function (resource) {
    return resource.id === id;
  });
}

// A resource counts for a city if it helps the whole county
// or has a location in that city.
function servesCity(resource, city) {
  if (city === "all" || resource.area === "countywide") {
    return true;
  }
  return resource.locations.some(function (location) {
    return location.city === city;
  });
}

// Makes one list of every location, so we can put them on a map
function allLocations() {
  const list = [];
  resources.forEach(function (resource) {
    resource.locations.forEach(function (location) {
      list.push({ resource: resource, location: location });
    });
  });
  return list;
}

// An event is in the past once its end time has passed
function isPastEvent(event) {
  return new Date(event.end) <= new Date();
}

// Events that aren't over yet, with the soonest first
function upcomingEvents() {
  return events
    .filter(function (event) {
      return !isPastEvent(event);
    })
    .sort(function (a, b) {
      return new Date(a.start) - new Date(b.start);
    });
}


/* ---------- 8. Building the HTML for resources and events ---------- */
// Says "All of Pinellas", or lists the cities where it has locations
function areaText(resource) {
  if (resource.area === "countywide") {
    return "All of Pinellas";
  }
  const cityNames = [];
  resource.locations.forEach(function (location) {
    if (!cityNames.includes(location.city)) {
      cityNames.push(location.city);
    }
  });
  return cityNames.join(", ");
}

// What a screen reader says for the button changes depending on if it's saved
function saveLabel(resource, saved) {
  if (saved) {
    return "Remove " + resource.name + " from saved resources";
  }
  return "Save " + resource.name;
}

// Makes the bookmark button that saves a resource
function saveButton(resource) {
  const saved = isFavorite(resource.id);
  return `<button class="save-button" type="button" data-id="${resource.id}" aria-pressed="${saved}" aria-label="${saveLabel(resource, saved)}">${icon("bookmark")}</button>`;
}

// Makes one resource card. Clicking the name opens the details.
// headingTag is "h2" or "h3" so the headings on the page stay in order.
function createResourceCard(resource, headingTag) {
  const category = getCategory(resource.categories[0]);
  const phoneNumbers = resource.phones.map(function (phone) {
    return phone.number;
  });

  return `
    <article class="resource" style="--cat: ${category.color}">
      <div class="resource-info">
        <p class="resource-meta">${icon(category.icon)}${category.short} · ${areaText(resource)}</p>
        <${headingTag} class="resource-title"><button class="details-button" type="button" data-id="${resource.id}">${resource.name}</button></${headingTag}>
        <p class="resource-text">${resource.description}</p>
        <div class="resource-side">
          <p class="cost-tag">${resource.cost}</p>
          <p class="resource-for">For: ${resource.eligibility}</p>
          <button class="details-button details-link" type="button" data-id="${resource.id}">View Details<span class="visually-hidden"> for ${resource.name}</span></button>
        </div>
        <p class="print-only">${phoneNumbers.join(" · ")}</p>
      </div>
      <div class="resource-actions">
        ${saveButton(resource)}
      </div>
    </article>`;
}

// Changes "9:00 AM" into "9 a.m." so event times look the same as the listing hours
function shortTime(date) {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" })
    .replace(":00", "")
    .replace("AM", "a.m.")
    .replace("PM", "p.m.");
}

// Splits an event's date into the parts we show (month, day, full date, and time)
function eventDateParts(event) {
  const start = new Date(event.start);
  const end = new Date(event.end);
  return {
    month: start.toLocaleDateString("en-US", { month: "short", timeZone: "America/New_York" }),
    day: start.toLocaleDateString("en-US", { day: "numeric", timeZone: "America/New_York" }),
    full: start.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/New_York" }),
    time: shortTime(start) + "–" + shortTime(end)
  };
}

// Makes one row on the Events page. The title is a button that covers
// the whole row, so you can click anywhere on it to open the details.
function createEventCard(event) {
  const date = eventDateParts(event);
  const past = isPastEvent(event);

  let rowClass = "event-card";
  let endedBadge = "";
  let hiddenText = ", view details";
  if (past) {
    rowClass = "event-card is-past";
    endedBadge = ' <span class="badge badge-demo">Ended</span>';
    hiddenText = ", past event, view details";
  }

  return `
    <article class="${rowClass}">
      <div class="event-date" aria-hidden="true">
        <span class="event-day">${date.day}</span>
        <span class="event-month">${date.month}</span>
      </div>
      <div>
        <span class="badge">${event.type}</span>${endedBadge}
        <h3><button class="event-open" type="button" data-event="${event.id}">${event.title}<span class="visually-hidden">${hiddenText}</span></button></h3>
        <p class="event-meta">${icon("calendar")} <span>${date.full} · ${date.time}</span></p>
        <p class="event-meta">${icon("pin")} <span>${event.location}, ${event.city}</span></p>
      </div>
    </article>`;
}

// The message we show when there aren't any upcoming events
function eventsEmptyState() {
  return `
    <div class="empty-state">
      ${icon("calendar")}
      <h3>No Upcoming Events Listed</h3>
      <p>Events are removed once they end. Check back soon.</p>
    </div>`;
}


/* ---------- 9. The details pop-up ---------- */
// We remember which button opened the pop-up so that when it closes,
// keyboard focus goes right back to that button.
let detailsOpener = null;

function showDetailsDialog(opener) {
  detailsOpener = opener;
  document.getElementById("details-dialog").showModal();
}

// Shows the details pop-up for a resource
function openDetails(id, opener) {
  const resource = getResource(id);

  // Make each part of the pop-up first, then put it all together at the end
  const categoryBadges = resource.categories.map(function (categoryId) {
    return `<span class="badge">${getCategory(categoryId).short}</span>`;
  }).join("");

  const phones = resource.phones.map(function (phone) {
    return `<li><a href="${telHref(phone.number)}">${phone.number}</a> <span class="muted">· ${phone.label}</span></li>`;
  }).join("");

  // Some places only help over the phone, so they don't have a location
  let locations = "<li>No walk-in location. Contact them by phone.</li>";
  if (resource.locations.length > 0) {
    locations = resource.locations.map(function (location) {
      return `<li><strong>${location.label}</strong><br>${location.address}</li>`;
    }).join("");
  }

  // Says if it's countywide or local, plus any extra note about who it helps
  let serviceArea = "Local area";
  if (resource.area === "countywide") {
    serviceArea = "All of Pinellas County";
  }
  if (resource.areaNote) {
    serviceArea += `<br><span class="muted">${resource.areaNote}</span>`;
  }

  document.getElementById("dialog-content").innerHTML = `
    <div class="dialog-tags">${categoryBadges}</div>
    <h2 id="dialog-title">${resource.name}</h2>
    <p class="dialog-lead">${resource.description}</p>
    <dl class="details-list">
      <div class="fact"><dt>Phone</dt><dd><ul>${phones}</ul></dd></div>
      <div class="fact"><dt>Hours</dt><dd>${resource.hours}</dd></div>
      <div class="fact"><dt>Cost</dt><dd>${resource.cost}</dd></div>
      <div class="fact"><dt>Service Area</dt><dd>${serviceArea}</dd></div>
      <div class="fact fact-wide"><dt>Eligibility</dt><dd>${resource.eligibility}</dd></div>
      <div class="fact fact-wide"><dt>Locations</dt><dd><ul>${locations}</ul></dd></div>
    </dl>
    <div class="dialog-actions">${saveButton(resource)} <span class="muted">Save to Your List</span></div>
    <p class="dialog-verified">${icon("info")} <span>Hours can change, so call ahead before you go.</span></p>
    <div class="helpful">
      <span>Was this helpful?</span>
      <button class="button button-small button-secondary" type="button" data-helpful="yes">Yes</button>
      <button class="button button-small button-secondary" type="button" data-helpful="no">No</button>
    </div>`;

  showDetailsDialog(opener);
  trackEvent("detailViews");
  recordTimeToResource();
}

// Shows the details pop-up for an event
function openEvent(id, opener) {
  const event = events.find(function (e) {
    return e.id === id;
  });
  const date = eventDateParts(event);

  // If the event is over, add a note at the top saying so
  let endedBadge = "";
  if (isPastEvent(event)) {
    endedBadge = '<span class="badge">This Event Has Ended</span>';
  }

  document.getElementById("dialog-content").innerHTML = `
    <div class="dialog-tags"><span class="badge">${event.type}</span><span class="badge badge-demo">Sample event</span>${endedBadge}</div>
    <h2 id="dialog-title">${event.title}</h2>
    <p class="dialog-lead">${event.description}</p>
    <dl class="details-list">
      <div class="fact"><dt>Date</dt><dd>${date.full}</dd></div>
      <div class="fact"><dt>Time</dt><dd>${date.time} (Eastern Time)</dd></div>
      <div class="fact"><dt>Hosted By</dt><dd>${event.organizer}</dd></div>
      <div class="fact"><dt>Cost</dt><dd>${event.cost}</dd></div>
      <div class="fact fact-wide"><dt>Location</dt><dd>${event.location}<br><span class="muted">${event.city}, FL</span></dd></div>
    </dl>
    <div class="dialog-actions">
      <a class="button button-small" href="map.html?city=${encodeURIComponent(event.city)}">See ${event.city} on the Map</a>
    </div>`;

  showDetailsDialog(opener);
}

// Gets the pop-up ready: the close button, keyboard focus, and the "Was this helpful?" buttons
function setupDialog() {
  const dialog = document.getElementById("details-dialog");
  if (!dialog) {
    return;
  }

  document.getElementById("close-dialog").addEventListener("click", function () {
    dialog.close();
  });

  // Put keyboard focus back where it was before
  dialog.addEventListener("close", function () {
    if (detailsOpener && document.contains(detailsOpener)) {
      detailsOpener.focus();
    }
  });

  dialog.addEventListener("click", function (event) {
    // Clicking the dark area around the pop-up closes it
    if (event.target === dialog) {
      dialog.close();
    }

    // The "Was this helpful?" buttons
    const answer = event.target.closest("[data-helpful]");
    if (answer) {
      if (answer.dataset.helpful === "yes") {
        trackEvent("helpfulYes");
      } else {
        trackEvent("helpfulNo");
      }
      answer.parentElement.innerHTML = "<span role='status'>Thanks for the feedback.</span>";
    }
  });
}


/* ---------- 10. Buttons inside lists ---------- */
// The resource and event rows get added by JavaScript after the page
// loads, so we listen for clicks on the whole page and check what got clicked.
document.addEventListener("click", function (event) {
  // Count every time someone taps a phone number (for the About page)
  if (event.target.closest("a[href^='tel:']")) {
    trackEvent("phoneTaps");
  }

  // Clicking "View Details" or a resource's name opens its pop-up
  const detailsButton = event.target.closest(".details-button");
  if (detailsButton) {
    openDetails(detailsButton.dataset.id, detailsButton);
  }

  // Clicking an event opens its pop-up
  const eventButton = event.target.closest(".event-open");
  if (eventButton) {
    openEvent(eventButton.dataset.event, eventButton);
  }

  // Clicking a bookmark button saves or unsaves the resource
  const clickedSave = event.target.closest(".save-button");
  if (clickedSave) {
    const id = clickedSave.dataset.id;
    toggleFavorite(id);
    const saved = isFavorite(id);

    // Update every save button for this resource (on the card and in the pop-up)
    const resource = getResource(id);
    document.querySelectorAll('.save-button[data-id="' + id + '"]').forEach(function (button) {
      button.setAttribute("aria-pressed", saved);
      button.setAttribute("aria-label", saveLabel(resource, saved));
    });

    // Pop up a short message at the bottom of the screen
    const name = resource.name;
    if (saved) {
      announce("Saved " + name + ". ", '<a href="saved.html">View Saved</a>');
    } else {
      announce("Removed " + name + ".");
    }

    // The Saved page has this function so it can update its list
    if (typeof onFavoritesChanged === "function") {
      onFavoritesChanged();
    }
  }
});


/* ---------- 11. Filling in dropdown menus ---------- */
// Adds the options to any <select data-fill="cities"> or <select data-fill="categories">
function fillSelects() {
  document.querySelectorAll("select[data-fill='cities']").forEach(function (select) {
    cities.forEach(function (city) {
      select.add(new Option(city, city));
    });
  });

  document.querySelectorAll("select[data-fill='categories']").forEach(function (select) {
    categories.forEach(function (category) {
      select.add(new Option(category.short, category.id));
    });
  });
}


/* ---------- 12. Run everything ---------- */
// Get everything ready that every page uses
fillStaticIcons();
fillSelects();
setupPanel("menu-button", "menu-drawer");
setupPanel("a11y-button", "a11y-panel");
setupA11yPanel();
markCurrentPage();
setupDialog();
updateSavedCount();

// Put the current year in the copyright line in the footer
document.querySelectorAll(".js-year").forEach(function (element) {
  element.textContent = new Date().getFullYear();
});
