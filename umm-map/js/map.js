const CAMPUS = [21.9745, 96.094];
const STUDY_BOUNDS = [[21.967, 96.086], [21.982, 96.102]];

const TYPE_COLOR = {
  "café": "#0f6a62",
  "tea shop": "#8a5a32",
  "bubble tea": "#b43d6d",
  "bakery-café": "#c46a1d",
};

const POI_COLOR = {
  university: "#a33b2c",
  school: "#2d6a9f",
  college: "#2d6a9f",
  marketplace: "#c4922a",
};

const BUSY_COLOR = {
  1: "#d5e0c8",
  2: "#b7c98a",
  3: "#e2b657",
  4: "#e07a3d",
  5: "#c23b3b",
};

const state = {
  type: "all",
  day: null,
  slotIndex: 1,
  selectedId: null,
  selectedEvent: null,
  shops: [],
  counts: null,
  events: [],
  markers: {},
  layers: {},
};

const els = {
  status: document.getElementById("map-status"),
  list: document.getElementById("shop-list"),
  count: document.getElementById("shop-count"),
  card: document.getElementById("shop-card"),
  cardEmpty: document.getElementById("card-empty"),
  slot: document.getElementById("slot"),
  slotLabels: document.getElementById("slot-labels"),
  dayFilter: document.getElementById("day-filter"),
  countsBlock: document.getElementById("counts-block"),
  countsHint: document.getElementById("counts-hint"),
  eventsBlock: document.getElementById("events-block"),
  eventChips: document.getElementById("event-chips"),
  eventNote: document.getElementById("event-note"),
  eventBanner: document.getElementById("event-banner"),
  legend: document.getElementById("legend"),
  typeFilter: document.getElementById("type-filter"),
};

const map = L.map("map", { zoomControl: false }).setView(CAMPUS, 16);
L.control.zoom({ position: "topright" }).addTo(map);

["study", "roads", "pois", "shops", "campus"].forEach((name, index) => {
  map.createPane(name);
  map.getPane(name).style.zIndex = 400 + index * 10;
});

const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function ks(amount) {
  return `${Number(amount).toLocaleString("en-US")} Ks`;
}

function yesNo(value) {
  return value ? "yes" : "no";
}

function countsOn() {
  return document.getElementById("layer-counts").checked;
}

function eventsOn() {
  return document.getElementById("layer-events").checked;
}

function currentSlot() {
  return state.counts.slots[state.slotIndex];
}

function currentDay() {
  return state.counts.days.find((day) => day.id === state.day) || state.counts.days[0];
}

function countFor(shopId) {
  const slot = currentSlot();
  return state.counts.by_shop[shopId]?.[state.day]?.[slot.id] || null;
}

function busyFor(shop) {
  if (!countsOn()) return shop.busy_level;
  return countFor(shop.shop_id)?.busy ?? shop.busy_level;
}

function pinColor(shop) {
  if (countsOn()) return BUSY_COLOR[busyFor(shop)] || TYPE_COLOR[shop.type];
  return TYPE_COLOR[shop.type] || "#1b2430";
}

function visibleShops() {
  return state.shops.filter((shop) => state.type === "all" || shop.type === state.type);
}

function photoLine(shop) {
  if (shop.photo_permission && shop.photo) return "Photo on file, taken with permission";
  if (shop.photo_permission) return "Permission given, no photo in this demo";
  return "No photo — permission not given";
}

function fieldRows(shop) {
  const count = countsOn() ? countFor(shop.shop_id) : null;
  const slot = currentSlot();
  const rows = [
    ["Shop id", shop.shop_id],
    ["Type", shop.type],
    ["GPS", `${shop.lat.toFixed(5)}, ${shop.lng.toFixed(5)}`],
    ["Main drink", `${shop.main_drink} · ${ks(shop.main_drink_price_ks)}`],
    ["Cheapest drink", ks(shop.cheapest_drink_ks)],
    ["Seats", String(shop.seats)],
    ["Power", shop.power],
    ["Wifi", yesNo(shop.wifi)],
    ["Aircon", yesNo(shop.aircon)],
    ["Hours", shop.opening_hours],
    ["Main customers", shop.main_customers],
    ["Busy at visit", `${shop.busy_level} / 5`],
    ["Photo", photoLine(shop)],
    ["Notes", shop.notes],
  ];
  if (count) {
    rows.splice(12, 0, ["Count at slot", `${count.customers} people · busy ${count.busy}/5 · ${slot.label}`]);
  }
  return rows;
}

function popupHtml(shop) {
  const rows = fieldRows(shop).map(([label, value]) => (
    `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`
  )).join("");
  return `
    <p class="popup-kicker">${esc(shop.shop_id)} · demo field record</p>
    <h3>${esc(shop.name_my)}<span>${esc(shop.name)}</span></h3>
    <dl>${rows}</dl>
  `;
}

function addField(parent, label, value) {
  const wrap = document.createElement("div");
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = label;
  dd.textContent = value;
  wrap.append(dt, dd);
  parent.append(wrap);
}

function fillCard(shop) {
  els.card.replaceChildren();
  els.card.hidden = false;
  els.cardEmpty.hidden = true;

  const kicker = document.createElement("p");
  kicker.className = "shop-id";
  kicker.textContent = `${shop.shop_id} · demo field record`;

  const title = document.createElement("h3");
  title.textContent = shop.name_my;
  const en = document.createElement("span");
  en.textContent = shop.name;
  title.append(en);

  const dl = document.createElement("dl");
  fieldRows(shop).forEach(([label, value]) => addField(dl, label, value));
  els.card.append(kicker, title, dl);
}

function selectShop(shopId, openPopup) {
  const shop = state.shops.find((item) => item.shop_id === shopId);
  if (!shop) return;
  state.selectedId = shopId;
  const popupWasOpen = Boolean(state.markers[shopId] && state.markers[shopId].isPopupOpen());
  drawShops();
  renderList();
  fillCard(shop);
  els.card.scrollIntoView({ block: "nearest" });
  const marker = state.markers[shopId];
  if (marker && (openPopup || popupWasOpen)) marker.openPopup();
  else map.panTo(marker ? marker.getLatLng() : [shop.lat, shop.lng], { animate: true });
}

function shopIcon(shop) {
  const selected = shop.shop_id === state.selectedId ? " is-selected" : "";
  return L.divIcon({
    className: `shop-pin${selected}`,
    html: `<span style="background:${pinColor(shop)}"><b>${busyFor(shop)}</b></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 26],
    popupAnchor: [0, -24],
  });
}

function drawShops() {
  if (state.layers.shops) state.layers.shops.remove();
  state.markers = {};
  const group = L.layerGroup();
  if (!document.getElementById("layer-shops").checked) {
    state.layers.shops = group;
    return;
  }
  visibleShops().forEach((shop) => {
    const marker = L.marker([shop.lat, shop.lng], {
      pane: "shops",
      icon: shopIcon(shop),
      title: `${shop.name_my} (${shop.name})`,
    });
    marker.bindPopup(popupHtml(shop), { maxWidth: 320, autoPan: true, autoPanPadding: [24, 24] });
    marker.on("click", () => selectShop(shop.shop_id, true));
    marker.addTo(group);
    state.markers[shop.shop_id] = marker;
  });
  group.addTo(map);
  state.layers.shops = group;
  if (state.selectedId && state.markers[state.selectedId]) {
    state.markers[state.selectedId].bindPopup(popupHtml(
      state.shops.find((shop) => shop.shop_id === state.selectedId),
    ), { maxWidth: 320, autoPan: true, autoPanPadding: [24, 24] });
  }
}

function renderList() {
  const shops = visibleShops();
  els.list.replaceChildren();
  els.count.textContent = `${shops.length}`;
  if (!shops.length) {
    const empty = document.createElement("p");
    empty.className = "hint";
    empty.textContent = "No demo shops of this type in the study area.";
    els.list.append(empty);
    return;
  }
  shops.forEach((shop) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shop-row";
    if (shop.shop_id === state.selectedId) button.setAttribute("aria-current", "true");

    const swatch = document.createElement("i");
    swatch.className = "swatch";
    swatch.style.background = pinColor(shop);

    const text = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = shop.name_my;
    const meta = document.createElement("small");
    meta.textContent = `${shop.name} · ${shop.type} · ${shop.seats} seats`;
    text.append(name, meta);

    const pill = document.createElement("span");
    pill.className = "busy-pill";
    pill.style.background = BUSY_COLOR[busyFor(shop)];
    pill.textContent = String(busyFor(shop));
    pill.title = countsOn() ? "Busy level at this slot" : "Busy level at visit";

    button.append(swatch, text, pill);
    button.addEventListener("click", () => selectShop(shop.shop_id, true));
    els.list.append(button);
  });
}

function renderLegend() {
  els.legend.replaceChildren();
  const items = countsOn()
    ? [1, 2, 3, 4, 5].map((level) => [BUSY_COLOR[level], `Busy ${level}`])
    : Object.entries(TYPE_COLOR).map(([type, color]) => [color, type]);
  items.forEach(([color, label]) => {
    const span = document.createElement("span");
    const dot = document.createElement("i");
    dot.style.background = color;
    span.append(dot, document.createTextNode(label));
    els.legend.append(span);
  });
}

function roadStyle(highway) {
  if (["motorway", "trunk", "primary", "secondary"].includes(highway)) {
    return { color: "#4d5c6b", weight: 3.2, opacity: 0.85 };
  }
  if (["tertiary", "unclassified", "residential", "living_street"].includes(highway)) {
    return { color: "#7d8b99", weight: 2, opacity: 0.8 };
  }
  return { color: "#a8b3bd", weight: 1.2, opacity: 0.75 };
}

function poiColor(feature) {
  const amenity = feature.properties.amenity;
  if (amenity && POI_COLOR[amenity]) return POI_COLOR[amenity];
  if (feature.properties.office) return "#6d7680";
  return "#6d7680";
}

function poiName(properties) {
  return properties.name_my || properties.name || properties.name_en || properties.kind;
}

function drawOsm(collection) {
  const roads = collection.features.filter((feature) => feature.properties.layer === "road");
  const pois = collection.features.filter((feature) => feature.properties.layer === "poi");

  state.layers.roads = L.geoJSON(roads, {
    pane: "roads",
    interactive: false,
    style: (feature) => roadStyle(feature.properties.highway),
  });

  state.layers.pois = L.geoJSON(pois, {
    pane: "pois",
    style: (feature) => {
      const color = poiColor(feature);
      return { color, weight: 2, fillColor: color, fillOpacity: 0.16 };
    },
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
      pane: "pois",
      radius: feature.properties.amenity === "university" ? 8 : 6,
      color: "#fffdf8",
      weight: 1.5,
      fillColor: poiColor(feature),
      fillOpacity: 0.95,
    }),
    onEachFeature: (feature, layer) => {
      const props = feature.properties;
      const title = poiName(props);
      const english = props.name && props.name !== title ? `<br>${esc(props.name)}` : "";
      const kind = props.amenity || props.office || props.kind;
      layer.bindPopup(
        `<p class="popup-kicker">OpenStreetMap</p><h3>${esc(title)}<span>${esc(kind)}</span></h3>${english ? `<p>${esc(props.name)}</p>` : ""}`,
      );
    },
  });

  if (document.getElementById("layer-roads").checked) state.layers.roads.addTo(map);
  if (document.getElementById("layer-pois").checked) state.layers.pois.addTo(map);
}

function drawStudy(collection) {
  const area = collection.features.find((feature) => feature.properties.kind === "study-area");
  const campus = collection.features.find((feature) => feature.properties.kind === "campus");

  state.layers.study = L.geoJSON(area, {
    pane: "study",
    interactive: false,
    style: {
      color: "#0f6a62",
      weight: 1.5,
      dashArray: "6 6",
      fillColor: "#0f6a62",
      fillOpacity: 0.04,
    },
  }).addTo(map);

  const icon = L.divIcon({
    className: "campus-icon",
    html: `<div class="campus-pin"><span class="campus-dot"></span><span class="campus-label">${esc(campus.properties.name_my)}</span></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
  const [lng, lat] = campus.geometry.coordinates;
  state.layers.campus = L.marker([lat, lng], { pane: "campus", icon, zIndexOffset: 800, interactive: true })
    .bindPopup(
      `<p class="popup-kicker">Study anchor</p><h3>${esc(campus.properties.name_my)}<span>${esc(campus.properties.name)}</span></h3><p>${esc(campus.properties.address)}</p>`,
    )
    .addTo(map);
}

function renderSlotControls() {
  els.slotLabels.replaceChildren();
  state.counts.slots.forEach((slot, index) => {
    const span = document.createElement("span");
    span.textContent = slot.label;
    span.className = index === state.slotIndex ? "is-on" : "";
    els.slotLabels.append(span);
  });
  const slot = currentSlot();
  els.slot.setAttribute("aria-valuenow", String(state.slotIndex));
  els.slot.setAttribute("aria-valuetext", slot.label);

  els.dayFilter.replaceChildren();
  state.counts.days.forEach((day) => {
    const button = document.createElement("button");
    button.type = "button";
    button.role = "radio";
    button.dataset.day = day.id;
    button.textContent = `${day.label}`;
    button.setAttribute("aria-checked", day.id === state.day ? "true" : "false");
    button.addEventListener("click", () => {
      state.day = day.id;
      renderSlotControls();
      refreshShops();
    });
    els.dayFilter.append(button);
  });
}

function renderEvents() {
  els.eventChips.replaceChildren();
  state.events.forEach((event) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = event.name_my;
    button.title = event.name;
    button.setAttribute("aria-pressed", state.selectedEvent === event.id ? "true" : "false");
    button.addEventListener("click", () => {
      state.selectedEvent = state.selectedEvent === event.id ? null : event.id;
      renderEvents();
    });
    els.eventChips.append(button);
  });

  const event = state.events.find((item) => item.id === state.selectedEvent);
  if (!event || !eventsOn()) {
    els.eventNote.textContent = "Select an event to see how foot traffic might change.";
    els.eventBanner.hidden = true;
    els.eventBanner.replaceChildren();
    return;
  }
  els.eventNote.textContent = `${event.name} · ${event.when}. ${event.effect}`;
  els.eventBanner.hidden = false;
  els.eventBanner.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = `${event.name_my} · ${event.name}`;
  els.eventBanner.append(title, document.createTextNode(`${event.when}. ${event.effect} Demo only.`));
}

function syncCountControls() {
  const on = countsOn();
  els.countsBlock.classList.toggle("counts-off", !on);
  els.slot.disabled = !on;
  els.dayFilter.querySelectorAll("button").forEach((button) => {
    button.disabled = !on;
  });
  els.countsHint.textContent = on
    ? "Marker colour is the busy level for this slot."
    : "Counts are hidden. Markers use the busy level from the visit.";
}

function refreshShops() {
  const popupOpen = Boolean(state.selectedId && state.markers[state.selectedId] && state.markers[state.selectedId].isPopupOpen());
  syncCountControls();
  drawShops();
  renderList();
  renderLegend();
  if (!state.selectedId) return;
  const shop = state.shops.find((item) => item.shop_id === state.selectedId);
  const stillVisible = shop && (state.type === "all" || shop.type === state.type);
  if (!stillVisible) {
    state.selectedId = null;
    els.card.hidden = true;
    els.cardEmpty.hidden = false;
    els.card.replaceChildren();
    return;
  }
  fillCard(shop);
  if (popupOpen && state.markers[state.selectedId]) state.markers[state.selectedId].openPopup();
}

function wireLayers() {
  const toggle = (id, layer) => {
    document.getElementById(id).addEventListener("change", (event) => {
      if (!layer) return;
      if (event.target.checked) layer.addTo(map);
      else map.removeLayer(layer);
    });
  };
  document.getElementById("layer-base").addEventListener("change", (event) => {
    if (event.target.checked) tiles.addTo(map);
    else map.removeLayer(tiles);
  });
  toggle("layer-roads", state.layers.roads);
  toggle("layer-pois", state.layers.pois);
  document.getElementById("layer-shops").addEventListener("change", drawShops);
  document.getElementById("layer-counts").addEventListener("change", refreshShops);
  document.getElementById("layer-events").addEventListener("change", () => {
    els.eventsBlock.hidden = !eventsOn();
    renderEvents();
  });
}

function shopsFromGeoJSON(collection) {
  return collection.features.map((feature) => {
    const [lng, lat] = feature.geometry.coordinates;
    return { ...feature.properties, lng, lat };
  });
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} (${response.status})`);
  return response.json();
}

async function init() {
  const [study, osm, field, counts, events] = await Promise.all([
    loadJson("data/study-area.geojson"),
    loadJson("data/osm.geojson"),
    loadJson("data/field-shops.geojson"),
    loadJson("data/customer-counts.json"),
    loadJson("data/events.json"),
  ]);

  state.shops = shopsFromGeoJSON(field);
  state.counts = counts;
  state.events = events.events;
  state.day = counts.days[0].id;

  drawStudy(study);
  drawOsm(osm);
  renderSlotControls();
  renderEvents();
  refreshShops();
  wireLayers();

  document.getElementById("view-campus").addEventListener("click", () => map.setView(CAMPUS, 16));
  document.getElementById("view-area").addEventListener("click", () => map.fitBounds(STUDY_BOUNDS, { padding: [24, 24] }));

  els.slot.addEventListener("input", () => {
    state.slotIndex = Number(els.slot.value);
    renderSlotControls();
    refreshShops();
  });

  els.typeFilter.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-type]");
    if (!button) return;
    state.type = button.dataset.type;
    els.typeFilter.querySelectorAll("button").forEach((item) => {
      item.setAttribute("aria-checked", item === button ? "true" : "false");
    });
    refreshShops();
  });

  els.status.hidden = true;
}

init().catch((error) => {
  els.status.textContent = `Could not load map data. ${error.message}`;
});
