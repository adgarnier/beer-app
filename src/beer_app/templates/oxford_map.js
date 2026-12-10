const oxford = [51.7520, -1.2577];
const map = L.map("map").setView(oxford, 14);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
}).addTo(map);

const pubLayer = L.layerGroup().addTo(map);
const searchForm = document.getElementById("map-search");
const searchInput = document.getElementById("pub-search-input");
const clearSearchButton = document.getElementById("clear-search");
const searchStatus = document.getElementById("search-status");
let allPubs = [];
let visibleMarkers = new Map();

function matchesSearch(pub, query) {
  const searchable = [pub.name, pub.road, pub.location, pub.sponsor, pub.notes]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase();
  return query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    .every(term => searchable.includes(term));
}

function applySearch() {
  const query = searchInput.value.trim();
  const matches = allPubs.filter(pub => matchesSearch(pub, query));
  pubLayer.clearLayers();
  visibleMarkers = new Map();

  for (const pub of matches) {
    const marker = L.marker([pub.latitude, pub.longitude]).addTo(pubLayer)
      .bindPopup(createPopup(pub));
    visibleMarkers.set(pub.id, marker);
  }

  if (!query) {
    searchStatus.textContent = "";
    if (matches.length) {
      map.fitBounds(matches.map(pub => [pub.latitude, pub.longitude]), {
        padding: [25, 25], maxZoom: 14
      });
    } else {
      map.setView(oxford, 14);
    }
    return;
  }

  searchStatus.textContent = matches.length
    ? `${matches.length} ${matches.length === 1 ? "pub" : "pubs"} found`
    : "No pubs found";
  if (matches.length === 1) {
    const marker = visibleMarkers.get(matches[0].id);
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 16));
    marker.openPopup();
  } else if (matches.length > 1) {
    map.flyToBounds(matches.map(pub => [pub.latitude, pub.longitude]), {
      padding: [35, 35], maxZoom: 16
    });
  }
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  applySearch();
});
searchInput.addEventListener("input", applySearch);
clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  applySearch();
  searchInput.focus();
});

function createPopup(pub) {
  const popup = document.createElement("section");
  popup.className = "pub-popup";

  const heading = document.createElement("h2");
  heading.textContent = pub.name;
  popup.appendChild(heading);

  if (pub.visited) {
    const visited = document.createElement("p");
    visited.className = "visited-marker";
    const image = document.createElement("img");
    image.src = "/images/visitbadge.png";
    image.alt = "Visited";
    image.width = 24;
    image.height = 24;
    visited.appendChild(image);
    visited.appendChild(document.createTextNode(" Visited"));
    popup.appendChild(visited);
  }

  if (pub.road || pub.location) {
    const address = document.createElement("p");
    address.className = "address";
    address.textContent = [pub.road, pub.location]
      .filter(Boolean)
      .join(", ");
    popup.appendChild(address);
  }

  if (pub.sponsor) {
    const sponsor = document.createElement("p");
    sponsor.innerHTML = '<span class="field-label">Sponsor:</span> ';
    sponsor.appendChild(document.createTextNode(pub.sponsor));
    popup.appendChild(sponsor);
  }

  if (pub.notes) {
    const notes = document.createElement("p");
    notes.className = "notes";
    notes.innerHTML = '<span class="field-label">Notes:</span> ';
    notes.appendChild(document.createTextNode(pub.notes));
    popup.appendChild(notes);
  }

  const visitButton = document.createElement("button");
  visitButton.className = "visited-today-button";
  visitButton.type = "button";
  visitButton.disabled = pub.visited_today;
  visitButton.textContent = pub.visited_today ? "Visited today ✓" : "Visited today";
  visitButton.addEventListener("click", async () => {
    visitButton.disabled = true;
    visitButton.textContent = "Saving…";
    try {
      const response = await fetch(`/api/pubs/${pub.id}/visit`, { method: "POST" });
      if (!response.ok) {
        throw new Error(`Could not record visit: ${response.status}`);
      }
      pub.visited = true;
      pub.visited_today = true;
      visitButton.textContent = "Visited today ✓";
    } catch (error) {
      console.error(error);
      visitButton.disabled = false;
      visitButton.textContent = "Try again";
    }
  });
  popup.appendChild(visitButton);

  return popup;
}

let pubVersion = -1;

async function refreshPubs() {
  const response = await fetch("/api/pubs");
  if (!response.ok) {
    throw new Error(`Could not load pubs: ${response.status}`);
  }

  const payload = await response.json();
  if (payload.version === pubVersion) {
    return;
  }

  pubVersion = payload.version;
  allPubs = payload.pubs;
  applySearch();

  titleElement.textContent = `Oxford Pub Map · ${payload.pubs.length} pubs`;
}

const title = L.control({ position: "topright" });
let titleElement;
title.onAdd = () => {
  titleElement = L.DomUtil.create("div", "map-title");
  titleElement.textContent = "Oxford Pub Map · 0 pubs";
  return titleElement;
};
title.addTo(map);

async function updateMap() {
  try {
    await refreshPubs();
  } catch (error) {
    console.error(error);
    titleElement.textContent = "Oxford Pub Map · could not load pubs";
  }
}

updateMap();
window.setInterval(updateMap, 1000);
