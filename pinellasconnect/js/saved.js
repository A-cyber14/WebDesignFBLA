/* =========================================================
   saved.js
   The Saved page. It shows all the resources you saved.
   ========================================================= */

// The parts of the page that this file fills in
const savedList = document.getElementById("saved-list");
const emptyMessage = document.getElementById("empty-saved");
const savedTools = document.getElementById("saved-tools");

// Shows a card for each saved resource, or a "Nothing Saved Yet" message if there aren't any
function showSaved() {
  const favorites = getFavorites();

  let html = "";
  favorites.forEach(function (id) {
    html += createResourceCard(getResource(id), "h2");
  });
  savedList.innerHTML = html;

  // Only show the Print and Clear buttons if something is saved
  emptyMessage.hidden = favorites.length > 0;
  savedTools.hidden = favorites.length === 0;

  if (favorites.length === 1) {
    document.getElementById("saved-total").textContent = "1 saved sample resource";
  } else {
    document.getElementById("saved-total").textContent = favorites.length + " saved sample resources";
  }
}

// main.js runs this when someone clicks a Save button, so the list updates
function onFavoritesChanged() {
  showSaved();
}

// Print the list (the print styles in styles.css hide everything else on the page)
document.getElementById("print-button").addEventListener("click", function () {
  trackEvent("listsPrinted");
  window.print();
});

// Double-check with the person first, then clear the whole list
document.getElementById("clear-button").addEventListener("click", function () {
  if (confirm("Remove all saved resources?")) {
    storageSet("favorites", []);
    updateSavedCount();
    showSaved();
  }
});

// Show the list as soon as the page loads
showSaved();
