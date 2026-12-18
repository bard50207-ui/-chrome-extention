// ===== الطبقة الحية =====
// المصدر: tools.json في نفس الريبو، بيتحدث يوميًا تلقائيًا عبر GitHub Action
// (.github/workflows/update-tools.yml) من مشاهدات ويكيبيديا لآخر 7 أيام.
const LIVE_SOURCE_URL = "https://raw.githubusercontent.com/bard50207-ui/-chrome-extention/main/tools.json";

const CACHE_KEY = "liveCache";
const LIVE_ENABLED_KEY = "liveEnabled";
const CATEGORY_KEY = "lastCategory";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

let activeCategory = "all";
let searchTerm = "";
let liveData = null;
let liveError = null;

const listEl = document.getElementById("list");
const tabsEl = document.getElementById("tabs");
const searchEl = document.getElementById("search");
const badgeEl = document.getElementById("updated-badge");
const refreshBtn = document.getElementById("refresh-btn");
const liveToggle = document.getElementById("live-toggle");
const liveStatusEl = document.getElementById("live-status");

function normalizeUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function buildMergedTools() {
  if (!liveData || !Array.isArray(liveData) || liveData.length === 0) {
    return TOOLS.map((tool, i) => ({ ...tool, rank: i + 1 }));
  }
  const byHost = new Map(TOOLS.map((t) => [normalizeUrl(t.url), t]));
  const merged = [];
  const seen = new Set();
  liveData.forEach((entry, i) => {
    const host = normalizeUrl(entry.url || "");
    if (!host || seen.has(host)) return;
    seen.add(host);
    const base = byHost.get(host);
    merged.push({
      id: base ? base.id : "live-" + host,
      name: entry.name || (base ? base.name : host),
      url: base ? base.url : entry.url,
      category: base ? base.category : "chat",
      desc: entry.desc || (base ? base.desc : ""),
      rank: i + 1
    });
  });
  TOOLS.forEach((tool) => {
    const host = normalizeUrl(tool.url);
    if (!seen.has(host)) {
      merged.push({ ...tool, rank: merged.length + 1 });
    }
  });
  return merged;
}

function render() {
  const tools = buildMergedTools();
  const term = searchTerm.trim().toLowerCase();
  const filtered = tools.filter((t) => {
    const inCategory = activeCategory === "all" || t.category === activeCategory;
    const inSearch =
      !term ||
      t.name.toLowerCase().includes(term) ||
      (t.desc || "").toLowerCase().includes(term);
    return inCategory && inSearch;
  });

  listEl.innerHTML = "";
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "لا توجد نتائج مطابقة";
    listEl.appendChild(empty);
    return;
  }

  filtered.forEach((tool) => {
    const card = document.createElement("a");
    card.className = "card";
    card.href = tool.url;
    card.target = "_blank";
    card.rel = "noopener";

    const rank = document.createElement("span");
    rank.className = "rank" + (tool.rank <= 3 ? " top" : "");
    rank.textContent = tool.rank;

    const body = document.createElement("div");
    body.className = "card-body";
    const name = document.createElement("div");
    name.className = "card-name";
    name.textContent = tool.name;
    const desc = document.createElement("div");
    desc.className = "card-desc";
    desc.textContent = tool.desc || tool.url;
    body.append(name, desc);

    card.append(rank, body);
    listEl.appendChild(card);
  });
}

function renderTabs() {
  tabsEl.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const tab = document.createElement("span");
    tab.className = "tab" + (cat.id === activeCategory ? " active" : "");
    tab.textContent = cat.label;
    tab.addEventListener("click", () => {
      activeCategory = cat.id;
      chrome.storage.local.set({ [CATEGORY_KEY]: activeCategory });
      renderTabs();
      render();
    });
    tabsEl.appendChild(tab);
  });
}

function setBadge(text, isError) {
  badgeEl.textContent = text;
  badgeEl.style.background = isError ? "rgba(242,119,122,.16)" : "";
  badgeEl.style.color = isError ? "#f2777a" : "";
}

function setLiveStatus(text, isError) {
  liveStatusEl.textContent = text;
  liveStatusEl.classList.toggle("error", Boolean(isError));
}

function formatCacheTime(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return hh + ":" + mm;
}

function validateLiveShape(data) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every((item) => item && typeof item === "object" && typeof item.url === "string")
  );
}

async function fetchLive(force) {
  if (!LIVE_SOURCE_URL) {
    setLiveStatus("لم يُحدَّد مصدر حي بعد");
    return null;
  }
  const now = Date.now();
  if (!force) {
    const cached = (await chrome.storage.local.get(CACHE_KEY))[CACHE_KEY];
    if (cached && now - cached.fetchedAt < CACHE_TTL_MS && validateLiveShape(cached.data)) {
      setLiveStatus("من الذاكرة المؤقتة " + formatCacheTime(cached.fetchedAt));
      return cached.data;
    }
  }

  const origin = new URL(LIVE_SOURCE_URL).origin + "/*";
  const already = await chrome.permissions.contains({ origins: [origin] });
  if (!already) {
    const granted = await chrome.permissions.request({ origins: [origin] });
    if (!granted) {
      setLiveStatus("تم رفض إذن الوصول للمصدر", true);
      return null;
    }
  }

  try {
    const res = await fetch(LIVE_SOURCE_URL, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (!validateLiveShape(data)) throw new Error("صيغة البيانات غير صحيحة");
    await chrome.storage.local.set({ [CACHE_KEY]: { data, fetchedAt: now } });
    setLiveStatus("تم التحديث " + formatCacheTime(now));
    return data;
  } catch (err) {
    setLiveStatus("فشل التحديث: " + err.message, true);
    return null;
  }
}

async function loadLiveIfEnabled() {
  liveData = null;
  liveError = null;
  const enabledStored = (await chrome.storage.local.get(LIVE_ENABLED_KEY))[LIVE_ENABLED_KEY];
  const enabled = enabledStored !== false;
  liveToggle.checked = enabled;
  if (!enabled) {
    setLiveStatus("");
    return;
  }
  const data = await fetchLive(false);
  if (data) {
    liveData = data;
    setBadge("تحديث حي — " + formatCacheTime(Date.now()));
  } else if (LIVE_SOURCE_URL) {
    liveError = true;
    setBadge("المصدر الحي فشل — قائمة ثابتة", true);
  }
  render();
}

searchEl.addEventListener("input", () => {
  searchTerm = searchEl.value;
  render();
});

refreshBtn.addEventListener("click", async () => {
  refreshBtn.disabled = true;
  try {
    const data = await fetchLive(true);
    if (data) {
      liveData = data;
      setBadge("تحديث حي — " + formatCacheTime(Date.now()));
      render();
    }
  } finally {
    refreshBtn.disabled = false;
  }
});

liveToggle.addEventListener("change", async () => {
  const on = liveToggle.checked;
  await chrome.storage.local.set({ [LIVE_ENABLED_KEY]: on });
  if (on) {
    await loadLiveIfEnabled();
  } else {
    liveData = null;
    setLiveStatus("");
    setBadge("قائمة ثابتة — " + LAST_UPDATED);
    render();
  }
});

(async function init() {
  const storedCat = (await chrome.storage.local.get(CATEGORY_KEY))[CATEGORY_KEY];
  activeCategory = CATEGORIES.some((c) => c.id === storedCat) ? storedCat : "all";
  renderTabs();
  render();
  setBadge("قائمة ثابتة — " + LAST_UPDATED);
  await loadLiveIfEnabled();
})();
