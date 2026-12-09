// ---------- Start ----------
const loaded = loadGame();   // must happen before the page elements are built

if (!loaded) {
  // New game: add the starter routes and a free starting plane
  STARTER_ROUTES.forEach(([a, b]) => state.routes.push(makeRoute(a, b)));
  state.planes.push(createPlane(PLANE_MODELS.find(m => m.id === "A20N")));
}

repriceUsedMarket();
buildShop();
buildRouteForm();
buildDelivery();
buildHubs();
buildSettings();
buildPages();
buildSidebar();
showPanel("fleet");   // start with the fleet panel open
state.planes.forEach(buildPlaneElement);

buildResetButton();
if (typeof L !== "undefined") {   // skip the map if Leaflet could not load
  buildMap();
  startMapAnimation();
}

render();
setInterval(tick, CONFIG.tickMs);