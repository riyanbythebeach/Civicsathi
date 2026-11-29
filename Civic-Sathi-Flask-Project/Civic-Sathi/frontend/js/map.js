/* =========================================================
   Civic Sathi – Interactive Issue Location Map (Leaflet + OSM)
   ========================================================= */
"use strict";

(() => {
  const DEFAULT_CENTER = [22.7196, 75.8577]; // Indore, Madhya Pradesh
  const DEFAULT_ZOOM = 13;

  const $ = sel => document.querySelector(sel);
  const i18n = () => window.CivicI18n;
  const t = (key, vars) => i18n().t(key, vars);

  let map = null;
  let pinMarker = null;
  let userMarker = null;
  let accuracyCircle = null;
  let watchId = null;
  let geocodeController = null;
  let lastGeocoded = null;
  let notifyFn = () => {};
  let clearErrorFn = () => {};

  function setStatus(text, state = "") {
    const el = $("#map-status");
    if (!el) return;
    el.textContent = text;
    el.className = `map-status${state ? " " + state : ""}`;
  }

  function formatAddress(data) {
    const a = data?.address || {};
    const landmark = a.amenity || a.building || a.shop || a.tourism || a.leisure || a.historic || a.office;
    const road = a.road || a.pedestrian || a.footway || a.path;
    const area = a.neighbourhood || a.suburb || a.quarter || a.residential || a.city_district || a.village;
    const city = a.city || a.town || a.state_district;
    const parts = [landmark, road, area, city].filter(Boolean);
    const unique = [...new Set(parts)];
    if (unique.length) return unique.slice(0, 3).join(", ");
    return (data?.display_name || "").split(",").slice(0, 3).map(s => s.trim()).filter(Boolean).join(", ");
  }

  function distanceMeters(a, b) {
    const toRad = d => (d * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function writeCoordinates(lat, lng) {
    const latEl = $("#latitude");
    const lngEl = $("#longitude");
    if (!latEl || !lngEl) return;
    latEl.value = Number(lat).toFixed(6);
    lngEl.value = Number(lng).toFixed(6);
    clearErrorFn(latEl);
    clearErrorFn(lngEl);
  }

  async function reverseGeocode(lat, lng, { force = false } = {}) {
    if (!force && lastGeocoded && distanceMeters(lastGeocoded, { lat, lng }) < 15) return;
    lastGeocoded = { lat, lng };
    if (geocodeController) geocodeController.abort();
    geocodeController = new AbortController();

    setStatus(t("mapFetchingAddress"), "is-loading");
    try {
      const lang = encodeURIComponent(i18n().getLang());
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1&accept-language=${lang}`;
      const res = await fetch(url, { signal: geocodeController.signal });
      if (!res.ok) throw new Error("Geocode HTTP error");
      const data = await res.json();
      const addr = formatAddress(data);
      if (addr) {
        const areaEl = $("#area");
        if (areaEl) {
          areaEl.value = addr;
          clearErrorFn(areaEl);
        }
        setStatus(t("mapDetectedAddress", { address: addr }));
      } else {
        setStatus(t("mapPickedCoords", { lat: Number(lat).toFixed(6), lng: Number(lng).toFixed(6) }));
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      setStatus(t("mapPickedCoords", { lat: Number(lat).toFixed(6), lng: Number(lng).toFixed(6) }));
    }
  }

  function placePin(lat, lng, { pan = false, zoom = null } = {}) {
    if (!map) return;
    const pos = [lat, lng];
    if (!pinMarker) {
      const icon = L.divIcon({
        className: "",
        html: '<div class="cs-map-pin"></div>',
        iconSize: [28, 28],
        iconAnchor: [14, 28]
      });
      pinMarker = L.marker(pos, { icon, draggable: true }).addTo(map);
      pinMarker.on("dragend", () => {
        const p = pinMarker.getLatLng();
        selectPoint(p.lat, p.lng, { pan: false, autofillAddress: true });
      });
    } else {
      pinMarker.setLatLng(pos);
    }
    if (pan) {
      if (zoom) map.setView(pos, zoom, { animate: true });
      else map.panTo(pos, { animate: true });
    }
  }

  function updateUserPositionLayer(lat, lng, accuracy) {
    if (!map) return;
    const pos = [lat, lng];
    if (!userMarker) {
      const dotIcon = L.divIcon({
        className: "",
        html: '<div class="cs-user-dot"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      userMarker = L.marker(pos, { icon: dotIcon, interactive: false }).addTo(map);
    } else {
      userMarker.setLatLng(pos);
    }
    if (Number.isFinite(accuracy)) {
      if (!accuracyCircle) {
        accuracyCircle = L.circle(pos, {
          radius: accuracy,
          color: "#2b7de9",
          weight: 1,
          fillColor: "#2b7de9",
          fillOpacity: 0.12
        }).addTo(map);
      } else {
        accuracyCircle.setLatLng(pos).setRadius(accuracy);
      }
    }
  }

  function selectPoint(lat, lng, { pan = true, zoom = null, autofillAddress = true, forceGeocode = false } = {}) {
    writeCoordinates(lat, lng);
    placePin(lat, lng, { pan, zoom });
    if (autofillAddress) {
      reverseGeocode(lat, lng, { force: forceGeocode });
    } else {
      setStatus(t("mapPickedCoords", { lat: Number(lat).toFixed(6), lng: Number(lng).toFixed(6) }));
    }
  }

  function initMap() {
    if (map) return true;
    const container = $("#report-map");
    if (!container) return false;
    if (typeof window.L === "undefined") {
      setStatus(t("mapOfflineFallback"), "is-error");
      return false;
    }

    map = L.map(container, { zoomControl: true }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    map.on("click", e => {
      stopTracking({ silent: true });
      selectPoint(e.latlng.lat, e.latlng.lng, { pan: false, autofillAddress: true, forceGeocode: true });
    });

    return true;
  }

  function ensureReady() {
    const ok = initMap();
    if (!ok || !map) return;
    requestAnimationFrame(() => {
      map.invalidateSize();
      setTimeout(() => map && map.invalidateSize(), 200);
    });
  }

  function handleGeoError(err) {
    const msg = err?.code === 1 ? t("geoDenied") : t("geoFailed");
    notifyFn(msg, "error");
    setStatus(msg, "is-error");
  }

  function locateOnce() {
    if (!navigator.geolocation) {
      notifyFn(t("geoUnsupported"), "error");
      return;
    }
    ensureReady();
    const formBtn = $("#location-btn");
    const mapBtn = $("#map-locate-btn");
    if (formBtn) { formBtn.disabled = true; formBtn.textContent = t("locatingBtn"); }
    if (mapBtn) mapBtn.disabled = true;
    setStatus(t("locatingBtn"), "is-loading");

    const done = () => {
      if (formBtn) { formBtn.disabled = false; formBtn.textContent = t("useLocationBtn"); }
      if (mapBtn) mapBtn.disabled = false;
    };

    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude, accuracy } = pos.coords;
      updateUserPositionLayer(latitude, longitude, accuracy);
      selectPoint(latitude, longitude, { pan: true, zoom: 17, autofillAddress: true, forceGeocode: true });
      notifyFn(t("geoAdded"));
      done();
    }, err => {
      handleGeoError(err);
      done();
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 });
  }

  function stopTracking({ silent = false } = {}) {
    if (watchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    const btn = $("#map-track-btn");
    if (btn) btn.setAttribute("aria-pressed", "false");
    if (!silent) setStatus(t("liveTrackOff"));
  }

  function toggleTracking() {
    if (watchId !== null) {
      stopTracking();
      return;
    }
    if (!navigator.geolocation) {
      notifyFn(t("geoUnsupported"), "error");
      return;
    }
    ensureReady();
    const btn = $("#map-track-btn");
    if (btn) btn.setAttribute("aria-pressed", "true");
    setStatus(t("liveTrackOn"), "is-loading");
    notifyFn(t("liveTrackOn"));

    let firstFix = true;
    watchId = navigator.geolocation.watchPosition(pos => {
      const { latitude, longitude, accuracy } = pos.coords;
      updateUserPositionLayer(latitude, longitude, accuracy);
      selectPoint(latitude, longitude, {
        pan: true,
        zoom: firstFix ? 17 : null,
        autofillAddress: true,
        forceGeocode: firstFix
      });
      firstFix = false;
    }, err => {
      if (err?.code === 1) {
        stopTracking({ silent: true });
        handleGeoError(err);
      } else {
        setStatus(t("geoFailed"), "is-error");
      }
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 5000 });
  }

  async function searchPlace() {
    const input = $("#map-search-input");
    const q = input?.value.trim();
    if (!q) return;
    ensureReady();
    setStatus(t("mapSearching"), "is-loading");
    try {
      const lang = encodeURIComponent(i18n().getLang());
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&viewbox=75.65,22.86,76.05,22.56&q=${encodeURIComponent(q)}&accept-language=${lang}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Search failed");
      const results = await res.json();
      if (!results.length) {
        setStatus(t("mapSearchNotFound"), "is-error");
        notifyFn(t("mapSearchNotFound"), "error");
        return;
      }
      const hit = results[0];
      const lat = parseFloat(hit.lat);
      const lng = parseFloat(hit.lon);
      writeCoordinates(lat, lng);
      placePin(lat, lng, { pan: true, zoom: 16 });
      const addr = formatAddress(hit) || q;
      const areaEl = $("#area");
      if (areaEl) {
        areaEl.value = addr;
        clearErrorFn(areaEl);
      }
      setStatus(t("mapDetectedAddress", { address: addr }));
    } catch {
      setStatus(t("mapSearchNotFound"), "is-error");
      notifyFn(t("mapSearchNotFound"), "error");
    }
  }

  function syncFromInputs() {
    const latStr = $("#latitude")?.value.trim() || "";
    const lngStr = $("#longitude")?.value.trim() || "";
    if (!latStr || !lngStr) return;
    const lat = Number(latStr);
    const lng = Number(lngStr);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return;
    ensureReady();
    placePin(lat, lng, { pan: true, zoom: 16 });
    const hasArea = Boolean($("#area")?.value.trim());
    if (!hasArea) reverseGeocode(lat, lng, { force: true });
    else setStatus(t("mapPickedCoords", { lat: lat.toFixed(6), lng: lng.toFixed(6) }));
  }

  function reset() {
    stopTracking({ silent: true });
    lastGeocoded = null;
    if (geocodeController) { geocodeController.abort(); geocodeController = null; }
    if (pinMarker && map) { map.removeLayer(pinMarker); pinMarker = null; }
    if (userMarker && map) { map.removeLayer(userMarker); userMarker = null; }
    if (accuracyCircle && map) { map.removeLayer(accuracyCircle); accuracyCircle = null; }
    if (map) map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
    const searchEl = $("#map-search-input");
    if (searchEl) searchEl.value = "";
    setStatus(t("mapHint"));
  }

  function bindEvents() {
    $("#map-locate-btn")?.addEventListener("click", locateOnce);
    $("#map-track-btn")?.addEventListener("click", toggleTracking);
    $("#map-search-btn")?.addEventListener("click", searchPlace);
    $("#map-search-input")?.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); searchPlace(); }
    });
    $("#latitude")?.addEventListener("change", syncFromInputs);
    $("#longitude")?.addEventListener("change", syncFromInputs);
  }

  bindEvents();

  window.CivicMap = {
    configure({ notify, clearError }) {
      if (notify) notifyFn = notify;
      if (clearError) clearErrorFn = clearError;
    },
    ensureReady,
    locateOnce,
    stopTracking,
    reset
  };
})();
