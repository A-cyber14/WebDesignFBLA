/* =========================================================
   about.js
   This shows the numbers we count in your browser, in the
   "Live counts from this browser" part of the About page.
   ========================================================= */

// What each count is called in the table
const metricLabels = {
  searches: "Searches made",
  searchesWithNoResults: "Searches with no results",
  filtersUsed: "Filters used",
  detailViews: "Resource details opened",
  favoritesAdded: "Resources saved",
  phoneTaps: "Phone numbers tapped",
  helpfulYes: "“Helpful” votes",
  helpfulNo: "“Not helpful” votes",
  listsPrinted: "Saved lists printed",
  feedbackSent: "Contact forms sent"
};

// Changes 3 out of 10 into "30%". If there's nothing to count yet, it shows a dash.
function percent(part, total) {
  if (total === 0) {
    return "—";
  }
  return Math.round(part / total * 100) + "%";
}

// Puts the counts in the table and fills in the three numbers above it
function showMetrics() {
  const metrics = storageGet("metrics", {});

  // Make one table row for each count
  let rows = "";
  for (const key in metricLabels) {
    rows += `<tr><th scope="row">${metricLabels[key]}</th><td>${metrics[key] || 0}</td></tr>`;
  }
  document.getElementById("metrics-body").innerHTML = rows;

  // How often searches found nothing, and how many people said "helpful"
  const searches = metrics.searches || 0;
  const noResults = metrics.searchesWithNoResults || 0;
  const yesVotes = metrics.helpfulYes || 0;
  const allVotes = yesVotes + (metrics.helpfulNo || 0);
  document.getElementById("zero-rate").textContent = percent(noResults, searches);
  document.getElementById("helpful-rate").textContent = percent(yesVotes, allVotes);

  // The median (middle) time it took someone to find a resource
  const times = (metrics.timeToResource || []).slice();
  times.sort(function (a, b) {
    return a - b;
  });
  if (times.length === 0) {
    document.getElementById("time-to-resource").textContent = "—";
  } else {
    const middle = times[Math.floor(times.length / 2)];
    document.getElementById("time-to-resource").textContent = middle + " s (" + times.length + " sessions)";
  }
}

// The Reset button sets every count back to zero
document.getElementById("reset-metrics").addEventListener("click", function () {
  storageSet("metrics", {});
  showMetrics();
});

showMetrics();
