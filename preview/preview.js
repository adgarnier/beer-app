const storageKey = "publish-preview-visits-v3";
const datedStorageKey = "publish-preview-visits-v2";
const legacyStorageKey = "publish-preview-visits-v1";
if (new URLSearchParams(location.search).get("request") === "sent") {
  history.replaceState(null, "", location.pathname);
  window.addEventListener("DOMContentLoaded", () => {
    const panel = document.querySelector(".request-panel");
    const form = panel?.querySelector("form");
    const status = document.createElement("p");
    status.className = "request-status";
    status.textContent = "Thanks — your suggestion has been sent.";
    status.setAttribute("role", "status");
    form?.replaceWith(status);
    if (panel) panel.open = true;
  });
}
const pubList = document.getElementById("pubs");
const pubsMore = document.getElementById("pubs-more");
let showAllPubs = false;
const search = document.getElementById("search");
const mapSearch = document.getElementById("map-search-input");
const mapSearchStatus = document.getElementById("map-search-status");
const mapWelcome = document.querySelector(".map-welcome");
const mapSearchOverlay = document.querySelector(".map-search");
mapWelcome?.addEventListener("animationend", event => {
  if (event.animationName === "welcome-fade") mapSearchOverlay?.classList.add("is-visible");
});
const visitFilter = document.getElementById("visit-filter");
const empty = document.getElementById("empty");
const status = document.getElementById("count");
const error = document.getElementById("error");
const chart = document.getElementById("visit-chart");
const chartEmpty = document.getElementById("chart-empty");
const timelineChart = document.getElementById("timeline-chart");
const timelineEmpty = document.getElementById("timeline-empty");
const weekdayChart = document.getElementById("weekday-chart");
const weekdayEmpty = document.getElementById("weekday-empty");
const discoveryProgress = document.getElementById("discovery-progress");
const progressCount = document.getElementById("progress-count");
let pubs = [];
let visited = new Map();
let storageReadable = true;
let map;
let markers;
let markerByPubId = new Map();
let accountSave = null;
let accountActive = false;

function showError(message) { error.hidden = false; error.textContent = message; }
try {
  const current = localStorage.getItem(storageKey);
  if (current !== null) {
    const saved = JSON.parse(current);
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) throw new Error("Invalid visit data");
    if (Object.values(saved).some(dates => !Array.isArray(dates) || !dates.length ||
      dates.some(date => date !== null && typeof date !== "string"))) throw new Error("Invalid visit data");
    visited = new Map(Object.entries(saved));
  } else {
    const dated = localStorage.getItem(datedStorageKey);
    if (dated !== null) {
      const saved = JSON.parse(dated);
      if (!saved || typeof saved !== "object" || Array.isArray(saved) ||
          Object.values(saved).some(date => date !== null && typeof date !== "string")) {
        throw new Error("Invalid visit data");
      }
      visited = new Map(Object.entries(saved).map(([id, date]) => [id, [date]]));
    } else {
      const saved = JSON.parse(localStorage.getItem(legacyStorageKey) || "[]");
      if (!Array.isArray(saved)) throw new Error("Invalid visit data");
      visited = new Map(saved.map(id => [String(id), [null]]));
    }
  }
} catch (_) {
  storageReadable = false;
  showError("Saved visits are unavailable in this browser. You can still explore pubs.");
}
const browserVisits = new Map(visited);

async function saveVisits(pub, dates, reopenPopup = false) {
  const next = new Map(visited);
  if (!dates.length) next.delete(String(pub.id)); else next.set(String(pub.id), dates);
  try {
    if (!accountActive && !storageReadable) throw new Error("Saved visit data could not be read");
    if (accountActive) {
      if (!accountSave) throw new Error("Account unavailable");
      await accountSave(Object.fromEntries(next));
    } else {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(next)));
      browserVisits.clear();
      for (const [id, savedDates] of next) browserVisits.set(id, savedDates);
    }
    visited = next;
    render(reopenPopup ? pub.id : null);
  } catch (_) {
    showError("Could not save your visit. Please try again.");
    return false;
  }
  return true;
}

function today() {
  const date = new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function visitControls(pub, inPopup = false) {
  const id = String(pub.id);
  const isVisited = visited.has(id);
  const dates = visited.get(id) || [];
  const container = document.createElement("div");
  container.className = "visit-controls";
  const message = document.createElement("p");
  message.setAttribute("role", "alert");
  if (isVisited) {
    const history = document.createElement("details");
    history.className = "visit-history";
    const summary = document.createElement("summary");
    summary.textContent = `${dates.length} ${dates.length === 1 ? "visit" : "visits"} · View dates`;
    const list = document.createElement("ul");
    list.className = "visit-dates";
    dates.forEach((date, index) => {
      const item = document.createElement("li");
      const detail = document.createElement("span");
      detail.textContent = date || "Date not recorded";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-visit";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${date ? `visit on ${date}` : "undated visit"} for ${pub.name}`);
      remove.addEventListener("click", async () => {
        const remaining = dates.filter((_, position) => position !== index);
        if (!await saveVisits(pub, remaining, inPopup)) message.textContent = "Could not remove your visit.";
      });
      item.append(detail, remove);
      list.append(item);
    });
    history.append(summary, list);
    container.append(history);
  }
  const label = document.createElement("label");
  label.textContent = "Date visited";
  const input = document.createElement("input");
  input.type = "date";
  input.value = today();
  input.max = today();
  input.required = true;
  input.setAttribute("aria-label", `Date visited for ${pub.name}`);
  label.append(input);
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = isVisited ? "Add visit" : "Mark as visited";
  button.setAttribute("aria-expanded", "false");
  const dateForm = document.createElement("div");
  dateForm.className = "visit-date-form";
  dateForm.hidden = true;
  const save = document.createElement("button");
  save.type = "button";
  save.textContent = "Save visit";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "remove-visit";
  cancel.textContent = "Cancel";
  button.addEventListener("click", () => {
    button.hidden = true;
    button.setAttribute("aria-expanded", "true");
    dateForm.hidden = false;
    input.focus();
  });
  cancel.addEventListener("click", () => {
    dateForm.hidden = true;
    button.hidden = false;
    button.setAttribute("aria-expanded", "false");
    button.focus();
  });
  save.addEventListener("click", async () => {
    if (!input.reportValidity()) return;
    if (!await saveVisits(pub, [...dates, input.value], inPopup)) message.textContent = "Could not save your visit.";
  });
  dateForm.append(label, save, cancel);
  container.append(button, dateForm);
  container.append(message);
  return {container, button};
}

function drawChart(target, emptyMessage, entries) {
  target.replaceChildren();
  emptyMessage.hidden = entries.length > 0;
  if (!entries.length) return;
  const max = Math.max(...entries.map(entry => entry.count));
  for (const [index, {label, count}] of entries.entries()) {
    const row = document.createElement("li");
    const name = document.createElement("span");
    name.className = "chart-name";
    name.textContent = label;
    const bar = document.createElement("span");
    bar.className = "chart-bar";
    bar.style.height = `${count / max * 100}%`;
    bar.style.setProperty("--bar-delay", `${Math.min(index, 12) * 45}ms`);
    bar.setAttribute("aria-hidden", "true");
    const track = document.createElement("span");
    track.className = "chart-track";
    track.append(bar);
    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = `${count} ${count === 1 ? "visit" : "visits"}`;
    row.append(name, track, value);
    target.append(row);
  }
}

function renderChart() {
  const entries = pubs.filter(pub => visited.has(String(pub.id)))
    .map(pub => ({label: pub.name, count: visited.get(String(pub.id)).length}))
    .sort((a, b) => b.count - a.count ||
      a.label.replace(/^the\s+/i, "").localeCompare(b.label.replace(/^the\s+/i, ""), "en", {sensitivity: "base"}) ||
      a.label.localeCompare(b.label, "en", {sensitivity: "base"}));
  drawChart(chart, chartEmpty, entries);
  const discovered = entries.length;
  discoveryProgress.max = Math.max(1, pubs.length);
  discoveryProgress.value = discovered;
  progressCount.textContent = `${discovered} of ${pubs.length} pubs visited · ${pubs.length ? Math.round(discovered / pubs.length * 100) : 0}%`;

  const months = new Map();
  const weekdays = Array(7).fill(0);
  let datedVisits = 0;
  for (const pub of pubs) {
    for (const date of visited.get(String(pub.id)) || []) {
      if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      const day = new Date(`${date}T00:00:00Z`).getUTCDay();
      if (Number.isNaN(day)) continue;
      weekdays[(day + 6) % 7]++;
      datedVisits++;
      const month = date.slice(0, 7);
      months.set(month, (months.get(month) || 0) + 1);
    }
  }
  const timeline = [...months.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([month, count]) => ({
    label: new Intl.DateTimeFormat("en-GB", {month: "long", year: "numeric", timeZone: "UTC"})
      .format(new Date(`${month}-01T00:00:00Z`)),
    count
  }));
  drawChart(timelineChart, timelineEmpty, timeline);
  drawChart(weekdayChart, weekdayEmpty, datedVisits
    ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((label, index) => ({label, count: weekdays[index]}))
    : []);
}

function render(openPubId = null, focusMap = false) {
  const query = search.value.trim().toLowerCase();
  const filtered = pubs.filter(pub =>
    (visitFilter.value === "all" || (visitFilter.value === "visited") === visited.has(String(pub.id))) &&
    [pub.name, pub.road, pub.location, pub.sponsor].join(" ").toLowerCase().includes(query)
  ).sort((a, b) => a.name.replace(/^the\s+/i, "").localeCompare(b.name.replace(/^the\s+/i, ""), "en", {sensitivity: "base"})
    || a.name.localeCompare(b.name, "en", {sensitivity: "base"}) || a.id - b.id);
  status.textContent = `${filtered.length} ${filtered.length === 1 ? "pub" : "pubs"} · ${visited.size} visited`;
  empty.hidden = filtered.length > 0;
  empty.textContent = visitFilter.value === "visited" && visited.size === 0
    ? "You haven't marked any pubs as visited yet. Choose all pubs to explore."
    : "No pubs match your search and filter.";
  renderChart();
  pubList.replaceChildren();
  if (markers) markers.clearLayers();
  markerByPubId = new Map();
  for (const pub of filtered) {
    const card = document.createElement("article"); card.className = "pub";
    const heading = document.createElement("h3"); heading.textContent = pub.name;
    const address = document.createElement("p"); address.textContent = [pub.road, pub.location].filter(Boolean).join(", ");
    const isVisited = visited.has(String(pub.id));
    const controls = visitControls(pub);
    card.append(heading, address, controls.container); pubList.append(card);
    if (markers) {
      const popup = document.createElement("div");
      popup.className = "map-popup";
      const label = document.createElement("strong"); label.textContent = pub.name;
      const popupControls = visitControls(pub, true);
      popup.append(label, popupControls.container);
      const options = {
        title: `${pub.name}${isVisited ? " — visited" : " — not marked visited"}`,
        icon: L.divIcon({className: "map-marker", html: `<span class="pin ${isVisited ? "pin-visited" : "pin-unvisited"}" aria-hidden="true"></span>`,
          iconSize: [30, 40], iconAnchor: [15, 37], popupAnchor: [0, -35]})
      };
      const marker = L.marker([pub.latitude, pub.longitude], options).addTo(markers).bindPopup(popup);
      markerByPubId.set(pub.id, marker);
      if (pub.id === openPubId) {
        marker.openPopup();
        popupControls.button.focus();
      }
    }
  }
  if (focusMap && markers) {
    mapSearchStatus.textContent = search.value.trim()
      ? `${filtered.length} ${filtered.length === 1 ? "pub" : "pubs"} found`
      : "";
    if (filtered.length === 1) {
      const marker = markerByPubId.get(filtered[0].id);
      map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 16));
      marker.openPopup();
    } else if (filtered.length > 1) {
      map.flyToBounds(filtered.map(pub => [pub.latitude, pub.longitude]), {padding: [35, 35], maxZoom: 16});
    }
  }
  updatePubRows();
}

function updatePubRows() {
  const cards = [...pubList.children];
  cards.forEach(card => { card.hidden = false; });
  if (!cards.length) { pubsMore.hidden = true; return; }
  const gap = parseFloat(getComputedStyle(pubList).columnGap) || 0;
  const visibleCount = Math.max(1, Math.floor((pubList.clientWidth + gap) / (230 + gap)));
  if (!showAllPubs) cards.slice(visibleCount).forEach(card => { card.hidden = true; });
  pubsMore.hidden = cards.length <= visibleCount;
  pubsMore.textContent = showAllPubs ? "Show fewer pubs" : "See more pubs";
  pubsMore.setAttribute("aria-expanded", String(showAllPubs));
}
pubsMore.addEventListener("click", () => {
  showAllPubs = !showAllPubs;
  updatePubRows();
});
window.addEventListener("resize", updatePubRows);

async function init() {
  if (typeof L !== "undefined") {
    map = L.map("map").setView([51.752, -1.2577], 14);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
    markers = L.layerGroup().addTo(map);
  } else { showError("The map couldn't load, but you can still use the pub list."); }
  try {
    const response = await fetch("pubs.json");
    if (!response.ok) throw new Error("Could not load pubs");
    pubs = await response.json(); render();
  } catch (_) { status.textContent = "Pubs unavailable"; showError("The pub list couldn't load. Please refresh and try again."); }
}
search.addEventListener("input", () => {
  mapSearch.value = search.value;
  render(null, true);
});
mapSearch.addEventListener("input", () => {
  search.value = mapSearch.value;
  render(null, true);
});
visitFilter.addEventListener("change", () => render(null, true));
window.publishVisits = {
  local() { return Object.fromEntries(browserVisits); },
  useAccount(visits, save) {
    accountActive = true;
    accountSave = save;
    visited = new Map(Object.entries(visits));
    render();
  },
  holdAccount() {
    accountActive = true;
    accountSave = null;
    visited = new Map();
    render();
  },
  clearBrowser() {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(datedStorageKey);
    localStorage.removeItem(legacyStorageKey);
    browserVisits.clear();
  },
  useBrowser() {
    accountActive = false;
    accountSave = null;
    visited = new Map(browserVisits);
    render();
  }
};
const visitGraphs = document.querySelector(".stats");
const graphView = document.getElementById("graph-view");
graphView.addEventListener("change", () => {
  for (const view of ["pub", "time", "progress", "weekday"]) {
    document.getElementById(`${view}-graph`).hidden = graphView.value !== view;
  }
  visitGraphs.classList.remove("animate-bars");
  void visitGraphs.offsetWidth;
  visitGraphs.classList.add("animate-bars");
});
init();
