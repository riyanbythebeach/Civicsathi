/* =========================================================
   Civic Sathi – frontend demo (HTML + CSS + Vanilla JS)
   Data lives in localStorage. The `api` object mimics the
   future Flask endpoints, so only that block needs replacing
   (with fetch calls) when the backend is ready.
   ========================================================= */
"use strict";

/* ---------- Config & helpers ---------- */
const { t, tStatus, tPriority, tCategory, getLocale } = window.CivicI18n;
const STORAGE_KEY = "civicsathi.complaints.v2";
const USERS_KEY = "civicsathi.users.v1";
const SESSION_KEY = "civicsathi.session.v1";
const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];   // statuses a municipal user can set
const FLOW = ["Submitted", "Pending", "In Progress", "Resolved"];     // normal progress steps
const flowFor = c => c.status === "Rejected" ? ["Submitted", "Pending", "Rejected"] : FLOW;
const MAX_PHOTO_MB = 5;
const ROOT = { citizen: "#citizen-app", municipal: "#municipal-app" };   // one separate shell per profile
const HOME = { citizen: "overview", municipal: "dashboard" };
const PAGES = {                                                          // pages each role is allowed to open
  citizen: { overview: "", report: "pageReport", track: "pageTrack" },
  municipal: { dashboard: "pageDashboard", manage: "pageManage" }
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const statusClass = s => s.toLowerCase().replace(/\s+/g, "-");
const idNum = c => parseInt(c.id.slice(3), 10);
const fmtDate = iso => new Date(iso).toLocaleDateString(getLocale(), { day: "2-digit", month: "short", year: "numeric" });
const iconFor = c => c.includes("Pothole") ? "🚧" : c.includes("Garbage") ? "🗑️" : c.includes("Streetlight") ? "💡" : c.includes("Water") ? "💧" : c.includes("Drainage") ? "🌊" : "📋";
const badge = s => `<span class="status ${statusClass(s)}">${esc(tStatus(s))}</span>`;
const greeting = () => { const h = new Date().getHours(); return h < 12 ? t("greetMorning") : h < 17 ? t("greetAfternoon") : t("greetEvening"); };

/* ---------- Demo accounts & sample data (DEMO ONLY: plain-text passwords) ---------- */
const DEMO_USERS = [
  { id: "U-101", role: "citizen", name: "Aarav Sharma", email: "citizen@civicsathi.in", password: "citizen123" },
  { id: "U-102", role: "citizen", name: "Priya Verma", email: "priya@civicsathi.in", password: "citizen123" },
  { id: "M-001", role: "municipal", name: "Rakesh Joshi", email: "officer@imc.gov.in", password: "officer123" }
];
const SEED = [   // id, category, area, date, status, description, owner
  ["CS-1028", "Pothole / Road damage", "Vijay Nagar, Scheme 54", "2026-11-21", "Pending", "Road surface damaged near the main crossing.", "U-101"],
  ["CS-1027", "Garbage accumulation", "Palasia Square", "2026-11-20", "In Progress", "Waste collection required near the bus stop.", "U-102"],
  ["CS-1026", "Streetlight issue", "Rau Main Road", "2026-11-19", "Resolved", "Streetlight not working near the public park.", "U-101"],
  ["CS-1025", "Water leakage", "Bhawarkua, Main Road", "2026-11-18", "Pending", "Water leaking from roadside pipe.", "U-102"],
  ["CS-1024", "Drainage / Sewage", "Annapurna Road", "2026-11-17", "In Progress", "Drainage cover needs attention.", "U-101"],
  ["CS-1023", "Garbage accumulation", "Sarafa Bazaar", "2026-11-15", "Resolved", "Overflowing dustbin near the food street.", "U-102"],
  ["CS-1022", "Pothole / Road damage", "AB Road, Geeta Bhawan", "2026-11-13", "Resolved", "Deep pothole slowing down traffic.", "U-101"],
  ["CS-1021", "Streetlight issue", "Mahalaxmi Nagar", "2026-11-10", "In Progress", "Two streetlights flicker on the inner road.", "U-102"],
  ["CS-1020", "Other", "Old Palasia", "2026-11-08", "Rejected", "Request to repaint a private boundary wall.", "U-101"]
];
const NOTES = {
  "In Progress": "Assigned to the ward maintenance team.",
  Resolved: "Work completed and verified on site.",
  Rejected: "Outside municipal jurisdiction (private property)."
};

const seedData = () => SEED.map(([id, category, area, date, status, description, citizenId]) => {
  const c = { id, category, area, description, status, lat: "", lng: "", photo: "", createdAt: date, citizenId, citizenName: DEMO_USERS.find(u => u.id === citizenId).name };
  const flow = flowFor(c);
  c.history = flow.slice(0, flow.indexOf(status) + 1).map((s, i) => ({
    status: s, at: new Date(Date.parse(date) + Math.max(i - 1, 0) * 864e5).toISOString(),
    ...(NOTES[s] ? { note: NOTES[s], by: "Municipal Authority" } : {})
  }));
  return c;
});

/* ---------- localStorage ---------- */
const readJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

const store = {
  // Complaint and user data now live in Flask memory, not browser localStorage.
  session: {
    get: () => readJSON(SESSION_KEY, null),
    set(id) { try { localStorage.setItem(SESSION_KEY, JSON.stringify(id)); } catch { /* ignore */ } },
    clear() { try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } }
  },
  reset() { [SESSION_KEY].forEach(k => { try { localStorage.removeItem(k); } catch { /* ignore */ } }); }
};

/* ---------- Flask API integration ---------- */
const isSplitLocalOrigin = location.protocol === "file:" || (["127.0.0.1", "localhost"].includes(location.hostname) && /^550\d$/.test(location.port));
const API_BASE = window.CIVIC_SATHI_API || (isSplitLocalOrigin ? "http://127.0.0.1:5000/api" : "/api");
const ASSET_BASE = API_BASE.replace(/\/api\/?$/, "");
const photoUrl = p => (!p || p.startsWith("http") || p.startsWith("data:")) ? p : `${ASSET_BASE}${p}`;
const authHeaders = () => ({ "Content-Type": "application/json", ...(store.session.get() ? { Authorization: `Bearer ${store.session.get()}` } : {}) });
async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers: { ...authHeaders(), ...(options.headers || {}) } });
  let data = {};
  try { data = await response.json(); } catch { /* non-JSON response */ }
  if (!response.ok) {
    if (response.status === 401 && !["/auth/login", "/auth/register"].includes(path)) { store.session.clear(); showAuth(); }
    throw new Error(data.message || `Request failed (${response.status}).`);
  }
  return data;
}
const api = {
  async login(role, email, password) {
    const data = await request("/auth/login", { method: "POST", body: JSON.stringify({ role, email, password }) });
    store.session.set(data.token);
    return data.user;
  },
  async register(name, email, password) {
    const data = await request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
    store.session.set(data.token);
    return data.user;
  },
  async logout() { try { await request("/auth/logout", { method: "POST" }); } finally { store.session.clear(); } },
  async currentUser() {
    if (!store.session.get()) return null;
    try { return (await request("/auth/me")).user; } catch { store.session.clear(); return null; }
  },
  async getComplaints(filters = {}) {
    const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v && v !== "All")).toString();
    return (await request(`/complaints${qs ? `?${qs}` : ""}`)).complaints;
  },
  async getComplaint(id) {
    try { return (await request(`/complaints/${encodeURIComponent(id)}`)).complaint; }
    catch (err) { if (err.message === "Complaint not found.") return null; throw err; }
  },
  async createComplaint(data) { return (await request("/complaints", { method: "POST", body: JSON.stringify(data) })).complaint; },
  async updateStatus(id, status, note = "") { return (await request(`/complaints/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ status, note }) })).complaint; },
  async updatePriority(id, priority, note = "") { return (await request(`/complaints/${encodeURIComponent(id)}/priority`, { method: "PATCH", body: JSON.stringify({ priority, note }) })).complaint; },
  async classify(text) { return request("/classify", { method: "POST", body: JSON.stringify({ text }) }); },
  async getDashboard() { const d = await request("/dashboard"); return d; },
  async resetDemo() { return request("/demo/reset", { method: "POST" }); }
};

/* ---------- UI state ---------- */
let user = null;               // logged-in demo user
let currentPage = "";          // active page id for current user
let cache = [];                // complaints visible to this user, newest first
let trackedId = null;          // complaint shown on the Track page
let trackError = "";
let photoData = "";            // resized photo (data URL) for the report form
let lastDialogComplaint = null;
let toastTimer;

function toast(msg, type = "success") {
  const tEl = $("#toast");
  tEl.textContent = msg;
  tEl.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => tEl.classList.remove("show"), 3200);
}

/* ---------- Navigation ---------- */
function showAuth() {
  user = null;
  currentPage = "";
  $("#auth-view").hidden = false;
  Object.values(ROOT).forEach(sel => { $(sel).hidden = true; });
  try { history.replaceState(null, "", "#login"); } catch { /* ignore */ }
}

function enterApp(u) {
  user = u;
  $("#auth-view").hidden = true;
  for (const [role, sel] of Object.entries(ROOT)) $(sel).hidden = role !== u.role;   // only this profile's shell is visible
  const shell = $(ROOT[u.role]);
  $(".avatar", shell).textContent = u.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  $(".user-name", shell).textContent = u.name;
  trackedId = null; trackError = ""; $("#track-input").value = "";
  go(location.hash.slice(1));
}

async function logout() {
  window.CivicMap?.stopTracking({ silent: true });
  try { await api.logout(); } catch { store.session.clear(); }
  showAuth();
  toast(t("toastLoggedOut"));
}

function updatePageTitle() {
  if (!user) return;
  const pages = PAGES[user.role], shell = $(ROOT[user.role]);
  const page = Object.hasOwn(pages, currentPage) ? currentPage : HOME[user.role];
  $(".page-title", shell).innerHTML = user.role === "citizen" && page === "overview"
    ? `${greeting()}, ${esc(user.name.split(" ")[0])} <span>✦</span>` : esc(t(pages[page]));
}

function go(page) {
  if (!user) return;
  const pages = PAGES[user.role], shell = $(ROOT[user.role]);
  if (!Object.hasOwn(pages, page)) page = HOME[user.role];   // role guard: the other profile's pages are unreachable
  currentPage = page;
  $$(".page", shell).forEach(p => p.classList.toggle("active", p.id === page));
  $$(".nav-item[data-page]", shell).forEach(n => n.classList.toggle("active", n.dataset.page === page));
  updatePageTitle();
  if (page === "report") window.CivicMap?.ensureReady();
  else window.CivicMap?.stopTracking({ silent: true });
  try { history.replaceState(null, "", "#" + page); } catch { /* file:// restrictions */ }
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openTracked(id) {
  trackedId = id; trackError = "";
  $("#track-input").value = id;
  if ($("#track").classList.contains("active")) {
    renderTrackDetail();
    $("#track-detail").scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else go("track");
}

/* ---------- Rendering ---------- */
const statusOptions = cur => STATUSES.map(s => `<option value="${esc(s)}"${s === cur ? " selected" : ""}>${esc(tStatus(s))}</option>`).join("");
const fmtStamp = iso => new Date(iso).toLocaleString(getLocale(), { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/* Shared by both profiles. `manage` (municipal only) adds the reporter and the status-update form. */
function detailHTML(c, { manage = false } = {}) {
  const flow = flowFor(c), step = flow.indexOf(c.status);
  const stamp = s => [...c.history].reverse().find(h => h.status === s)?.at;
  const steps = flow.map((s, i) => {
    const done = i < step || (i === step && c.status === "Resolved");
    const cls = s === "Rejected" ? "rejected" : done ? "done" : i === step ? "current" : "";
    const at = i <= step ? stamp(s) : null;
    return `<li class="${cls}"><span class="dot">${s === "Rejected" ? "✕" : done ? "✓" : i + 1}</span><b>${esc(tStatus(s))}</b><small>${at ? fmtDate(at) : esc(t("waiting"))}</small></li>`;
  }).join("");
  const timeline = [...c.history].reverse().map(h =>
    `<li><b>${esc(tStatus(h.status))}</b><small>${fmtStamp(h.at)}${h.by ? " · " + esc(h.by) : ""}</small>${h.note ? `<p>${esc(h.note)}</p>` : ""}</li>`).join("");
  const form = manage ? `<form class="manage-form" data-id="${esc(c.id)}"><h4>${esc(t("updateStatusHeading"))}</h4><div class="manage-row"><select name="status" aria-label="New status">${statusOptions(c.status)}</select><select name="priority" aria-label="Complaint priority">${["Low", "Medium", "High"].map(p => `<option value="${p}"${p === (c.priority || "Medium") ? " selected" : ""}>${esc(tPriority(p))}</option>`).join("")}</select><input name="note" maxlength="140" placeholder="${esc(t("remarkPlaceholder"))}" /><button class="primary-btn" type="submit">${esc(t("saveUpdate"))}</button></div></form>` : "";
  return `
    <div class="detail-head">
      <div class="issue-icon big">${iconFor(c.category)}</div>
      <div><h3>${esc(c.title || tCategory(c.category))}</h3><small>${esc(c.id)} · ${esc(t("reportedOn"))} ${fmtDate(c.createdAt)}</small></div>
      ${badge(c.status)}
    </div>
    <ol class="stepper" aria-label="Complaint progress">${steps}</ol>
    <dl class="detail-grid">
      <div><dt>${esc(t("locationField"))}</dt><dd>${esc(c.area)}</dd></div>
      <div><dt>${esc(t("priorityField"))}</dt><dd>${esc(tPriority(c.priority || "Medium"))}</dd></div>
      <div><dt>${esc(t("coordinatesField"))}</dt><dd>${c.lat && c.lng ? `${esc(c.lat)}, ${esc(c.lng)}` : esc(t("notProvided"))}</dd></div>
      ${manage ? `<div><dt>${esc(t("reportedByField"))}</dt><dd>${esc(c.citizenName)}</dd></div>` : ""}
      <div class="wide"><dt>${esc(t("descriptionField"))}</dt><dd>${esc(c.description)}</dd></div>
    </dl>
    ${c.photo ? `<img class="detail-photo" src="${esc(photoUrl(c.photo))}" alt="Photo of the reported issue">` : ""}
    <h4 class="sub-h">${esc(t("updatesAndHistory"))}</h4>
    <ul class="timeline">${timeline}</ul>
    ${form}`;
}

function renderStats(d) {
  const v = { total: d.total, pending: d.pending, progress: d.inProgress, resolved: d.resolved, rejected: d.rejected };
  if (user.role === "citizen") {
    ["total", "pending", "progress", "resolved"].forEach(k => { $(`#${k}-count`).textContent = v[k]; });
    $("#rate-note").textContent = `${d.total ? Math.round((d.resolved / d.total) * 100) : 0}%`;
    $("#total-note").textContent = d.rejected ? t("rejectedCountNote", { n: d.rejected }) : t("allYourReports");
  } else {
    Object.keys(v).forEach(k => { $(`#admin-${k}`).textContent = v[k]; });
  }
}

const recentRow = c => `<div class="complaint-row" role="button" tabindex="0" data-id="${esc(c.id)}"><div class="issue-icon">${iconFor(c.category)}</div><div class="issue-copy"><b>${esc(tCategory(c.category))}</b><small>${esc(c.id)} · ${esc(c.area)}</small></div>${badge(c.status)}</div>`;
const idCell = c => `<button class="id-link" data-id="${esc(c.id)}">${esc(c.id)}</button><span class="table-sub">${esc(tCategory(c.category))}</span>`;
const emptyRow = cols => `<tr><td colspan="${cols}">${esc(t("noMatchingComplaints"))}</td></tr>`;

function filterList({ q = "", category = "All", status = "All", location = "", priority = "All" }) {
  q = q.trim().toLowerCase(); location = location.trim().toLowerCase();
  return cache.filter(c =>
    (status === "All" || c.status === status) &&
    (category === "All" || c.category === category) &&
    (priority === "All" || (c.priority || "Medium") === priority) &&
    c.area.toLowerCase().includes(location) &&
    [c.id, c.category, c.area, c.citizenName].join(" ").toLowerCase().includes(q));
}

let tableRequestVersion = 0;
async function renderTables() {
  if (!user) return;
  const version = ++tableRequestVersion;
  let filters;
  if (user.role === "citizen") {
    filters = { q: $("#search-input").value, status: $("#status-filter").value };
  } else {
    filters = { q: $("#admin-search").value, category: $("#admin-category").value, status: $("#admin-status").value,
      location: $("#admin-location").value, priority: $("#admin-priority").value };
  }
  try {
    const rows = await api.getComplaints(filters);
    if (version !== tableRequestVersion || !user) return;
    if (user.role === "citizen") {
      $("#complaint-table").innerHTML = rows.map(c =>
        `<tr><td>${idCell(c)}</td><td>${esc(c.area)}</td><td>${fmtDate(c.createdAt)}</td><td>${badge(c.status)}</td></tr>`).join("") || emptyRow(4);
    } else {
      $("#admin-table").innerHTML = rows.map(c => `<tr><td>${idCell(c)}</td><td>${esc(c.citizenName)}</td><td>${esc(c.area)}</td><td>${fmtDate(c.createdAt)}</td><td>${badge(c.status)}</td><td>
        <select class="admin-table-select" data-id="${esc(c.id)}" aria-label="Update status of ${esc(c.id)}">${statusOptions(c.status)}</select>
        <button class="mini-btn" data-id="${esc(c.id)}">${esc(t("viewBtn"))}</button></td></tr>`).join("") || emptyRow(6);
    }
  } catch (err) { if (version === tableRequestVersion) toast(err.message, "error"); }
}

function renderTrackDetail() {
  const c = cache.find(x => x.id === trackedId);
  $("#track-detail").innerHTML = c
    ? `<article class="panel detail-card">${detailHTML(c)}</article>`
    : `<div class="panel empty-state${trackError ? " is-error" : ""}">${esc(trackError || t("trackEmptyPrompt"))}</div>`;
}

/* UI only: draws the status and category charts from data renderAll() already loaded */
const STATUS_COLORS = { Pending: "#e0a43a", "In Progress": "#8a63c4", Resolved: "#2f9d6f", Rejected: "#cf5a4e" };
function renderCharts(d) {
  const counts = { Pending: d.pending, "In Progress": d.inProgress, Resolved: d.resolved, Rejected: d.rejected };
  const legend = Object.entries(counts).map(([s, n]) => `<li><i style="background:${STATUS_COLORS[s]}"></i>${esc(tStatus(s))}<b>${n}</b></li>`).join("");
  if (user.role === "citizen") {
    $("#my-status-bar").innerHTML = Object.entries(counts).filter(([, n]) => n)
      .map(([s, n]) => `<span style="flex:${n};background:${STATUS_COLORS[s]}" title="${esc(tStatus(s))}: ${n}"></span>`).join("");
    $("#my-status-legend").innerHTML = legend;
    return;
  }
  let at = 0;
  const stops = Object.entries(counts).filter(([, n]) => n).map(([s, n]) => { const from = at; at += (n / d.total) * 100; return `${STATUS_COLORS[s]} ${from}% ${at}%`; });
  $("#status-donut").style.background = d.total ? `conic-gradient(${stops.join(",")})` : "";
  $("#donut-total").textContent = d.total;
  $("#status-legend").innerHTML = legend;
  const byCat = {};
  cache.forEach(c => { byCat[c.category] = (byCat[c.category] || 0) + 1; });
  const max = Math.max(1, ...Object.values(byCat));
  $("#category-bars").innerHTML = Object.entries(byCat).sort((a, b) => b[1] - a[1])
    .map(([c, n]) => `<div class="bar-row"><span>${esc(tCategory(c))}</span><div class="bar"><i style="width:${(n / max) * 100}%"></i></div><b>${n}</b></div>`).join("");
}

async function renderAll() {
  if (!user) return;
  const [list, dash] = await Promise.all([api.getComplaints(), api.getDashboard()]);
  if (!user) return;                                  // logged out while loading
  cache = list;
  renderStats(dash);
  if (user.role === "citizen") {
    $("#recent-list").innerHTML = dash.recent.map(recentRow).join("") || `<p class="empty-state">${esc(t("noReportsYet"))}</p>`;
    renderTrackDetail();
  } else {
    $("#attention-list").innerHTML = list.filter(c => c.status === "Pending").slice(0, 5).map(recentRow).join("") || `<p class="empty-state">${esc(t("noPendingComplaints"))}</p>`;
  }
  renderTables();
  renderCharts(dash);
}

async function openDialog(id) {                       // municipal profile only
  if (user?.role !== "municipal") return;
  const c = await api.getComplaint(id);
  if (!c) return;
  lastDialogComplaint = c;
  $("#dialog-body").innerHTML = detailHTML(c, { manage: true });
  $("#detail-dialog").showModal();
}

/* ---------- Form validation ---------- */
const inRange = (v, max) => v.trim() === "" || (Number.isFinite(Number(v)) && Math.abs(Number(v)) <= max);
const FIELD_RULES = {
  "issue-title": v => v.trim().length >= 3 ? "" : t("errTitle"),
  category: v => v ? "" : t("errCategory"),
  description: v => v.trim().length >= 10 ? "" : t("errDescription"),
  area: v => v.trim().length >= 3 ? "" : t("errArea"),
  latitude: v => inRange(v, 90) ? "" : t("errLat"),
  longitude: v => inRange(v, 180) ? "" : t("errLng")
};

function setError(el, msg) {
  const host = el.closest(".upload-box") || el;
  let note = host.nextElementSibling?.classList.contains("error-msg") ? host.nextElementSibling : null;
  if (msg && !note) {
    note = document.createElement("small");
    note.className = "error-msg";
    note.setAttribute("role", "alert");
    host.after(note);
  }
  if (note) { note.textContent = msg; note.hidden = !msg; }
  el.classList.toggle("invalid", !!msg);
}

/* ---------- Photo upload ---------- */
function makeThumbnail(file, max = 480) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.7));   // small enough for localStorage
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Unreadable image")); };
    img.src = url;
  });
}

function clearPhoto() {
  photoData = "";
  const img = $("#photo-preview");
  img.hidden = true;
  img.removeAttribute("src");
}

$("#photo").addEventListener("change", async e => {
  const input = e.target, file = input.files[0];
  clearPhoto(); setError(input, "");
  if (!file) return;
  const reject = msg => { setError(input, msg); input.value = ""; };
  if (!file.type.startsWith("image/")) return reject(t("errImageType"));
  if (file.size > MAX_PHOTO_MB * 1024 * 1024) return reject(t("errImageSize", { n: MAX_PHOTO_MB }));
  try {
    photoData = await makeThumbnail(file);
    const img = $("#photo-preview");
    img.src = photoData;
    img.hidden = false;
  } catch { reject(t("errImageRead")); }
});

/* ---------- Report form ---------- */
const form = $("#complaint-form");

["input", "change"].forEach(ev => form.addEventListener(ev, e => {
  const rule = FIELD_RULES[e.target.id];
  if (rule && e.target.classList.contains("invalid")) setError(e.target, rule(e.target.value));
}));

form.addEventListener("reset", () => {
  $$(".invalid", form).forEach(el => setError(el, ""));
  $("#ai-hint").hidden = true;
  clearPhoto();
  window.CivicMap?.reset();
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  const invalid = Object.keys(FIELD_RULES).map(id => $("#" + id)).filter(el => {
    const msg = FIELD_RULES[el.id](el.value);
    setError(el, msg);
    return msg;
  });
  if (invalid.length) { invalid[0].focus(); toast(t("errFixFields"), "error"); return; }

  const submit = $("button[type=submit]", form);
  submit.disabled = true;
  try {
    const complaint = await api.createComplaint({
      title: $("#issue-title").value.trim(),
      category: $("#category").value,
      description: $("#description").value.trim(),
      area: $("#area").value.trim(),
      lat: $("#latitude").value.trim(),
      lng: $("#longitude").value.trim(),
      photo: photoData
    });
    const photoDropped = photoData && !complaint.photo;
    form.reset();
    toast(photoDropped
      ? t("toastSubmittedNoPhoto", { id: complaint.id })
      : t("toastSubmitted", { id: complaint.id }));
    openTracked(complaint.id);
  } catch (err) {
    toast(err.message || t("errSubmitGeneric"), "error");
  } finally { submit.disabled = false; }
});

/* AI category suggestion (mock POST /api/classify) */
$("#description").addEventListener("blur", async e => {
  const { category } = await api.classify(e.target.value);
  const hint = $("#ai-hint");
  if (category && !$("#category").value) {
    hint.innerHTML = `${esc(t("aiSuggested"))} <b>${esc(tCategory(category))}</b> <button type="button" class="text-btn" data-apply="${esc(category)}">${esc(t("useThis"))}</button>`;
    hint.hidden = false;
  } else hint.hidden = true;
});
$("#ai-hint").addEventListener("click", e => {
  const btn = e.target.closest("[data-apply]");
  if (!btn) return;
  $("#category").value = btn.dataset.apply;
  setError($("#category"), "");
  $("#ai-hint").hidden = true;
});
$("#category").addEventListener("change", () => { $("#ai-hint").hidden = true; });

/* Browser geolocation + map sync */
window.CivicMap?.configure({
  notify: toast,
  clearError: el => setError(el, "")
});
$("#location-btn").addEventListener("click", () => {
  if (window.CivicMap) window.CivicMap.locateOnce();
  else toast(t("geoUnsupported"), "error");
});

/* ---------- Tracking ---------- */
$("#track-form").addEventListener("submit", async e => {
  e.preventDefault();
  let id = $("#track-input").value.trim().toUpperCase();
  const fail = msg => { trackedId = null; trackError = msg; renderTrackDetail(); toast(msg, "error"); };
  if (!id) return fail(t("errEnterTrackId"));
  if (/^\d+$/.test(id)) id = "CS-" + id;        // allow "1028" as shorthand
  const complaint = await api.getComplaint(id);
  if (!complaint) return fail(t("errNotFoundId", { id }));
  openTracked(complaint.id);
});

/* ---------- Events: navigation, lists, admin ---------- */
$$("[data-page],[data-go]").forEach(b => b.addEventListener("click", () => go(b.dataset.page || b.dataset.go)));

const recentList = $("#recent-list");
recentList.addEventListener("click", e => { const row = e.target.closest("[data-id]"); if (row) openTracked(row.dataset.id); });
recentList.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const row = e.target.closest("[data-id]");
  if (row) { e.preventDefault(); openTracked(row.dataset.id); }
});

$("#complaint-table").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if (b) openTracked(b.dataset.id); });
$("#admin-table").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if (b) openDialog(b.dataset.id); });
$("#admin-table").addEventListener("change", async e => {
  const select = e.target.closest(".admin-table-select");
  if (!select) return;
  try {
    const c = await api.updateStatus(select.dataset.id, select.value);
    toast(t("toastStatusUpdated", { id: c.id, status: tStatus(c.status) }));
  } catch (err) { toast(err.message, "error"); }
  renderAll();
});

["#search-input", "#status-filter", "#admin-search", "#admin-category", "#admin-location", "#admin-status", "#admin-priority"]
  .forEach(sel => $(sel).addEventListener("input", renderTables));

const dialog = $("#detail-dialog");
dialog.addEventListener("submit", async e => {          // status update with remark (municipal)
  const f = e.target.closest(".manage-form");
  if (!f) return;
  e.preventDefault();
  try {
    let c = await api.updateStatus(f.dataset.id, f.elements.status.value, f.elements.note.value);
    c = await api.updatePriority(f.dataset.id, f.elements.priority.value, f.elements.note.value);
    lastDialogComplaint = c;
    toast(t("toastUpdated", { id: c.id, status: tStatus(c.status) }));
    $("#dialog-body").innerHTML = detailHTML(c, { manage: true });
  } catch (err) { toast(err.message, "error"); }
  renderAll();
});
dialog.addEventListener("click", e => { if (e.target === dialog || e.target.closest(".dialog-close")) dialog.close(); });
dialog.addEventListener("close", () => { lastDialogComplaint = null; });

$("#reset-demo").addEventListener("click", () => {
  if (!confirm(t("confirmReset"))) return;
  api.resetDemo().then(() => { store.reset(); showAuth(); toast(t("toastResetDone")); }).catch(err => toast(err.message, "error"));
});

window.addEventListener("storage", e => { if (e.key === SESSION_KEY) boot(); });
setInterval(() => { if (user) renderAll().catch(err => toast(err.message, "error")); }, 15000);

/* ---------- Login screen ---------- */
const LOGIN_COPY = {
  citizen: { titleKey: "loginCitizenTitle", subKey: "loginCitizenSub", email: "citizen@civicsathi.in", password: "citizen123", hintKey: "loginCitizenHint" },
  municipal: { titleKey: "loginMunicipalTitle", subKey: "loginMunicipalSub", email: "officer@imc.gov.in", password: "officer123", hintKey: "loginMunicipalHint" }
};
let loginRole = "citizen";

function setLoginRole(role) {
  loginRole = role;
  $$(".role-tab").forEach(tEl => { tEl.classList.toggle("active", tEl.dataset.role === role); tEl.setAttribute("aria-selected", tEl.dataset.role === role); });
  const c = LOGIN_COPY[role];
  $("#login-title").textContent = t(c.titleKey);
  $("#login-sub").textContent = t(c.subKey);
  $("#login-hint").textContent = t(c.hintKey);
  $("#login-error").hidden = true;
}

$$(".role-tab").forEach(tEl => tEl.addEventListener("click", () => setLoginRole(tEl.dataset.role)));
$("#fill-demo").addEventListener("click", () => {
  $("#login-email").value = LOGIN_COPY[loginRole].email;
  $("#login-password").value = LOGIN_COPY[loginRole].password;
});

$("#login-form").addEventListener("submit", async e => {
  e.preventDefault();
  try {
    const u = await api.login(loginRole, $("#login-email").value, $("#login-password").value);
    e.target.reset();
    try { history.replaceState(null, "", "#" + HOME[u.role]); } catch { /* ignore */ }
    enterApp(u);                                       // redirect to this profile's own dashboard
    toast(t("toastWelcome", { name: u.name }));
  } catch (err) {
    $("#login-error").textContent = err.message;
    $("#login-error").hidden = false;
  }
});

$$("[data-logout]").forEach(b => b.addEventListener("click", logout));


$("#show-register").addEventListener("click", () => { if (loginRole !== "citizen") { setLoginRole("citizen"); } $("#register-form").hidden = false; $("#login-form").hidden = true; $(".demo-box").hidden = true; $("#show-register").hidden = true; });
$("#hide-register").addEventListener("click", () => { $("#register-form").hidden = true; $("#login-form").hidden = false; $(".demo-box").hidden = false; $("#show-register").hidden = false; });
$("#register-form").addEventListener("submit", async e => {
  e.preventDefault();
  const error = $("#register-error"); error.hidden = true;
  try {
    const u = await api.register($("#register-name").value.trim(), $("#register-email").value.trim(), $("#register-password").value);
    e.target.reset(); e.target.hidden = true; $("#login-form").hidden = false; $(".demo-box").hidden = false; $("#show-register").hidden = false;
    enterApp(u); toast(t("toastWelcome", { name: u.name }));
  } catch (err) { error.textContent = err.message; error.hidden = false; }
});

/* Municipal "needs attention" list opens the complaint dialog */
const attention = $("#attention-list");
attention.addEventListener("click", e => { const r = e.target.closest("[data-id]"); if (r) openDialog(r.dataset.id); });
attention.addEventListener("keydown", e => { const r = e.target.closest("[data-id]"); if (r && e.key === "Enter") openDialog(r.dataset.id); });

/* ---------- Admin category select & Language sync ---------- */
function syncAdminCategoryOptions() {
  const sel = $("#admin-category");
  const currentVal = sel.value;
  const options = $$("#category option").slice(1)
    .map(o => `<option value="${esc(o.value)}">${esc(tCategory(o.value))}</option>`).join("");
  sel.innerHTML = `<option value="All">${esc(t("allCategories"))}</option>${options}`;
  sel.value = currentVal || "All";
}

window.CivicI18n.onChange(() => {
  setLoginRole(loginRole);
  syncAdminCategoryOptions();
  if (user) {
    updatePageTitle();
    renderAll();
    if (dialog.open && lastDialogComplaint) {
      $("#dialog-body").innerHTML = detailHTML(lastDialogComplaint, { manage: true });
    }
  }
});

/* ---------- Start ---------- */
async function boot() {
  const saved = await api.currentUser();
  saved ? enterApp(saved) : showAuth();
}

syncAdminCategoryOptions();
window.addEventListener("hashchange", () => go(location.hash.slice(1)));
setLoginRole("citizen");
boot();
