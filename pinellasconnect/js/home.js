/* =========================================================
   home.js
   This fills in the Home page: the category links, the
   featured resources, and the little map.
   ========================================================= */

// 1. Category links (each one opens the Resources page with that category picked)
let categoryHTML = "";
categories.forEach(function (category) {
  categoryHTML += `<li><a class="need-link" style="--cat: ${category.color}" href="resources.html?category=${category.id}">${icon(category.icon)}<span>${category.short}</span></a></li>`;
});
// Add all the links to the page at the same time
document.getElementById("category-grid").innerHTML = categoryHTML;


// 2. Featured Resources: three listings we picked to show off
const featuredIds = ["harbor-table-pantry", "bayview-housing-help", "coastline-community-clinic"];
let featuredHTML = "";
featuredIds.forEach(function (id) {
  featuredHTML += createResourceCard(getResource(id), "h3");
});
document.getElementById("featured-list").innerHTML = featuredHTML;


// 3. The little map. You can't move it around, but clicking it takes you to the Map page.
const homeMapBox = document.getElementById("home-map");

// Only make the map if the map library loaded (it won't if you're offline)
if (homeMapBox && typeof L !== "undefined") {
  // Turn off zooming and dragging so it just stays still like a picture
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

  // Add a pin for every place, colored by its category
  const pinGroup = L.featureGroup().addTo(homeMap);
  allLocations().forEach(function (place) {
    const category = getCategory(place.resource.categories[0]);
    L.marker([place.location.lat, place.location.lng], {
      icon: pinIcon(category),
      interactive: false,
      keyboard: false
    }).addTo(pinGroup);
  });

  // Zoom the map so you can see all the pins
  homeMap.fitBounds(pinGroup.getBounds(), { padding: [30, 30] });
}
