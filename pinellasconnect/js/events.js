/* =========================================================
   events.js
   The Events page. Upcoming events are grouped by month, and
   events that are already over move to "Past Events."
   ========================================================= */

// The parts of the page that this file fills in
const typeSelect = document.getElementById("event-type");
const eventCitySelect = document.getElementById("event-city");
const eventList = document.getElementById("event-list");
const eventCount = document.getElementById("event-count");
const noEvents = document.getElementById("no-events");
const pastBox = document.getElementById("past-events");
const pastList = document.getElementById("past-list");

// Events that aren't over yet, with the soonest first (this comes from main.js)
const upcoming = upcomingEvents();

// Events that are over, with the most recent first
const past = events.filter(isPastEvent);
past.sort(function (a, b) {
  return new Date(b.start) - new Date(a.start);
});

// Fill the Type dropdown with every kind of event (each one only once), A to Z
const types = [];
events.forEach(function (event) {
  if (!types.includes(event.type)) {
    types.push(event.type);
  }
});
types.sort();
types.forEach(function (type) {
  typeSelect.add(new Option(type, type));
});


// Checks if an event matches what's picked in the Type and City dropdowns
function matchesFilters(event) {
  const typeOK = typeSelect.value === "all" || event.type === typeSelect.value;
  const cityOK = eventCitySelect.value === "all" || event.city === eventCitySelect.value;
  return typeOK && cityOK;
}

// Gets the month and year for an event, like "November 2026"
function monthName(event) {
  return new Date(event.start).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/New_York" });
}

// Shows the list of events, how many there are, and the past events
function showEvents() {
  const matches = upcoming.filter(matchesFilters);
  const pastMatches = past.filter(matchesFilters);

  // Upcoming events. Every time we hit a new month, we add a month heading.
  let html = "";
  let currentMonth = "";
  matches.forEach(function (event) {
    const month = monthName(event);
    if (month !== currentMonth) {
      if (currentMonth !== "") {
        html += "</div></section>";
      }
      html += `<section class="month-group" aria-label="${month}"><h2>${month}</h2><div class="event-list">`;
      currentMonth = month;
    }
    html += createEventCard(event);
  });
  if (currentMonth !== "") {
    html += "</div></section>";
  }
  eventList.innerHTML = html;

  // Say "1 event" or "21 events" so it sounds right
  if (matches.length === 1) {
    eventCount.textContent = "1 upcoming sample event";
  } else {
    eventCount.textContent = matches.length + " upcoming sample events";
  }

  // What to show when there aren't any events to list
  if (upcoming.length === 0) {
    noEvents.innerHTML = eventsEmptyState();
    noEvents.hidden = false;
  } else if (matches.length === 0) {
    noEvents.innerHTML = `<div class="empty-state">${icon("calendar")}<h3>No Upcoming Events Match</h3><p>Try another type or city, or check past events.</p></div>`;
    noEvents.hidden = false;
  } else {
    noEvents.hidden = true;
  }

  // The past events
  if (pastMatches.length > 0) {
    let pastHTML = "";
    pastMatches.forEach(function (event) {
      pastHTML += createEventCard(event);
    });
    pastList.innerHTML = '<div class="event-list">' + pastHTML + "</div>";
  } else {
    pastList.innerHTML = '<p class="muted">No past events match these filters.</p>';
  }
  // If nothing is over yet, hide the Past Events part completely
  document.getElementById("past-count").textContent = pastMatches.length;
  pastBox.hidden = past.length === 0;
}

// Every time a dropdown changes, show the list again
typeSelect.addEventListener("change", function () {
  trackEvent("filtersUsed");
  showEvents();
});

eventCitySelect.addEventListener("change", function () {
  trackEvent("filtersUsed");
  showEvents();
});

// Show the list as soon as the page loads
showEvents();
