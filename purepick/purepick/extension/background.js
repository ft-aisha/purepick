// PurePick background service worker
// Fetches brand data from GitHub-hosted JSON, caches locally, refreshes periodically.
// No accounts, no cookies, no tracking — this is the only network call the extension makes,
// and it only ever downloads the shared brand dataset, never anything about the user.

const DATA_URL = "https://raw.githubusercontent.com/YOUR-GITHUB-USERNAME/purepick/main/data/brands.json";
const REFRESH_ALARM = "purepick-refresh";
const REFRESH_MINUTES = 360; // 6 hours

async function fetchAndCacheData() {
  try {
    const res = await fetch(DATA_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
    const json = await res.json();
    await chrome.storage.local.set({
      purepick_data: json,
      purepick_fetched_at: Date.now(),
      purepick_fetch_ok: true
    });
  } catch (err) {
    // Fail quietly and keep serving whatever is cached — never break browsing.
    await chrome.storage.local.set({ purepick_fetch_ok: false });
    console.warn("PurePick: could not refresh brand data", err);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  fetchAndCacheData();
  chrome.alarms.create(REFRESH_ALARM, { periodInMinutes: REFRESH_MINUTES });
});

chrome.runtime.onStartup.addListener(() => {
  fetchAndCacheData();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === REFRESH_ALARM) fetchAndCacheData();
});

// Serve cached data to content scripts / popup on request.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "PUREPICK_GET_DATA") {
    chrome.storage.local.get(["purepick_data", "purepick_fetched_at"], (result) => {
      sendResponse({
        data: result.purepick_data || null,
        fetchedAt: result.purepick_fetched_at || null
      });
    });
    return true; // keep the message channel open for async sendResponse
  }
});
