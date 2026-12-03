"use strict";

const contourColorStops = [
  [215, 48, 39], [244, 109, 67], [253, 174, 97],
  [254, 224, 139], [217, 231, 210], [145, 191, 219],
];
const appLayout = document.querySelector("main");
const collapseSidebarButton = document.getElementById("collapse-sidebar");
const openSidebarButton = document.getElementById("open-sidebar");
const lightnessInput = document.getElementById("background-lightness");
const baseMapSelect = document.getElementById("base-map");
const map = L.map("map", { zoomControl: false }).setView([18.7883, 98.9853], 9);
L.control.zoom({ position: "topright" }).addTo(map);
function setSidebarCollapsed(collapsed) {
  appLayout.classList.toggle("sidebar-collapsed", collapsed);
  collapseSidebarButton.setAttribute("aria-expanded", String(!collapsed));
  openSidebarButton.setAttribute("aria-expanded", String(!collapsed));
  openSidebarButton.hidden = !collapsed;
}

collapseSidebarButton.addEventListener("click", () => setSidebarCollapsed(true));
openSidebarButton.addEventListener("click", () => setSidebarCollapsed(false));

const esriTransportationLayer = {
  url: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
  maxZoom: 19,
  attribution: 'Transportation &copy; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};
const esriBoundariesAndPlacesLayer = {
  url: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  maxZoom: 19,
  attribution: 'Boundaries &amp; places &copy; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, GIS user community',
};
const esriRoadsAndBoundariesLayers = [esriTransportationLayer, esriBoundariesAndPlacesLayer];
const baseMaps = {
  "osm": {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    exportAttribution: "© OpenStreetMap contributors",
    exportUrl: "openstreetmap.org/copyright",
  },
  "osm-de": {
    url: "https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png",
    subdomains: "abc",
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    exportAttribution: "© OpenStreetMap contributors",
    exportUrl: "openstreetmap.org/copyright",
  },
  "transport": {
    url: "/tiles/transport/{z}/{x}/{y}.png",
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://memomaps.de/">ÖPNVKarte</a>',
    exportAttribution: "© OpenStreetMap contributors · © ÖPNVKarte",
    exportUrl: "memomaps.de",
  },
  "mierune-color": {
    url: "https://tile.mierune.co.jp/mierune/{z}/{x}/{y}.png",
    maxZoom: 18,
    attribution: '<a href="https://mierune.co.jp">MIERUNE Inc.</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    exportAttribution: "© MIERUNE · © OpenMapTiles · © OpenStreetMap contributors",
    exportUrl: "mierune.co.jp · openmaptiles.org · openstreetmap.org/copyright",
  },
  "mierune-mono": {
    url: "https://tile.mierune.co.jp/mierune_mono/{z}/{x}/{y}.png",
    maxZoom: 18,
    attribution: '<a href="https://mierune.co.jp">MIERUNE Inc.</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    exportAttribution: "© MIERUNE · © OpenMapTiles · © OpenStreetMap contributors",
    exportUrl: "mierune.co.jp · openmaptiles.org · openstreetmap.org/copyright",
  },
  "gray": {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    maxZoom: 20,
    attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>',
    exportAttribution: "© Esri",
    exportUrl: "esri.com",
  },
  "nasa-aster": {
    url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/ASTER_GDEM_Greyscale_Shaded_Relief/default/2012-07-29/GoogleMapsCompatible_Level12/{z}/{y}/{x}.jpg",
    maxZoom: 12,
    attribution: 'Imagery &copy; <a href="https://earthdata.nasa.gov/gibs">NASA GIBS</a>',
    exportAttribution: "© NASA GIBS",
    exportUrl: "earthdata.nasa.gov/gibs",
  },
  "opentopomap": {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    subdomains: "abc",
    maxZoom: 17,
    attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
    exportAttribution: "© OpenStreetMap contributors · © OpenTopoMap",
    exportUrl: "opentopomap.org",
  },
  "satellite": {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    maxZoom: 19,
    attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>',
    exportAttribution: "© Esri",
    exportUrl: "esri.com",
  },
  "satellite-hybrid": {
    layers: [
      {
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        maxZoom: 19,
        attribution: 'Imagery &copy; <a href="https://www.esri.com/">Esri</a>',
      },
      ...esriRoadsAndBoundariesLayers,
    ],
    exportAttribution: "© Esri · HERE · Garmin · OpenStreetMap contributors · GIS user community",
    exportUrl: "server.arcgisonline.com",
  },
  "roads-boundaries": {
    layers: esriRoadsAndBoundariesLayers,
    exportAttribution: "© Esri · HERE · Garmin · OpenStreetMap contributors · GIS user community",
    exportUrl: "server.arcgisonline.com",
  },
};
function createBaseMapLayers(baseMap) {
  const opacity = 1 - Number(lightnessInput.value) / 100;
  const layerDefinitions = baseMap.layers || [baseMap];
  return layerDefinitions.map(({ url, ...options }) =>
    L.tileLayer(url, { ...options, opacity, crossOrigin: "anonymous" }));
}

let tiles = createBaseMapLayers(baseMaps[baseMapSelect.value]);
tiles.forEach((tileLayer) => tileLayer.addTo(map));
let pendingTiles = null;
let activeBaseMap = baseMapSelect.value;
let baseMapSwitchTimeout;

const form = document.getElementById("form");
const minutesInput = document.getElementById("minutes");
const contourWidthInput = document.getElementById("contour-width");
const contourWidthValue = document.getElementById("contour-width-value");
const locationText = document.getElementById("location");
const status = document.getElementById("status");
const legend = document.getElementById("legend");
const button = form.querySelector("button");
const saveButton = document.getElementById("save-map");
const exportStatus = document.getElementById("export-status");
const lightnessValue = document.getElementById("lightness-value");
const baseMapLoading = document.getElementById("base-map-loading");
const homeLocationButton = document.getElementById("home-location");
const createRouteButton = document.getElementById("create-route");
const routePointStatus = document.getElementById("route-point-status");
const routeStops = document.getElementById("route-stops");
const routeUpdateStatus = document.getElementById("route-update-status");
const routeObjective = document.getElementById("route-objective");
const routeHighways = document.getElementById("route-highways");
const routeTolls = document.getElementById("route-tolls");
const routeFerries = document.getElementById("route-ferries");
const routeLivingStreets = document.getElementById("route-living-streets");
const routeRestrictiveRoads = document.getElementById("route-restrictive-roads");
const routeSurfaces = document.getElementById("route-surfaces");
const contourGeneralizeInput = document.getElementById("contour-generalize");
const contourGeneralizeValue = document.getElementById("contour-generalize-value");
const contourDenoiseInput = document.getElementById("contour-denoise");
const contourDenoiseValue = document.getElementById("contour-denoise-value");
const preferencesDialog = document.getElementById("preferences-dialog");
let origin;
let marker;
let layer;
let controller;
let finish;
let finishMarker;
let routeLayer;
let activeMapPopup;
let routeRequest;
let routeNeedsUpdate = false;
let locationRequestId = 0;
const waypoints = [];
const maxWaypoints = 18;
let contourMaskId = 0;

function setMessage(element, message, problem = false) {
  element.textContent = message;
  element.classList.toggle("problem", problem);
}

map.on("popupopen", (event) => {
  activeMapPopup = event.popup;
});
map.on("popupclose", (event) => {
  if (activeMapPopup === event.popup) activeMapPopup = undefined;
});
function closePopupOnOutsideClick(event) {
  if (activeMapPopup && !activeMapPopup.getElement().contains(event.target)) {
    map.closePopup(activeMapPopup);
    event.preventDefault();
    event.stopPropagation();
  }
}
document.addEventListener("click", closePopupOnOutsideClick, true);
document.addEventListener("contextmenu", closePopupOnOutsideClick, true);

document.getElementById("open-preferences").addEventListener("click", () => {
  preferencesDialog.showModal();
});
document.getElementById("close-preferences").addEventListener("click", () => {
  preferencesDialog.close();
});
preferencesDialog.addEventListener("click", (event) => {
  if (event.target === preferencesDialog) preferencesDialog.close();
});

for (const preference of [
  routeObjective,
  routeHighways,
  routeTolls,
  routeFerries,
  routeLivingStreets,
  routeRestrictiveRoads,
  routeSurfaces,
]) {
  preference.addEventListener("change", () => {
    if (origin && finish && routeLayer) routeChanged();
  });
}

lightnessInput.addEventListener("input", () => {
  tiles.forEach((tileLayer) => tileLayer.setOpacity(1 - Number(lightnessInput.value) / 100));
  if (pendingTiles) {
    pendingTiles.forEach((tileLayer) => tileLayer.setOpacity(1 - Number(lightnessInput.value) / 100));
  }
  lightnessValue.textContent = `${lightnessInput.value}%`;
});

contourWidthInput.addEventListener("input", () => {
  contourWidthValue.textContent = `${contourWidthInput.value} px`;
  if (layer) layer.setStyle({ weight: Number(contourWidthInput.value) });
});

contourGeneralizeInput.addEventListener("input", () => {
  contourGeneralizeValue.textContent = `${contourGeneralizeInput.value} m`;
});

contourDenoiseInput.addEventListener("input", () => {
  contourDenoiseValue.textContent = `${Math.round(Number(contourDenoiseInput.value) * 100)}%`;
});

baseMapSelect.addEventListener("change", () => {
  const selected = baseMaps[baseMapSelect.value];
  if (pendingTiles) pendingTiles.forEach((tileLayer) => map.removeLayer(tileLayer));
  window.clearTimeout(baseMapSwitchTimeout);

  const previousTiles = tiles;
  baseMapLoading.hidden = false;
  const nextTiles = createBaseMapLayers(selected);
  pendingTiles = nextTiles;
  nextTiles.forEach((tileLayer) => tileLayer.addTo(map));

  let switchFinished = false;
  const loadedLayers = new Set();
  const finishSwitch = () => {
    if (switchFinished || pendingTiles !== nextTiles || loadedLayers.size !== nextTiles.length) return;
    switchFinished = true;
    previousTiles.forEach((tileLayer) => map.removeLayer(tileLayer));
    tiles = nextTiles;
    pendingTiles = null;
    activeBaseMap = baseMapSelect.value;
    baseMapLoading.hidden = true;
    window.clearTimeout(baseMapSwitchTimeout);
  };
  nextTiles.forEach((tileLayer) => {
    tileLayer.on("tileload", () => {
      loadedLayers.add(tileLayer);
      finishSwitch();
    });
    tileLayer.on("tileerror", () => {
      if (pendingTiles === nextTiles && loadedLayers.size !== nextTiles.length) {
        baseMapLoading.hidden = true;
      }
    });
  });
  baseMapSwitchTimeout = window.setTimeout(() => {
    if (pendingTiles === nextTiles && !switchFinished) {
      nextTiles.forEach((tileLayer) => map.removeLayer(tileLayer));
      pendingTiles = null;
      baseMapSelect.value = activeBaseMap;
      baseMapLoading.hidden = true;
    }
  }, 15000);
});

function clearResult() {
  if (layer) map.removeLayer(layer);
  layer = undefined;
  legend.replaceChildren();
}

function waypointIcon(number) {
  return L.divIcon({
    className: "waypoint-marker",
    html: `<span aria-label="Waypoint ${number}">${number}</span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function routeChanged() {
  if (routeRequest) routeRequest.abort();
  routeNeedsUpdate = true;
  const message = `Route stops changed. Click ${createRouteButton.textContent} to calculate the route.`;
  routeUpdateStatus.textContent = message;
  setMessage(status, message);
}

function updateRouteStops(points) {
  const startChanged = origin !== points[0];
  if (startChanged) {
    locationRequestId++;
    if (controller) controller.abort();
    origin = points[0];
    marker.setLatLng(origin);
    locationText.textContent = `Start: ${origin.lat.toFixed(5)}, ${origin.lng.toFixed(5)}`;
  }
  finish = points[points.length - 1];
  finishMarker.setLatLng(finish);
  while (waypoints.length > points.length - 2) {
    map.removeLayer(waypoints.pop().marker);
  }
  waypoints.forEach((waypoint, index) => {
    waypoint.latlng = points[index + 1];
    waypoint.marker.setLatLng(waypoint.latlng);
  });
  routePointStatus.textContent = `Finish: ${finish.lat.toFixed(5)}, ${finish.lng.toFixed(5)}`;
  renderRouteStops();
  routeChanged();
  if (startChanged && layer) {
    setMessage(status, `Starting point changed. Existing isochrones remain; generate again to update them. Click ${createRouteButton.textContent} to calculate the route.`);
  }
}

function moveRouteStop(from, to) {
  const points = [origin, ...waypoints.map((waypoint) => waypoint.latlng), finish];
  if (!origin || !finish || from === to || to < 0 || to >= points.length) return;
  const restoreFocus = routeStops.contains(document.activeElement);
  points.splice(to, 0, points.splice(from, 1)[0]);
  updateRouteStops(points);
  if (restoreFocus) routeStops.querySelector(`.route-stop-row[data-index="${to}"] .drag-handle`).focus();
}

function removeRouteStop(index) {
  const lastIndex = waypoints.length + 1;
  const restoreFocus = routeStops.contains(document.activeElement);
  if (!waypoints.length && (index === 0 || index === lastIndex)) {
    if (index === 0) {
      locationRequestId++;
      if (controller) controller.abort();
      origin = undefined;
      if (marker) map.removeLayer(marker);
      marker = undefined;
      locationText.textContent = "No starting point selected.";
    }
    clearRoute();
    setMessage(status, index === 0
      ? (layer ? "Start and route dismissed. Existing isochrones remain." : "Start and route dismissed.")
      : "Route and end point dismissed. Starting point is kept.");
    return;
  }
  const points = [origin, ...waypoints.map((waypoint) => waypoint.latlng), finish];
  points.splice(index, 1);
  updateRouteStops(points);
  if (restoreFocus) {
    const target = Math.min(index, points.length - 1);
    routeStops.querySelector(`.route-stop-row[data-index="${target}"] .drag-handle`).focus();
  }
}

function renderRouteStops() {
  const stops = [
    { label: "Start", point: origin },
    ...waypoints.map((waypoint, index) => {
      waypoint.marker.setIcon(waypointIcon(index + 1));
      return { label: `Waypoint ${index + 1}`, point: waypoint.latlng };
    }),
    { label: "End", point: finish },
  ];
  routeStops.replaceChildren();
  stops.forEach(({ label: stopLabel, point }, index) => {
    const item = document.createElement("li");
    item.className = "route-stop-row";
    item.dataset.index = index;
    if (index === 0) item.id = "route-start";
    if (index === stops.length - 1) item.id = "route-end";
    const label = document.createElement("span");
    label.className = "route-stop-label";
    label.textContent = point
      ? `${stopLabel}: ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`
      : `${stopLabel}: not selected`;
    item.append(label);
    if (!point) {
      routeStops.append(item);
      return;
    }
    const controls = document.createElement("span");
    controls.className = "route-stop-controls";
    const control = (text, description, action) => {
      const element = document.createElement("button");
      element.type = "button";
      element.textContent = text;
      element.setAttribute("aria-label", description);
      element.title = description;
      if (action) element.addEventListener("click", action);
      controls.append(element);
      return element;
    };
    const handle = control("\u2630", `Reorder ${stopLabel.toLowerCase()} using drag or arrow keys`);
    handle.className = "drag-handle";
    handle.disabled = !origin || !finish;
    handle.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        moveRouteStop(index, index + (event.key === "ArrowUp" ? -1 : 1));
      }
    });
    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      handle.setPointerCapture(event.pointerId);
      let targetIndex = index;
      let scrollFrame;
      let pointerPosition;
      const sidebar = routeStops.closest("aside");
      const clearHighlight = () => routeStops.querySelectorAll(".drop-target").forEach((row) => row.classList.remove("drop-target"));
      const updateTarget = ({ clientX, clientY }) => {
        const row = document.elementFromPoint(clientX, clientY)?.closest(".route-stop-row");
        const end = routeStops.querySelector("#route-end");
        const endBounds = end.getBoundingClientRect();
        const sidebarBounds = sidebar.getBoundingClientRect();
        clearHighlight();
        if (row && routeStops.contains(row)) {
          targetIndex = Number(row.dataset.index);
          row.classList.add("drop-target");
        } else if (finish && clientX >= endBounds.left && clientX <= endBounds.right &&
                   clientY >= endBounds.top && clientY <= sidebarBounds.bottom) {
          targetIndex = stops.length - 1;
          end.classList.add("drop-target");
        } else {
          targetIndex = index;
        }
      };
      const scrollWhileDragging = () => {
        scrollFrame = undefined;
        const bounds = sidebar.getBoundingClientRect();
        const { clientX, clientY } = pointerPosition;
        if (clientX < bounds.left || clientX > bounds.right || clientY < bounds.top || clientY > bounds.bottom) return;
        const direction = clientY < bounds.top + 48 ? -1 : clientY > bounds.bottom - 48 ? 1 : 0;
        if (!direction) return;
        const previousScroll = sidebar.scrollTop;
        sidebar.scrollTop += direction * 12;
        if (sidebar.scrollTop !== previousScroll) {
          updateTarget(pointerPosition);
          scrollFrame = requestAnimationFrame(scrollWhileDragging);
        }
      };
      const onMove = (moveEvent) => {
        pointerPosition = { clientX: moveEvent.clientX, clientY: moveEvent.clientY };
        updateTarget(pointerPosition);
        if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(scrollWhileDragging);
      };
      const onEnd = (endEvent) => {
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onEnd);
        handle.removeEventListener("pointercancel", onEnd);
        handle.removeEventListener("lostpointercapture", onEnd);
        if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame);
        clearHighlight();
        if (endEvent.type === "pointerup") moveRouteStop(index, targetIndex);
      };
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onEnd);
      handle.addEventListener("pointercancel", onEnd);
      handle.addEventListener("lostpointercapture", onEnd);
    });
    control("\u00d7", `Remove ${stopLabel.toLowerCase()}`, () => removeRouteStop(index));
    item.append(controls);
    routeStops.append(item);
  });
}

function clearRoute() {
  if (routeRequest) routeRequest.abort();
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = undefined;
  createRouteButton.textContent = "Create route";
  if (finishMarker) map.removeLayer(finishMarker);
  finishMarker = undefined;
  finish = undefined;
  for (const waypoint of waypoints) map.removeLayer(waypoint.marker);
  waypoints.length = 0;
  routeNeedsUpdate = false;
  routeUpdateStatus.textContent = "";
  createRouteButton.disabled = true;
  routePointStatus.textContent = origin
    ? "Start selected. Choose an end point on the map."
    : "Start at your location or select it on the map.";
  renderRouteStops();
}

function selectStartingPoint(latlng, message = "Point selected. Generate isochrones to calculate.") {
  locationRequestId++;
  if (controller) controller.abort();
  origin = latlng;
  if (marker) marker.setLatLng(origin);
  else marker = L.marker(origin).addTo(map);
  clearRoute();
  locationText.textContent = `Start: ${origin.lat.toFixed(5)}, ${origin.lng.toFixed(5)}`;
  setMessage(status, layer
    ? "Starting point changed. Existing isochrones remain; generate again to update them."
    : message);
}

map.on("click", (event) => showMapActions(event.latlng));

const finishIcon = L.divIcon({
  className: "finish-marker",
  html: '<span aria-label="Route finish"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function selectFinishPoint(latlng) {
  if (routeRequest) routeRequest.abort();
  finish = latlng;
  if (finishMarker) finishMarker.setLatLng(finish);
  else finishMarker = L.marker(finish, { icon: finishIcon }).addTo(map);
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = undefined;
  createRouteButton.textContent = "Create route";
  routePointStatus.textContent = `Finish: ${finish.lat.toFixed(5)}, ${finish.lng.toFixed(5)}`;
  createRouteButton.disabled = false;
  renderRouteStops();
  if (waypoints.length) routeChanged();
  else {
    routeNeedsUpdate = false;
    routeUpdateStatus.textContent = "";
  }
  setMessage(status, "Finish point selected. Create route to calculate.");
}

function showMapActions(latlng, selectedRoute, directionsUrl, googleWaypointsLimited = false) {
  const coordinates = `${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`;
  const content = document.createElement("div");
  content.className = "map-actions";
  const location = document.createElement("strong");
  location.textContent = coordinates;
  content.append(location);

  const addAction = (label, action, disabled = false) => {
    const actionButton = document.createElement("button");
    actionButton.type = "button";
    actionButton.textContent = label;
    actionButton.disabled = disabled;
    actionButton.addEventListener("click", action);
    content.append(actionButton);
  };
  addAction("Copy location", () => copyText(coordinates));
  if (selectedRoute) {
    const directionsLink = document.createElement("a");
    directionsLink.className = "route-link";
    directionsLink.href = directionsUrl;
    directionsLink.target = "_blank";
    directionsLink.rel = "noopener noreferrer";
    directionsLink.textContent = "Open route in Google Maps";
    content.append(directionsLink);
    const note = document.createElement("p");
    note.textContent = routeNeedsUpdate
      ? "This route is out of date. Update the route before opening it in Google Maps."
      : googleWaypointsLimited
        ? "Google Maps includes only the first three waypoints and may choose a different route."
        : "Google Maps may choose a different route.";
    content.append(note);
    addAction("Dismiss route", () => {
      if (routeLayer === selectedRoute) {
        clearRoute();
        setMessage(status, "Route and end point dismissed. Starting point is kept.");
      }
      map.closePopup();
    });
  } else {
    addAction("Set start point", () => {
      selectStartingPoint(latlng);
      map.closePopup();
    });
    addAction("Set end point", () => {
      selectFinishPoint(latlng);
      map.closePopup();
    }, !origin);
    if (routeLayer) {
      addAction("Add waypoint", () => {
        if (waypoints.length >= maxWaypoints) {
          setMessage(status, `A route can have at most ${maxWaypoints} waypoints.`, true);
          return;
        }
        const waypoint = { latlng, marker: L.marker(latlng, { icon: waypointIcon(waypoints.length + 1) }).addTo(map) };
        waypoints.push(waypoint);
        renderRouteStops();
        routeChanged();
        map.closePopup();
      });
    }
  }
  L.popup().setLatLng(latlng).setContent(content).openOn(map);
}

map.on("contextmenu", (event) => {
  event.originalEvent.preventDefault();
  const coordinates = `${event.latlng.lat.toFixed(6)}, ${event.latlng.lng.toFixed(6)}`;
  copyText(coordinates);
  L.popup()
    .setLatLng(event.latlng)
    .setContent(`<strong>${coordinates}</strong><br><a href="https://www.google.com/maps?q=${encodeURIComponent(coordinates)}" target="_blank" rel="noopener">Open in Google Maps</a>`)
    .openOn(map);
});

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    setMessage(status, "Coordinates copied.");
  } catch (error) {
    setMessage(status, `Could not copy coordinates: ${error.message}`, true);
  }
}

function goToCurrentLocation() {
  const requestId = ++locationRequestId;
  locationText.textContent = "Finding your location...";
  if (!("geolocation" in navigator)) {
    locationText.textContent = "No starting point selected.";
    setMessage(status, "Location is not supported by this browser. Click the map and choose Set start point.", true);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      if (requestId !== locationRequestId) return;
      const currentLocation = L.latLng(position.coords.latitude, position.coords.longitude);
      selectStartingPoint(currentLocation, "Current location selected. Generate isochrones to calculate.");
      map.setView(currentLocation, 12);
    },
    (error) => {
      if (requestId !== locationRequestId) return;
      locationText.textContent = origin
        ? `Start: ${origin.lat.toFixed(5)}, ${origin.lng.toFixed(5)}`
        : "No starting point selected.";
      const messages = {
        1: "Location permission denied. The previous starting point was kept.",
        2: "Current location unavailable. The previous starting point was kept.",
        3: "Location request timed out. The previous starting point was kept.",
      };
      setMessage(status, origin
        ? messages[error.code] || "The previous starting point was kept."
        : "Click the map and choose Set start point.", true);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    },
  );
}

homeLocationButton.addEventListener("click", goToCurrentLocation);
renderRouteStops();
goToCurrentLocation();

function decodePolyline(encoded, precision = 6) {
  const coordinates = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  const factor = 10 ** precision;

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const deltaLat = (result & 1) ? ~(result >> 1) : (result >> 1);
    lat += deltaLat;

    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const deltaLng = (result & 1) ? ~(result >> 1) : (result >> 1);
    lng += deltaLng;
    coordinates.push([lat / factor, lng / factor]);
  }
  return coordinates;
}

function getRoutingOptions() {
  const surfaceOptions = {
    balanced: { use_roads: 0.5, use_tracks: 0.5, service_penalty: 15, exclude_unpaved: false },
    prefer: { use_roads: 1, use_tracks: 1, service_penalty: 0, exclude_unpaved: false },
    avoid: { use_roads: 0.2, use_tracks: 0, service_penalty: 30, exclude_unpaved: true },
  };
  const surface = surfaceOptions[routeSurfaces.value];
  const highwayPreference = Number(routeHighways.value);
  const tollPreference = Number(routeTolls.value);
  const ferryPreference = Number(routeFerries.value);
  const livingStreetPreference = Number(routeLivingStreets.value);
  const avoidRestrictiveRoads = routeRestrictiveRoads.value === "avoid";
  const useDistance = routeObjective.value === "shortest"
    ? 1
    : routeObjective.value === "balanced"
      ? 0.5
      : 0;
  return {
    highwayPreference,
    tollPreference,
    auto: {
      use_highways: highwayPreference,
      use_tolls: tollPreference,
      use_ferry: ferryPreference,
      use_living_streets: livingStreetPreference,
      use_distance: useDistance,
      use_roads: surface.use_roads,
      use_tracks: surface.use_tracks,
      service_penalty: surface.service_penalty,
      exclude_highways: highwayPreference === 0,
      exclude_tolls: tollPreference === 0,
      exclude_unpaved: surface.exclude_unpaved,
      ...(avoidRestrictiveRoads ? {
        gate_penalty: 3000,
        private_access_penalty: 5000,
        destination_only_penalty: 5000,
      } : {}),
    },
  };
}

function googleMapsDirectionsUrl(start, end, coordinates, routingOptions, routeWaypoints) {
  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("origin", `${start.lat.toFixed(6)},${start.lng.toFixed(6)}`);
  url.searchParams.set("destination", `${end.lat.toFixed(6)},${end.lng.toFixed(6)}`);
  url.searchParams.set("travelmode", "driving");

  const waypoints = [];
  if (routeWaypoints.length) {
    for (const point of routeWaypoints.slice(0, 3)) {
      waypoints.push(`${point.lat.toFixed(6)},${point.lng.toFixed(6)}`);
    }
  } else {
    const distances = [0];
    for (let i = 1; i < coordinates.length; i++) {
      distances.push(distances[i - 1] + L.latLng(coordinates[i - 1]).distanceTo(L.latLng(coordinates[i])));
    }
    const waypointCount = Math.min(3, Math.max(0, coordinates.length - 2));
    let index = 1;
    for (let i = 1; i <= waypointCount; i++) {
      const target = distances[distances.length - 1] * i / (waypointCount + 1);
      while (index < coordinates.length - 2 && distances[index] < target) index++;
      const point = coordinates[index].map((value) => value.toFixed(6)).join(",");
      if (!waypoints.includes(point)) waypoints.push(point);
    }
  }
  if (waypoints.length) url.searchParams.set("waypoints", waypoints.join("|"));

  const avoid = [];
  if (routingOptions.highwayPreference === 0) avoid.push("highways");
  if (routingOptions.tollPreference === 0) avoid.push("tolls");
  if (avoid.length) url.searchParams.set("avoid", avoid.join(","));
  return url.href;
}

function formatWarnings(warnings) {
  return warnings?.map((warning) => warning.description || warning.text || JSON.stringify(warning)).join(" ");
}

createRouteButton.addEventListener("click", async () => {
  if (!origin || !finish) return;
  if (controller) controller.abort();

  const routingOptions = getRoutingOptions();
  const highwayPreference = routingOptions.highwayPreference;
  const tollPreference = routingOptions.tollPreference;
  const routeOrigin = origin;
  const routeFinish = finish;
  const routeWaypoints = waypoints.map((waypoint) => waypoint.latlng);
  const request = new AbortController();
  controller = request;
  routeRequest = request;
  createRouteButton.disabled = true;
  setMessage(status, "Calculating local-road route...");
  try {
    const response = await fetch("/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: request.signal,
      body: JSON.stringify({
        locations: [routeOrigin, ...routeWaypoints, routeFinish]
          .map((point) => ({ lat: point.lat, lon: point.lng })),
        costing: "auto",
        costing_options: {
          auto: routingOptions.auto,
        },
        directions_options: { units: "kilometers", language: "en-US" },
      }),
    });
    if (request.signal.aborted) return;
    if (!response.ok) {
      const contentType = response.headers.get("content-type") || "";
      const error = contentType.includes("application/json") ? await response.json() : null;
      throw new Error(error?.error || `Routing service returned HTTP ${response.status}.`);
    }
    const result = await response.json();
    if (request.signal.aborted) return;
    const legs = result.trip?.legs;
    if (!Array.isArray(legs) || legs.length !== routeWaypoints.length + 1 || legs.some((leg) => !leg.shape)) {
      throw new Error("The routing service did not return every route leg.");
    }

    const coordinates = legs.flatMap((leg) => decodePolyline(leg.shape));
    const routeHitArea = L.polyline(coordinates, {
      weight: 24,
      opacity: 0,
      bubblingMouseEvents: false,
    });
    const routeLine = L.polyline(coordinates, {
      color: "#7056a1",
      weight: 5,
      opacity: 0.9,
      bubblingMouseEvents: false,
    });
    if (routeLayer) map.removeLayer(routeLayer);
    routeLayer = L.featureGroup([routeHitArea, routeLine]).addTo(map);
    createRouteButton.textContent = "Update route";
    const selectedRoute = routeLayer;
    const directionsUrl = googleMapsDirectionsUrl(routeOrigin, routeFinish, coordinates, routingOptions, routeWaypoints);
    routeLayer.on("click", (event) =>
      showMapActions(event.latlng, selectedRoute, directionsUrl, routeWaypoints.length > 3));
    const summaries = legs.map((leg) => leg.summary || {});
    const lengthKm = summaries.reduce((total, summary) => total + Number(summary.length || 0), 0);
    const timeMinutes = Math.round(summaries.reduce((total, summary) => total + Number(summary.time || 0), 0) / 60);
    routeLayer.bindTooltip(`${lengthKm.toFixed(1)} km · about ${timeMinutes} minutes`, {
      sticky: true,
    });
    map.fitBounds(routeLayer.getBounds(), { padding: [30, 30] });

    let message = `Route: ${lengthKm.toFixed(1)} km, about ${timeMinutes} minutes.`;
    let problem = false;
    routeNeedsUpdate = false;
    routeUpdateStatus.textContent = "";
    if (highwayPreference === 0 && summaries.some((summary) => summary.has_highway)) {
      message += " No highway-free alternative was found.";
      problem = true;
    } else if (tollPreference === 0 && summaries.some((summary) => summary.has_toll)) {
      message += " No toll-free alternative was found.";
      problem = true;
    }
    const warnings = formatWarnings(result.warnings);
    if (warnings) {
      message += ` Warning: ${warnings}`;
      problem = true;
    }
    setMessage(status, message, problem);
  } catch (error) {
    if (error.name !== "AbortError") {
      setMessage(status, `Could not calculate route: ${error.message}`, true);
    }
  } finally {
    if (controller === request) {
      controller = undefined;
    }
    if (routeRequest === request) {
      routeRequest = undefined;
      createRouteButton.disabled = !origin || !finish;
    }
  }
});

function parseMinutes(text) {
  const parts = text.split(",").map((part) => part.trim());
  if (parts.length > 12 || parts.some((part) => !/^\d+$/.test(part))) {
    throw new Error("Enter 1 to 12 whole-minute values separated by commas.");
  }
  const values = parts.map(Number);
  if (values.some((value) => value < 1 || value > 500) || new Set(values).size !== values.length) {
    throw new Error("Minutes must be distinct values between 1 and 500.");
  }
  return values.sort((a, b) => a - b);
}

function contourColors(count) {
  return Array.from({ length: count }, (_, index) => {
    const position = count === 1 ? 0 : index * (contourColorStops.length - 1) / (count - 1);
    const lower = Math.floor(position);
    const upper = Math.min(lower + 1, contourColorStops.length - 1);
    const fraction = position - lower;
    const channels = contourColorStops[lower].map((value, channel) =>
      Math.round(value + (contourColorStops[upper][channel] - value) * fraction));
    return `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
  });
}

function createContourLayer(features, colors, minutes) {
  const colorFor = (feature) => colors[minutes.indexOf(Number(feature.properties.contour))];
  const fills = L.geoJSON({ type: "FeatureCollection", features }, {
    style: (feature) => ({ stroke: false, fillColor: colorFor(feature), fillOpacity: 0.24 }),
    onEachFeature: (feature, featureLayer) => featureLayer.bindTooltip(`${feature.properties.contour} minutes`),
  });
  const outlines = L.geoJSON({ type: "FeatureCollection", features }, {
    interactive: false,
    style: (feature) => ({ color: colorFor(feature), weight: Number(contourWidthInput.value), fill: false }),
  });
  const contourLayer = L.featureGroup([fills, outlines]).addTo(map);
  const paths = fills.getLayers().map((featureLayer) => ({
    element: featureLayer.getElement(),
    minutes: Number(featureLayer.feature.properties.contour),
  }));
  const svg = paths[0].element.ownerSVGElement;
  const ns = "http://www.w3.org/2000/svg";
  const defs = document.createElementNS(ns, "defs");
  svg.prepend(defs);

  paths.forEach((path) => {
    path.id = `contour-mask-shape-${++contourMaskId}`;
    path.shape = document.createElementNS(ns, "path");
    path.shape.id = path.id;
    path.shape.setAttribute("fill-rule", "evenodd");
    defs.append(path.shape);
  });
  const masks = [];
  paths.forEach((path, index) => {
    // Same-duration features also need masking where they overlap.
    const excluded = paths.filter((other, otherIndex) =>
      other.minutes < path.minutes || (other.minutes === path.minutes && otherIndex > index));
    if (!excluded.length) return;
    const mask = document.createElementNS(ns, "mask");
    mask.id = `contour-mask-${++contourMaskId}`;
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    mask.setAttribute("maskContentUnits", "userSpaceOnUse");
    const background = document.createElementNS(ns, "rect");
    background.setAttribute("fill", "white");
    mask.append(background);
    for (const other of excluded) {
      const shape = document.createElementNS(ns, "use");
      shape.setAttribute("href", `#${other.id}`);
      shape.setAttribute("fill", "black");
      mask.append(shape);
    }
    defs.append(mask);
    path.element.setAttribute("mask", `url(#${mask.id})`);
    masks.push({ mask, background });
  });

  const updateMasks = () => {
    for (const path of paths) path.shape.setAttribute("d", path.element.getAttribute("d"));
    const viewBox = svg.viewBox.baseVal;
    for (const { mask, background } of masks) {
      for (const element of [mask, background]) {
        element.setAttribute("x", viewBox.x);
        element.setAttribute("y", viewBox.y);
        element.setAttribute("width", viewBox.width);
        element.setAttribute("height", viewBox.height);
      }
    }
  };
  updateMasks();
  map.on("moveend zoomend viewreset", updateMasks);
  contourLayer.on("remove", () => {
    map.off("moveend zoomend viewreset", updateMasks);
    defs.remove();
  });
  return contourLayer;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (controller) controller.abort();
  clearResult();
  if (!origin) {
    setMessage(status, "Click the map and choose Set start point first.", true);
    return;
  }
  let minutes;
  try {
    minutes = parseMinutes(minutesInput.value);
  } catch (error) {
    setMessage(status, error.message, true);
    return;
  }
  const colors = contourColors(minutes.length);

  const request = new AbortController();
  controller = request;
  button.disabled = true;
  setMessage(status, "Calculating. Longer travel times can take a while...");
  const routingOptions = getRoutingOptions();
  try {
    const response = await fetch("/isochrone", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: request.signal,
      body: JSON.stringify({
        locations: [{ lat: origin.lat, lon: origin.lng }],
        costing: "auto",
        costing_options: { auto: routingOptions.auto },
        contours: minutes.map((time, index) => ({ time, color: colors[index].slice(1) })),
        polygons: true,
        denoise: Number(contourDenoiseInput.value),
        generalize: Number(contourGeneralizeInput.value),
      }),
    });
    if (request.signal.aborted) return;
    if (!response.ok) {
      const contentType = response.headers.get("content-type") || "";
      const error = contentType.includes("application/json") ? await response.json() : null;
      throw new Error(error?.error || `Routing service returned HTTP ${response.status}. It may still be starting.`);
    }
    const result = await response.json();
    if (request.signal.aborted) return;
    if (result.type !== "FeatureCollection" || !Array.isArray(result.features) || !result.features.length) {
      throw new Error("The routing service returned no contours for this point.");
    }
    const features = result.features.filter((feature) =>
      feature.geometry && ["Polygon", "MultiPolygon"].includes(feature.geometry.type));
    const returned = new Set(features.map((feature) => Number(feature.properties.contour)));
    if (minutes.some((time) => !returned.has(time))) {
      throw new Error("The routing service did not return every requested contour.");
    }
    features.sort((a, b) => b.properties.contour - a.properties.contour);
    layer = createContourLayer(features, colors, minutes);
    if (routeLayer) routeLayer.bringToFront();
    for (const [index, time] of minutes.entries()) {
      const item = document.createElement("div");
      item.className = "legend-item";
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.backgroundColor = colors[index];
      item.append(swatch, document.createTextNode(`${time} minutes`));
      legend.append(item);
    }
    const warnings = formatWarnings(result.warnings);
    setMessage(status, warnings ? `Done. Warning: ${warnings}` : "Done.", Boolean(warnings));
  } catch (error) {
    if (error.name !== "AbortError") {
      setMessage(status, `Could not calculate isochrones: ${error.message}`, true);
    }
  } finally {
    if (controller === request) {
      controller = undefined;
      button.disabled = false;
    }
  }
});

function visibleMapElements(selector, mapBounds) {
  return Array.from(map.getContainer().querySelectorAll(selector), (element) => {
    const bounds = element.getBoundingClientRect();
    return { element, x: bounds.left - mapBounds.left, y: bounds.top - mapBounds.top,
      width: bounds.width, height: bounds.height };
  }).filter((item) => item.width > 0 && item.height > 0 &&
    item.x < mapBounds.width && item.y < mapBounds.height &&
    item.x + item.width > 0 && item.y + item.height > 0);
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("A map image could not be loaded for export."));
    image.src = url;
  });
}

async function saveMap() {
  const mapBounds = map.getContainer().getBoundingClientRect();
  const width = Math.ceil(mapBounds.width);
  const height = Math.ceil(mapBounds.height);
  if (!width || !height) throw new Error("The map is not visible.");

  const tileImages = visibleMapElements(".leaflet-tile", mapBounds);
  if (pendingTiles || tiles.some((tileLayer) => tileLayer.isLoading()) || !tileImages.length ||
      tileImages.some(({ element }) => !element.complete || !element.naturalWidth)) {
    throw new Error("Map tiles are still loading or failed to load. Wait and try again.");
  }
  const overlays = visibleMapElements(".leaflet-overlay-pane svg", mapBounds).map((item) => {
    const svg = item.element.cloneNode(true);
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.removeAttribute("style");
    return { ...item, svg: new XMLSerializer().serializeToString(svg) };
  });
  const markers = visibleMapElements(".leaflet-shadow-pane img, .leaflet-marker-pane img", mapBounds)
    .map((item) => ({ ...item, url: item.element.currentSrc || item.element.src }));
  const routeMarkers = visibleMapElements(".leaflet-marker-pane .waypoint-marker, .leaflet-marker-pane .finish-marker", mapBounds)
    .map((item) => ({ ...item, number: item.element.classList.contains("waypoint-marker") ? item.element.textContent : "" }));
  const legendItems = Array.from(legend.querySelectorAll(".legend-item"), (item) => ({
    color: item.querySelector(".swatch").style.backgroundColor,
    text: item.textContent,
  }));

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  const outputWidth = Math.max(width, 300);
  context.font = "13px sans-serif";
  const rows = [[]];
  let rowWidth = 0;
  for (const item of legendItems) {
    const itemWidth = 26 + context.measureText(item.text).width + 14;
    if (rowWidth && rowWidth + itemWidth > outputWidth - 24) {
      rows.push([]);
      rowWidth = 0;
    }
    rows[rows.length - 1].push({ ...item, width: itemWidth });
    rowWidth += itemWidth;
  }
  const footerHeight = 54 + (legendItems.length ? rows.length * 22 : 0);
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.ceil(outputWidth * scale);
  canvas.height = Math.ceil((height + footerHeight) * scale);
  context.scale(scale, scale);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, outputWidth, height + footerHeight);

  context.save();
  context.beginPath();
  context.rect(0, 0, width, height);
  context.clip();
  for (const item of tileImages) {
    const tileLayer = tiles.find((candidate) => {
      const container = candidate.getContainer();
      return container && container.contains(item.element);
    });
    if (!tileLayer) throw new Error("A base map tile could not be matched to its layer.");
    context.globalAlpha = tileLayer.options.opacity;
    context.drawImage(item.element, item.x, item.y, item.width, item.height);
  }
  context.globalAlpha = 1;
  for (const item of overlays) {
    const url = URL.createObjectURL(new Blob([item.svg], { type: "image/svg+xml" }));
    try {
      const image = await loadImage(url);
      context.drawImage(image, item.x, item.y, item.width, item.height);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  for (const item of markers) {
    const image = await loadImage(item.url);
    context.drawImage(image, item.x, item.y, item.width, item.height);
  }
  for (const item of routeMarkers) {
    const radius = item.width / 2 - 1;
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + item.height / 2, radius, 0, 2 * Math.PI);
    context.fillStyle = item.number ? "#125b76" : "#d73027";
    context.fill();
    context.strokeStyle = "#fff";
    context.lineWidth = item.number ? 2 : 3;
    context.stroke();
    if (item.number) {
      context.fillStyle = "#fff";
      context.font = "700 13px sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(item.number, item.x + item.width / 2, item.y + item.height / 2);
    }
  }
  context.restore();

  context.fillStyle = "#172b3a";
  context.font = "13px sans-serif";
  context.textBaseline = "top";
  const selectedBaseMap = baseMaps[baseMapSelect.value];
  context.fillText(selectedBaseMap.exportAttribution, 12, height + 10);
  context.fillText(selectedBaseMap.exportUrl, 12, height + 28);
  rows.forEach((row, index) => {
    let x = 12;
    const y = height + 51 + index * 22;
    for (const item of row) {
      context.fillStyle = item.color;
      context.fillRect(x, y, 14, 14);
      context.fillStyle = "#172b3a";
      context.fillText(item.text, x + 20, y);
      x += item.width;
    }
  });

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not encode the PNG.")), "image/png");
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "driving-isochrones.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  setMessage(exportStatus, "Preparing image...");
  try {
    await saveMap();
    setMessage(exportStatus, "PNG download started.");
  } catch (error) {
    setMessage(exportStatus, `Could not save map: ${error.message}`, true);
  } finally {
    saveButton.disabled = false;
  }
});
