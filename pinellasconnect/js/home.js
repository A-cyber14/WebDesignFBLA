/* =========================================================
   home.js
   Fills in the Home page: the category links, the featured
   resources, and the small map.
   ========================================================= */

// 1. Category links (each one opens Resources filtered to that category)
let categoryHTML = "";
categories.forEach(function (category) {
  categoryHTML += `<li><a class="need-link" style="--cat: ${category.color}" href="resources.html?category=${category.id}">${icon(category.icon)}<span>${category.short}</span></a></li>`;
});
// Put all the links on the page at once
document.getElementById("category-grid").innerHTML = categoryHTML;


// 2. Featured Resources: three popular listings
const featuredIds = ["harbor-table-pantry", "bayview-housing-help", "coastline-community-clinic"];
let featuredHTML = "";
featuredIds.forEach(function (id) {
  featuredHTML += createResourceCard(getResource(id), "h3");
});
document.getElementById("featured-list").innerHTML = featuredHTML;


// 3. Small map preview. It can't be moved; clicking it opens the Map page.
const homeMapBox = document.getElementById("home-map");

// Only build the map if the map library loaded (it may not if you're offline)
if (homeMapBox && typeof L !== "undefined") {
  // Turn off zooming and dragging so it stays a still picture
  const homeMap = L.map(homeMapBox, {
    zoomControl: false,
    dragging: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    touchZoom: false,
    zoomAnimation: false,
    fadeAnimation: false
  });
  addBaseTiles(homeMap);

  // One pin for every place, in its category's color
  const pinGroup = L.featureGroup().addTo(homeMap);
  allLocations().forEach(function (place) {
    const category = getCategory(place.resource.categories[0]);
    L.marker([place.location.lat, place.location.lng], {
      icon: pinIcon(category),
      interactive: false,
      keyboard: false
    }).addTo(pinGroup);
  });

  // Zoom the map so every pin fits
  homeMap.fitBounds(pinGroup.getBounds(), { padding: [30, 30] });
}
