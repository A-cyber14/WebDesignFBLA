/* =========================================================
   maptools.js
   Map code that the Home page and the Map page both use.
   The maps use Leaflet with free OpenStreetMap pictures, so we
   don't need an API key or an account.
   ========================================================= */

// Adds the actual map pictures (called tiles) to a map
function addBaseTiles(map) {
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  });
  tiles.addTo(map);

  // If the tiles can't load (like with no internet), let the Map page know
  tiles.once("tileerror", function () {
    if (typeof onTilesFailed === "function") {
      onTilesFailed();
    }
  });
}

// Makes a round pin in the category's color with its icon inside.
// iconAnchor makes the bottom tip of the pin land on the right spot.
function pinIcon(category) {
  return L.divIcon({
    className: "",
    html: '<div class="pin" style="--cat: ' + category.color + '">' + icon(category.icon) + "</div>",
    iconSize: [34, 34],
    iconAnchor: [17, 34]
  });
}
