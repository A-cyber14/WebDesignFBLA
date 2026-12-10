/* =========================================================
   saved.js
   The Saved page: shows the resources you saved.
   ========================================================= */

// The parts of the page this file changes
const savedList = document.getElementById("saved-list");
const emptyMessage = document.getElementById("empty-saved");
const savedTools = document.getElementById("saved-tools");

// Shows a card for each saved resource, or the "nothing saved" message
function showSaved() {
  const favorites = getFavorites();

  let html = "";
  favorites.forEach(function (id) {
    html += createResourceCard(getResource(id), "h2");
  });
  savedList.innerHTML = html;

  // The Print and Clear buttons only show when something is saved
  emptyMessage.hidden = favorites.length > 0;
  savedTools.hidden = favorites.length === 0;

  if (favorites.length === 1) {
    document.getElementById("saved-total").textContent = "1 saved sample resource";
  } else {
    document.getElementById("saved-total").textContent = favorites.length + " saved sample resources";
  }
}

// main.js calls this after a Save button is clicked
function onFavoritesChanged() {
  showSaved();
}

// Print the list (the print styles in styles.css hide everything else)
document.getElementById("print-button").addEventListener("click", function () {
  trackEvent("listsPrinted");
  window.print();
});

// Ask first, then remove everything from the list
document.getElementById("clear-button").addEventListener("click", function () {
  if (confirm("Remove all saved resources?")) {
    storageSet("favorites", []);
    updateSavedCount();
    showSaved();
  }
});

// Show the list when the page first loads
showSaved();
