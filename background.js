// One alarm per refreshed tab, named "refresh:<tabId>". The alarm itself is the
// state: its period is the interval, and clearing it stops the refresh.
const PREFIX = "refresh:";
// "last:<tabId>" in session storage records the latest round for the popup.
const LAST = "last:";
const record = (tabId, result) =>
  chrome.storage.session.set({ [LAST + tabId]: { result, at: Date.now() } });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith(PREFIX)) return;
  const tabId = Number(alarm.name.slice(PREFIX.length));
  try {
    const tab = await chrome.tabs.get(tabId);
    // Skip this round if you are looking at the tab and using the computer,
    // so a reload never eats something you are typing.
    if (tab.active && (await chrome.idle.queryState(60)) === "active") {
      const win = await chrome.windows.get(tab.windowId);
      if (win.focused) return record(tabId, "skipped");
    }
    await chrome.tabs.reload(tabId);
    await record(tabId, "reloaded");
  } catch {
    chrome.alarms.clear(alarm.name); // tab no longer exists
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.alarms.clear(PREFIX + tabId);
  chrome.storage.session.remove(LAST + tabId);
});

// Tab ids are reassigned after a browser restart, so old alarms could hit the
// wrong tab. Start clean; re-enable from the popup after a restart.
chrome.runtime.onStartup.addListener(() => chrome.alarms.clearAll());

// Keep the "ON" badge visible across reloads and navigations.
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info.status !== "complete") return;
  if (await chrome.alarms.get(PREFIX + tabId)) {
    chrome.action.setBadgeText({ tabId, text: "ON" });
  }
});
