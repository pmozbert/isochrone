"use strict";

const contourColorStops = [
  [215, 48, 39], [244, 109, 67], [253, 174, 97],
  [254, 224, 139], [217, 231, 210], [145, 191, 219],
];
const lightnessInput = document.getElementById("background-lightness");
const baseMapSelect = document.getElementById("base-map");
const map = L.map("map").setView([18.7883, 98.9853], 9);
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
};
let tiles = L.tileLayer(baseMaps[baseMapSelect.value].url, {
  ...baseMaps[baseMapSelect.value],
  opacity: 1 - Number(lightnessInput.value) / 100,
  crossOrigin: "anonymous",
}).addTo(map);

const form = document.getElementById("form");
const minutesInput = document.getElementById("minutes");
const locationText = document.getElementById("location");
const status = document.getElementById("status");
const legend = document.getElementById("legend");
const button = form.querySelector("button");
const saveButton = document.getElementById("save-map");
const exportStatus = document.getElementById("export-status");
const lightnessValue = document.getElementById("lightness-value");
const baseMapLoading = document.getElementById("base-map-loading");
const homeLocationButton = document.getElementById("home-location");
const setStartButton = document.getElementById("set-start");
const setFinishButton = document.getElementById("set-finish");
const createRouteButton = document.getElementById("create-route");
const routePointStatus = document.getElementById("route-point-status");
const routeHighways = document.getElementById("route-highways");
const routeTolls = document.getElementById("route-tolls");
const routeSurfaces = document.getElementById("route-surfaces");
const preferencesDialog = document.getElementById("preferences-dialog");
let origin;
let marker;
let layer;
let controller;
let finish;
let finishMarker;
let routeLayer;
let pointMode = "start";

function setMessage(element, message, problem = false) {
  element.textContent = message;
  element.classList.toggle("problem", problem);
}

document.getElementById("open-preferences").addEventListener("click", () => {
  preferencesDialog.showModal();
});
document.getElementById("close-preferences").addEventListener("click", () => {
  preferencesDialog.close();
});
preferencesDialog.addEventListener("click", (event) => {
  if (event.target === preferencesDialog) preferencesDialog.close();
});

lightnessInput.addEventListener("input", () => {
  tiles.setOpacity(1 - Number(lightnessInput.value) / 100);
  lightnessValue.textContent = `${lightnessInput.value}%`;
});

baseMapSelect.addEventListener("change", () => {
  const selected = baseMaps[baseMapSelect.value];
  const previousTiles = tiles;
  baseMapLoading.hidden = false;
  tiles = L.tileLayer(selected.url, {
    ...selected,
    opacity: 1 - Number(lightnessInput.value) / 100,
    crossOrigin: "anonymous",
  }).addTo(map);

  let switchFinished = false;
  let loadedTile = false;
  const finishSwitch = () => {
    if (switchFinished) return;
    switchFinished = true;
    map.removeLayer(previousTiles);
    baseMapLoading.hidden = true;
  };
  tiles.on("tileload", () => {
    if (loadedTile) return;
    loadedTile = true;
    finishSwitch();
  });
  tiles.on("tileerror", () => {
    if (!loadedTile) baseMapLoading.hidden = true;
  });
  const switchTimeout = window.setTimeout(() => {
    if (!switchFinished) {
      map.removeLayer(tiles);
      tiles = previousTiles;
      baseMapLoading.hidden = true;
    }
  }, 15000);
});

function clearResult() {
  if (layer) map.removeLayer(layer);
  layer = undefined;
  legend.replaceChildren();
}

function clearRoute() {
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = undefined;
  if (finishMarker) map.removeLayer(finishMarker);
  finishMarker = undefined;
  finish = undefined;
  createRouteButton.disabled = true;
  setFinishButton.disabled = !origin;
}

function selectStartingPoint(latlng, message = "Point selected. Generate isochrones to calculate.") {
  if (controller) controller.abort();
  origin = latlng;
  if (marker) marker.setLatLng(origin);
  else marker = L.marker(origin).addTo(map);
  clearRoute();
  locationText.textContent = `Start: ${origin.lat.toFixed(5)}, ${origin.lng.toFixed(5)}`;
  setFinishButton.disabled = false;
  setMessage(status, layer
    ? "Starting point changed. Existing isochrones remain; generate again to update them."
    : message);
}

map.on("click", (event) => {
  if (pointMode === "finish") {
    selectFinishPoint(event.latlng);
  } else {
    selectStartingPoint(event.latlng);
  }
});

const finishIcon = L.divIcon({
  className: "finish-marker",
  html: '<span aria-label="Route finish"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function selectFinishPoint(latlng) {
  finish = latlng;
  if (finishMarker) finishMarker.setLatLng(finish);
  else finishMarker = L.marker(finish, { icon: finishIcon }).addTo(map);
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = undefined;
  pointMode = "start";
  setStartButton.classList.remove("active");
  setFinishButton.classList.remove("active");
  routePointStatus.textContent = `Finish: ${finish.lat.toFixed(5)}, ${finish.lng.toFixed(5)}`;
  createRouteButton.disabled = false;
  setMessage(status, "Finish point selected. Create route to calculate.");
}

setStartButton.addEventListener("click", () => {
  pointMode = "start";
  setStartButton.classList.add("active");
  setFinishButton.classList.remove("active");
  routePointStatus.textContent = "Click the map to set the starting point.";
});

setFinishButton.addEventListener("click", () => {
  if (!origin) return;
  pointMode = "finish";
  setFinishButton.classList.add("active");
  setStartButton.classList.remove("active");
  routePointStatus.textContent = "Click the map to set the finish point.";
});

map.on("contextmenu", (event) => {
  event.originalEvent.preventDefault();
  const coordinates = `${event.latlng.lat.toFixed(6)}, ${event.latlng.lng.toFixed(6)}`;
  copyText(coordinates);
  if (pointMode === "finish") {
    selectFinishPoint(event.latlng);
  } else {
    selectStartingPoint(event.latlng, "Point selected.");
  }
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
  locationText.textContent = "Finding your location...";
  if (!("geolocation" in navigator)) {
    locationText.textContent = "No starting point selected.";
    setMessage(status, "Location is not supported by this browser. Click the map to select a starting point.", true);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const currentLocation = L.latLng(position.coords.latitude, position.coords.longitude);
      selectStartingPoint(currentLocation, "Current location selected. Generate isochrones to calculate.");
      map.setView(currentLocation, 12);
    },
    (error) => {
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
        : "Click the map to select a starting point.", true);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    },
  );
}

homeLocationButton.addEventListener("click", goToCurrentLocation);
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
  return {
    highwayPreference,
    tollPreference,
    auto: {
      use_highways: highwayPreference,
      use_tolls: tollPreference,
      use_roads: surface.use_roads,
      use_tracks: surface.use_tracks,
      service_penalty: surface.service_penalty,
      exclude_highways: highwayPreference === 0,
      exclude_tolls: tollPreference === 0,
      exclude_unpaved: surface.exclude_unpaved,
    },
  };
}

function formatWarnings(warnings) {
  return warnings?.map((warning) => warning.description || warning.text || JSON.stringify(warning)).join(" ");
}

createRouteButton.addEventListener("click", async () => {
  if (!origin || !finish) return;
  if (controller) controller.abort();
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = undefined;

  const routingOptions = getRoutingOptions();
  const highwayPreference = routingOptions.highwayPreference;
  const tollPreference = routingOptions.tollPreference;
  const request = new AbortController();
  controller = request;
  createRouteButton.disabled = true;
  setMessage(status, "Calculating local-road route...");
  try {
    const response = await fetch("/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: request.signal,
      body: JSON.stringify({
        locations: [
          { lat: origin.lat, lon: origin.lng },
          { lat: finish.lat, lon: finish.lng },
        ],
        costing: "auto",
        costing_options: {
          auto: routingOptions.auto,
        },
        directions_options: { units: "kilometers", language: "en-US" },
      }),
    });
    if (!response.ok) {
      const contentType = response.headers.get("content-type") || "";
      const error = contentType.includes("application/json") ? await response.json() : null;
      throw new Error(error?.error || `Routing service returned HTTP ${response.status}.`);
    }
    const result = await response.json();
    const leg = result.trip?.legs?.[0];
    if (!leg?.shape) throw new Error("The routing service did not return a route.");

    const coordinates = decodePolyline(leg.shape);
    routeLayer = L.polyline(coordinates, {
      color: "#7056a1",
      weight: 5,
      opacity: 0.9,
    }).addTo(map);
    const summary = leg.summary || {};
    const lengthKm = Number(summary.length || 0);
    const timeMinutes = Math.round(Number(summary.time || 0) / 60);
    routeLayer.bindTooltip(`${lengthKm.toFixed(1)} km · about ${timeMinutes} minutes`, {
      sticky: true,
    });
    map.fitBounds(routeLayer.getBounds(), { padding: [30, 30] });

    let message = `Route: ${lengthKm.toFixed(1)} km, about ${timeMinutes} minutes.`;
    let problem = false;
    if (highwayPreference === 0 && summary.has_highway) {
      message += " No highway-free alternative was found.";
      problem = true;
    } else if (tollPreference === 0 && summary.has_toll) {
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
      createRouteButton.disabled = false;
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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (controller) controller.abort();
  clearResult();
  if (!origin) {
    setMessage(status, "Click the map to select a starting point first.", true);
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
        denoise: 0,
      }),
    });
    if (!response.ok) {
      const contentType = response.headers.get("content-type") || "";
      const error = contentType.includes("application/json") ? await response.json() : null;
      throw new Error(error?.error || `Routing service returned HTTP ${response.status}. It may still be starting.`);
    }
    const result = await response.json();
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
    layer = L.geoJSON({ type: "FeatureCollection", features }, {
      style: (feature) => ({
        color: colors[minutes.indexOf(Number(feature.properties.contour))],
        weight: 2,
        fillOpacity: 0.24,
      }),
      onEachFeature: (feature, featureLayer) => featureLayer.bindTooltip(`${feature.properties.contour} minutes`),
    }).addTo(map);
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
  if (tiles.isLoading() || !tileImages.length ||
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
  context.save();
  context.globalAlpha = tiles.options.opacity;
  for (const item of tileImages) {
    context.drawImage(item.element, item.x, item.y, item.width, item.height);
  }
  context.restore();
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
