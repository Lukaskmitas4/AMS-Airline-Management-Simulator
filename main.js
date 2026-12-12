// ---------- Start ----------
function startGame(user) {
adoptOldSave(user);
SAVE_KEY = "airline-sim-save-" + user.uid;   // every account has its own save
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
document.getElementById("account-name").textContent = user.displayName || user.email || "player";
document.getElementById("logout").addEventListener("click", () => {
  saveGame();
  logOut();
});
if (typeof L !== "undefined") {   // skip the map if Leaflet could not load
  buildMap();
  startMapAnimation();
}

render();
setInterval(tick, CONFIG.tickMs);
}

// The game starts once we know who is logged in. Nobody logged in: go to the login page.
authReady.then(user => {
  if (!user) {
    location.replace("login.html");
    return;
  }
  try {
    startGame(user);
    document.getElementById("auth-cover").remove();
  } catch (error) {
    document.getElementById("auth-cover").textContent = "The game could not start: " + error.message;
    throw error;
  }
}).catch(error => {
  const cover = document.getElementById("auth-cover");
  if (cover) cover.textContent = "Login failed: " + (error.message || error);
});