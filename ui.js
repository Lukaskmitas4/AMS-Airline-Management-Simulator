// ---------- Display ----------
// The page elements for each plane are created once and then only updated.
// (Rebuilding them every tick would make buttons miss clicks.)
const shopButtons = {}; // model id -> its Buy button

const shopItems = {};   // model id -> its card

function buildShop() {
  const shop = document.getElementById("shop");

  PLANE_MODELS.forEach(model => {
    const item = document.createElement("div");
    item.className = "shop-item";
    item.innerHTML = `
      <div class="shop-photo">
        <span class="shop-photo-fallback">✈️</span>
        <img src="images/${model.id}.jpg" alt="${model.name}" onerror="this.style.display='none'">
      </div>
      <h3>${model.name}</h3>
      <p class="shop-sub">${model.manufacturer} · ${model.category}</p>
      <div class="specs">
        <span>Seats (all economy)</span><span>${model.seats}</span>
        <span>Cruise speed</span><span>${model.speedKmh} km/h</span>
        <span>Range</span><span>${model.rangeKm.toLocaleString()} km</span>
        <span>Min. runway</span><span>${model.minRunwayM.toLocaleString()} m</span>
        <span>Fuel burn</span><span>${model.fuelBurnKgPerHour.toLocaleString()} kg/h</span>
      </div>
      <div class="shop-buttons"></div>`;

    const info = marketInfo(model);
    const buttonBox = item.querySelector(".shop-buttons");
    shopButtons[model.id] = {};

    if (info.priceUsed !== null) {
      const usedButton = document.createElement("button");
      usedButton.addEventListener("click", () => openUsedListings(model.id));
      buttonBox.appendChild(usedButton);
      shopButtons[model.id].used = usedButton;
    }
    if (info.priceNew !== null) {
      const newButton = document.createElement("button");
      newButton.addEventListener("click", () => openOrderCabin(model.id));
      buttonBox.appendChild(newButton);
      shopButtons[model.id].new = newButton;
    }
    shopItems[model.id] = item;
    shop.appendChild(item);
  });

  // Fill the category dropdown from the data
  const categorySelect = document.getElementById("shop-category");
  [...new Set(PLANE_MODELS.map(m => m.category))].forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });

  // Search and filters update the list as you type
  ["shop-search", "shop-min-range", "shop-affordable", "shop-category"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => updateShop(false));
  });
  document.getElementById("shop-sort").addEventListener("change", () => updateShop(true));

  updateShop(true);
}

function modelMatches(model) {
  const text = document.getElementById("shop-search").value.trim().toLowerCase();
  const category = document.getElementById("shop-category").value;
  const minRange = Number(document.getElementById("shop-min-range").value) || 0;
  const affordableOnly = document.getElementById("shop-affordable").checked;

  const haystack = `${model.name} ${model.id} ${model.manufacturer} ${model.category}`.toLowerCase();
  if (text && !haystack.includes(text)) return false;
  if (category !== "all" && model.category !== category) return false;
  if (model.rangeKm < minRange) return false;
  if (affordableOnly && state.money < cheapestPrice(model)) return false;
  return true;
}

// Shows or hides the cards. With reorder = true it also re-sorts them.
function updateShop(reorder) {
  const sorters = {
    price: (a, b) => sortPrice(a) - sortPrice(b),
    seats: (a, b) => b.seats - a.seats,
    range: (a, b) => b.rangeKm - a.rangeKm,
    name:  (a, b) => a.name.localeCompare(b.name),
  };

  if (reorder) {
    const shop = document.getElementById("shop");
    const sortBy = document.getElementById("shop-sort").value;
    [...PLANE_MODELS].sort(sorters[sortBy]).forEach(model => {
      shop.appendChild(shopItems[model.id]);
    });
  }

  let shown = 0;
  PLANE_MODELS.forEach(model => {
    const visible = modelMatches(model);
    shopItems[model.id].classList.toggle("hidden", !visible);
    if (visible) shown++;
  });
  document.getElementById("shop-count").textContent =
    `${shown} of ${PLANE_MODELS.length} aircraft`;
}

// ---------- Airport picker (country, then airport) ----------
let pickerCallback = null;  // what to do with the airport that gets chosen
let pickerLabel = "";       // "From", "To" or "Ferry to"
let pickerCountry = null;   // country code once a country has been chosen
let pickerDescribe = null;  // optional: text shown after each airport in the list

const countryNames = (typeof Intl !== "undefined" && Intl.DisplayNames)
  ? new Intl.DisplayNames(["en"], { type: "region" })
  : null;

function countryName(code) {
  try { return countryNames ? countryNames.of(code) : code; }
  catch (error) { return code; }
}

function addPickerItem(text, onClick) {
  const button = document.createElement("button");
  button.className = "picker-item";
  button.textContent = text;
  button.addEventListener("click", onClick);
  document.getElementById("picker-list").appendChild(button);
}

function chooseAirport(airport) {
  closePicker();
  if (pickerCallback) pickerCallback(airport);
}

function openPicker(onChoose, label, describe) {
  pickerCallback = onChoose;
  pickerLabel = label;
  pickerDescribe = describe || null;
  pickerCountry = null;
  document.getElementById("picker-filter").value = "";
  document.getElementById("airport-picker").classList.remove("hidden");
  renderPicker();
}

function closePicker() {
  document.getElementById("airport-picker").classList.add("hidden");
}

function renderPicker() {
  const list = document.getElementById("picker-list");
  const filter = document.getElementById("picker-filter").value.trim().toLowerCase();
  const title = document.getElementById("picker-title");
  const back = document.getElementById("picker-back");
  list.innerHTML = "";

  if (pickerCountry === null) {
    // Step 1: the countries
    title.textContent = `${pickerLabel}: choose a country`;
    back.classList.add("hidden");

    const counts = {};
    AIRPORTS.forEach(a => { counts[a.country] = (counts[a.country] || 0) + 1; });

    Object.keys(counts)
      .map(code => ({ code: code, name: countryName(code) }))
      .filter(c => c.name.toLowerCase().includes(filter))
      .sort((x, y) => x.name.localeCompare(y.name))
      .forEach(c => addPickerItem(`${c.name} (${counts[c.code]})`, () => {
        pickerCountry = c.code;
        document.getElementById("picker-filter").value = "";
        renderPicker();
      }));
  } else {
    // Step 2: the airports in that country
    title.textContent = countryName(pickerCountry);
    back.classList.remove("hidden");

    AIRPORTS
      .filter(a => a.country === pickerCountry)
      .filter(a => `${a.city} ${a.name} ${a.id} ${a.iata}`.toLowerCase().includes(filter))
      .sort((x, y) => x.city.localeCompare(y.city))
      .forEach(a => addPickerItem(
        `${a.city} (${a.iata || a.id}) – ${a.name}${pickerDescribe ? " · " + pickerDescribe(a) : ""}`,
        () => chooseAirport(a)));
  }
}

function buildRouteForm() {
  document.getElementById("picker-close").addEventListener("click", closePicker);
  document.getElementById("picker-back").addEventListener("click", () => {
    pickerCountry = null;
    document.getElementById("picker-filter").value = "";
    renderPicker();
  });
  document.getElementById("picker-filter").addEventListener("input", renderPicker);

  // Clicking the dark background or pressing Escape closes the picker
  document.getElementById("airport-picker").addEventListener("click", event => {
    if (event.target.id === "airport-picker") closePicker();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closePicker();
  });
}

function render() {
  updateUsedMarket();
  document.getElementById("money").textContent = formatBalance(state.money);
  document.getElementById("clock").textContent = formatClock(state.clockMs);

  state.planes.forEach(renderPlane);

  renderPages();

  updateShopButtons();
  renderUsedListings();
    updateShop(false);
    renderFuelPanel();
    renderFinancePanel();
    renderMaintenance();
    renderDelivery();
    renderOrders();
    renderHubs();

  document.getElementById("log").innerHTML =
    state.log.map(line => `<li>${line}</li>`).join("");
}

// ---------- Icon bar and panels ----------
let openPanel = null;   // name of the panel that is open, or null if none

function showPanel(name) {
  openPanel = (openPanel === name) ? null : name;   // clicking the open icon closes it

  document.getElementById("panel").classList.toggle("hidden", openPanel === null);
  document.querySelectorAll(".panel-section").forEach(section => {
    section.classList.toggle("hidden", section.id !== `panel-${openPanel}`);
  });
  document.querySelectorAll(".icon-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.panel === openPanel);
  });
}

function buildSidebar() {
  document.querySelectorAll(".icon-btn").forEach(button => {
    button.addEventListener("click", () => showPanel(button.dataset.panel));
  });
}

// ---------- Shop buttons ----------
// Only touches the button when its text changes, so clicks are not lost
function setShopButton(button, label, sub, disabled) {
  const html = `${label}<br><small>${sub}</small>`;
  if (button.dataset.html !== html) {
    button.innerHTML = html;
    button.dataset.html = html;
  }
  button.disabled = disabled;
}

function updateShopButtons() {
  PLANE_MODELS.forEach(model => {
    const buttons = shopButtons[model.id];
    const info = marketInfo(model);

    if (buttons.used) {
      const listings = usedListingsFor(model.id);
      setShopButton(buttons.used, "Buy Used",
        listings.length > 0
          ? `${listings.length} for sale · from $${listings[0].price.toLocaleString()}`
          : "None for sale right now",
        listings.length === 0);
    }
    if (buttons.new) {
      const range = CONFIG.deliveryHours[info.status === "uncertified" ? "uncertified" : "new"];
      setShopButton(buttons.new, "Buy New",
        `$${info.priceNew.toLocaleString()} · delivery ${formatDeliveryRange(range)}`,
        state.money < info.priceNew);
    }
  });
}

// ---------- Used aircraft listings window ----------
let usedListingsModelId = null;   // which model's listings are open, or null

function openUsedListings(modelId) {
  usedListingsModelId = modelId;
  let box = document.getElementById("used-listings");
  if (!box) {
    box = document.createElement("div");
    box.id = "used-listings";
    box.className = "picker hidden";
    box.innerHTML = `
      <div class="picker-box">
        <div class="picker-head">
          <h3 id="used-title"></h3>
          <button id="used-close" class="back-btn">Close</button>
        </div>
        <p id="used-note" class="shop-sub"></p>
        <div id="used-list"></div>
      </div>`;
    document.body.appendChild(box);
    document.getElementById("used-close").addEventListener("click", closeUsedListings);
    box.addEventListener("click", event => { if (event.target === box) closeUsedListings(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeUsedListings(); });
  }
  box.classList.remove("hidden");
  document.getElementById("used-list").dataset.signature = "";
  renderUsedListings();
}

function closeUsedListings() {
  usedListingsModelId = null;
  const box = document.getElementById("used-listings");
  if (box) box.classList.add("hidden");
}

function renderUsedListings() {
  if (usedListingsModelId === null) return;
  const model = PLANE_MODELS.find(m => m.id === usedListingsModelId);
  const list = document.getElementById("used-list");
  const listings = usedListingsFor(model.id);

  document.getElementById("used-title").textContent = `Used ${model.name}`;
  document.getElementById("used-note").textContent =
    `Delivery ${formatDeliveryRange(CONFIG.deliveryHours.used)} after purchase`;

  // Rebuild the rows only when something changed, so clicks are not lost
  const signature = listings.map(l => `${l.id}:${state.money >= l.price}`).join(",");
  if (list.dataset.signature === signature) return;
  list.dataset.signature = signature;

  if (listings.length === 0) {
    list.innerHTML = "<p class='hint'>No used aircraft for sale right now.</p>";
    return;
  }

  list.innerHTML = "";
  listings.forEach(listing => {
    const worn = Math.round((listing.cycles / cycleLimitOf(model)) * 100);
    const row = document.createElement("div");
    row.className = "used-row";
    row.innerHTML = `
      <div>
        <strong>$${listing.price.toLocaleString()}</strong>
        <div class="shop-sub">${listing.ageYears} years · ${listing.cycles.toLocaleString()} cycles (${worn}% of life)</div>
      </div>
      <button>Buy</button>`;
    const button = row.querySelector("button");
    button.disabled = state.money < listing.price;
    button.addEventListener("click", () => buyAircraft(model.id, "used", listing.id));
    list.appendChild(row);
  });
}

// ---------- Aircraft on order (top of the Fleet page) ----------
function renderOrders() {
  const box = document.getElementById("fleet-orders");
  if (!box) return;
  const orders = [...state.orders].sort((a, b) => a.deliverAtMs - b.deliverAtMs);
  box.classList.toggle("hidden", orders.length === 0);
  if (orders.length === 0) { box.innerHTML = ""; return; }

  box.innerHTML = "<h3>On order</h3>" + orders.map(order => {
    const model = PLANE_MODELS.find(m => m.id === order.modelId);
    const minutesLeft = Math.max(0, (order.deliverAtMs - state.clockMs) / 60000);
    return `<div class="order-row">
      <strong>${model.name}</strong> (${order.kind}) to ${airportLabel(AIRPORT_BY_ID[order.airportId])}<br>
      Arrives ${formatStamp(order.deliverAtMs)} (in ${formatDuration(minutesLeft)}${realTimeNote(minutesLeft)})
    </div>`;
  }).join("");
}

// The balance: "$1,234" or "-$1,234"
function formatBalance(amount) {
  return `${amount < 0 ? "-" : ""}$${Math.abs(amount).toLocaleString()}`;
}