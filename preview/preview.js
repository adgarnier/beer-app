const storageKey = "publish-preview-visits-v1";
const pubList = document.getElementById("pubs");
const search = document.getElementById("search");
const status = document.getElementById("count");
const error = document.getElementById("error");
let pubs = [];
let visited = new Set();
let map;
let markers;

function showError(message) { error.hidden = false; error.textContent = message; }
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(saved)) visited = new Set(saved.map(String));
} catch (_) { showError("Saved visits are unavailable in this browser. You can still explore pubs."); }

function render() {
  const query = search.value.trim().toLowerCase();
  const filtered = pubs.filter(pub => [pub.name, pub.road, pub.location, pub.sponsor].join(" ").toLowerCase().includes(query));
  status.textContent = `${filtered.length} ${filtered.length === 1 ? "pub" : "pubs"} · ${visited.size} visited`;
  pubList.replaceChildren();
  if (markers) markers.clearLayers();
  for (const pub of filtered) {
    const card = document.createElement("article"); card.className = "pub";
    const heading = document.createElement("h3"); heading.textContent = pub.name;
    const address = document.createElement("p"); address.textContent = [pub.road, pub.location].filter(Boolean).join(", ");
    const button = document.createElement("button"); button.type = "button";
    const isVisited = visited.has(String(pub.id));
    button.setAttribute("aria-pressed", String(isVisited));
    button.textContent = isVisited ? "✓ Visited · undo" : "Mark as visited";
    button.addEventListener("click", () => {
      const next = new Set(visited);
      if (next.has(String(pub.id))) next.delete(String(pub.id)); else next.add(String(pub.id));
      try { localStorage.setItem(storageKey, JSON.stringify([...next])); visited = next; render(); }
      catch (_) { showError("Could not save your visit. Check your browser's storage settings."); }
    });
    card.append(heading, address, button); pubList.append(card);
    if (markers) {
      const label = document.createElement("span"); label.textContent = pub.name + (isVisited ? " ✓" : "");
      L.marker([pub.latitude, pub.longitude]).addTo(markers).bindPopup(label);
    }
  }
}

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
search.addEventListener("input", render);
init();
