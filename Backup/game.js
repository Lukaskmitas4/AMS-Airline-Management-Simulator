// ---------- Settings: change these to tune the game ----------
const CONFIG = {
  tickMs: 1000,              // one game tick every 1000 ms (1 second)
  gameMinutesPerTick: 5,     // each tick = 5 minutes of game time
  turnaroundMinutes: 30,     // time on the ground after landing
  startClockMinutes: 8 * 60, // game starts at 08:00
  startMoney: 500000,
};

// Planes you can buy in the shop
const PLANE_MODELS = [
  { id: "AT46", name: "ATR 42-600",        seats: 48,  speedKmh: 535, price: 40000 },
  { id: "AT76", name: "ATR 72-600",        seats: 72,  speedKmh: 510, price: 40000 },
  { id: "DH8A", name: "Dash 8 100",        seats: 40,  speedKmh: 500, price: 30000 },
  { id: "A20N", name: "Airbus A320neo",    seats: 194, speedKmh: 833, price: 100000 },
  { id: "A359", name: "Airbus A350-900",   seats: 440, speedKmh: 903, price: 200000 },
  { id: "B738", name: "Boeing 737-800",    seats: 189, speedKmh: 837, price: 100000 },
  { id: "E295", name: "Embraer E195-E2",   seats: 146, speedKmh: 833, price: 100000 },
  { id: "B77W", name: "Boeing 777-300ER",  seats: 550, speedKmh: 905, price: 200000 },
];

// Routes you can fly. "demand" = passengers per flight when the ticket price
// equals "basePrice". Higher prices mean fewer passengers.
const ROUTE_DEFS = [
  { id: "bergen",     a: "Oslo", b: "Bergen",     distanceKm: 305,  demand: 500,  basePrice: 70 },
  { id: "vilnius",    a: "Oslo", b: "Vilnius",    distanceKm: 1050, demand: 1000,  basePrice: 70 },
  { id: "copenhagen", a: "Oslo", b: "Copenhagen", distanceKm: 480,  demand: 1100, basePrice: 90 },
  { id: "london",     a: "Oslo", b: "London",     distanceKm: 1150, demand: 1400, basePrice: 160 },
  { id: "athens",     a: "Oslo", b: "Athens",     distanceKm: 2450, demand: 1200, basePrice: 260 },
  { id: "newyork",    a: "Oslo", b: "New York",   distanceKm: 5900, demand: 1000, basePrice: 520 },
];

// ---------- State: everything the game knows ----------
const state = {
  money: CONFIG.startMoney,
  clockMinutes: CONFIG.startClockMinutes,
  planes: [],
  routes: ROUTE_DEFS.map(r => ({ ...r, ticketPrice: r.basePrice })),
  nextPlaneId: 1,
  log: [],
};

// ---------- Helpers ----------
function formatClock(totalMinutes) {
  const day = Math.floor(totalMinutes / 1440) + 1;
  const minuteOfDay = totalMinutes % 1440;
  const hh = String(Math.floor(minuteOfDay / 60)).padStart(2, "0");
  const mm = String(Math.floor(minuteOfDay % 60)).padStart(2, "0");
  return `Day ${day}, ${hh}:${mm}`;
}

function formatTimeOnly(totalMinutes) {
  return formatClock(totalMinutes).split(", ")[1];
}

// Rounds a duration up to whole ticks so the countdown matches reality
function roundUpToTick(minutes) {
  return Math.ceil(minutes / CONFIG.gameMinutesPerTick) * CONFIG.gameMinutesPerTick;
}

function realSeconds(gameMinutes) {
  return Math.round((gameMinutes / CONFIG.gameMinutesPerTick) * (CONFIG.tickMs / 1000));
}

function getRoute(plane) {
  return state.routes.find(r => r.id === plane.routeId);
}

// Where the plane is now: "a" or "b" end of its route
function fromCity(plane) {
  const route = getRoute(plane);
  return plane.at === "a" ? route.a : route.b;
}

function toCity(plane) {
  const route = getRoute(plane);
  return plane.at === "a" ? route.b : route.a;
}

function flightDurationMinutes(plane) {
  return (getRoute(plane).distanceKm / plane.speedKmh) * 60;
}

// How many passengers want to fly at the current ticket price
function wantedPassengers(route) {
  return Math.round(route.demand * Math.pow(route.basePrice / route.ticketPrice, 1.5));
}

// How many actually board: limited by demand and by seats
function passengersFor(plane) {
  return Math.min(plane.seats, wantedPassengers(getRoute(plane)));
}

function addLog(text) {
  state.log.unshift(`[${formatTimeOnly(state.clockMinutes)}] ${text}`);
  state.log = state.log.slice(0, 8);
}

// ---------- Logic ----------
function createPlane(model) {
  const id = state.nextPlaneId++;
  return {
    id: id,
    name: `${model.name} #${id}`,
    speedKmh: model.speedKmh,
    seats: model.seats,
    minutesFlown: 0,
    turnaroundLeft: 0,
    status: "idle",          // "idle", "flying" or "turnaround"
    routeId: "copenhagen",   // which route this plane flies
    at: "a",                 // which end of the route it is at: "a" or "b"
  };
}

function buyPlane(modelId) {
  const model = PLANE_MODELS.find(m => m.id === modelId);
  if (state.money < model.price) return; // not enough money

  state.money -= model.price;
  const plane = createPlane(model);
  state.planes.push(plane);
  buildPlaneElement(plane);
  addLog(`Bought ${plane.name} for $${model.price.toLocaleString()}`);
  render();
}

function depart(plane) {
  if (plane.status !== "idle") return;
  plane.status = "flying";
  plane.minutesFlown = 0;
  addLog(`${plane.name} departed ${fromCity(plane)} for ${toCity(plane)}`);
  render();
}

function changeRoute(plane, routeId) {
  if (plane.status !== "idle") return;
  plane.routeId = routeId;
  plane.at = "a";   // the plane is moved to the start of the new route
  render();
}

function land(plane) {
  const route = getRoute(plane);
  const passengers = passengersFor(plane);
  const income = passengers * route.ticketPrice;
  state.money += income;
  addLog(`${plane.name} landed in ${toCity(plane)}: ${passengers}/${plane.seats} pax, +$${income.toLocaleString()}`);

  plane.at = plane.at === "a" ? "b" : "a";   // the plane is now at the other end
  plane.status = "turnaround";
  plane.turnaroundLeft = CONFIG.turnaroundMinutes;
  plane.minutesFlown = 0;
}

function tickPlane(plane) {
  if (plane.status === "flying") {
    plane.minutesFlown += CONFIG.gameMinutesPerTick;
    if (plane.minutesFlown >= flightDurationMinutes(plane)) {
      land(plane);
    }
  } else if (plane.status === "turnaround") {
    plane.turnaroundLeft -= CONFIG.gameMinutesPerTick;
    if (plane.turnaroundLeft <= 0) {
      plane.status = "idle";
      plane.turnaroundLeft = 0;
      addLog(`${plane.name} is ready for takeoff`);
    }
  }
}

function tick() {
  state.clockMinutes += CONFIG.gameMinutesPerTick;
  state.planes.forEach(tickPlane);
  render();
}

// ---------- Display ----------
// The page elements for each plane are created once and then only updated.
// (Rebuilding them every tick would make buttons miss clicks.)
const planeEls = {};    // plane id -> its page elements
const shopButtons = {}; // model id -> its Buy button
const routeEls = {};    // route id -> the text showing current demand

function buildPlaneElement(plane) {
  const root = document.createElement("div");
  root.className = "plane";
  root.innerHTML = `
    <h3></h3>
    <p>Route: <select></select></p>
    <p class="status"></p>
    <p class="timer"></p>
    <progress max="100" value="0"></progress>
    <button>Depart</button>`;

  const els = {
    name: root.querySelector("h3"),
    select: root.querySelector("select"),
    status: root.querySelector(".status"),
    timer: root.querySelector(".timer"),
    progress: root.querySelector("progress"),
    button: root.querySelector("button"),
  };

  // Fill the dropdown with all routes
  state.routes.forEach(route => {
    const option = document.createElement("option");
    option.value = route.id;
    option.textContent = `${route.a} ⇄ ${route.b} (${route.distanceKm} km)`;
    els.select.appendChild(option);
  });
  els.select.value = plane.routeId;

  els.select.addEventListener("change", () => changeRoute(plane, els.select.value));
  els.button.addEventListener("click", () => depart(plane));

  document.getElementById("fleet").appendChild(root);
  planeEls[plane.id] = els;
}

function buildShop() {
  const shop = document.getElementById("shop");
  PLANE_MODELS.forEach(model => {
    const item = document.createElement("div");
    item.className = "shop-item";
    item.innerHTML = `
      <h3>${model.name}</h3>
      <p>${model.seats} seats, ${model.speedKmh} km/h</p>
      <p>Price: $${model.price.toLocaleString()}</p>
      <button>Buy</button>`;
    const button = item.querySelector("button");
    button.addEventListener("click", () => buyPlane(model.id));
    shopButtons[model.id] = button;
    shop.appendChild(item);
  });
}

function buildRoutes() {
  const container = document.getElementById("routes");
  state.routes.forEach(route => {
    const item = document.createElement("div");
    item.className = "route";
    item.innerHTML = `
      <h3>${route.a} ⇄ ${route.b}</h3>
      <p>${route.distanceKm} km, base demand ${route.demand} passengers per flight</p>
      <p>Ticket price: $<input type="number" min="1" value="${route.ticketPrice}"></p>
      <p class="wanted"></p>`;

    const input = item.querySelector("input");
    input.addEventListener("change", () => {
      route.ticketPrice = Math.max(1, Math.round(Number(input.value)) || route.basePrice);
      input.value = route.ticketPrice;
      render();
    });

    routeEls[route.id] = item.querySelector(".wanted");
    container.appendChild(item);
  });
}

function renderPlane(plane) {
  const els = planeEls[plane.id];
  const route = getRoute(plane);
  const from = fromCity(plane);
  const to = toCity(plane);

  let statusText = "";
  let timerText = "";
  let percent = 0;

  if (plane.status === "flying") {
    const remaining = roundUpToTick(flightDurationMinutes(plane) - plane.minutesFlown);
    statusText = `Flying ${from} → ${to} (${route.distanceKm} km)`;
    timerText = `Lands at ${formatTimeOnly(state.clockMinutes + remaining)} ` +
                `(in ${remaining} min, about ${realSeconds(remaining)} s)`;
    percent = (plane.minutesFlown / flightDurationMinutes(plane)) * 100;
  } else if (plane.status === "turnaround") {
    const remaining = roundUpToTick(plane.turnaroundLeft);
    statusText = `Turnaround at ${from}`;
    timerText = `Ready for takeoff at ${formatTimeOnly(state.clockMinutes + remaining)} ` +
                `(in ${remaining} min, about ${realSeconds(remaining)} s)`;
    percent = 100 - (plane.turnaroundLeft / CONFIG.turnaroundMinutes) * 100;
  } else {
    statusText = `Waiting at ${from}. Next destination: ${to}`;
    timerText = "Ready for takeoff now";
  }

  els.name.textContent = `${plane.name} (${plane.seats} seats)`;
  els.status.textContent = statusText;
  els.timer.textContent = timerText;
  els.progress.value = percent;
  if (els.select.value !== plane.routeId) els.select.value = plane.routeId;
  els.select.disabled = plane.status !== "idle";
  els.button.disabled = plane.status !== "idle";
}

function render() {
  document.getElementById("money").textContent = state.money.toLocaleString();
  document.getElementById("clock").textContent = formatClock(state.clockMinutes);

  state.planes.forEach(renderPlane);

  state.routes.forEach(route => {
    routeEls[route.id].textContent =
      `Demand at this price: ${wantedPassengers(route)} passengers per flight`;
  });

  PLANE_MODELS.forEach(model => {
    shopButtons[model.id].disabled = state.money < model.price;
  });

  document.getElementById("log").innerHTML =
    state.log.map(line => `<li>${line}</li>`).join("");
}

// ---------- Start ----------
buildShop();
buildRoutes();

// Give the player a starting plane (an A320neo) without charging for it
const starter = createPlane(PLANE_MODELS.find(m => m.id === "A20N"));
state.planes.push(starter);
buildPlaneElement(starter);

render();
setInterval(tick, CONFIG.tickMs);