// One alarm per refreshed tab, named "refresh:<tabId>". The alarm itself is the
// state: its period is the interval, and clearing it stops the refresh.
const PREFIX = "refresh:";

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith(PREFIX)) return;
  const tabId = Number(alarm.name.slice(PREFIX.length));
  try {
    const tab = await chrome.tabs.get(tabId);
    // Skip this round if you are looking at the tab and using the computer,
    // so a reload never eats something you are typing.
    if (tab.active && (await chrome.idle.queryState(60)) === "active") {
      const win = await chrome.windows.get(tab.windowId);
      if (win.focused) return;
    }
    await chrome.tabs.reload(tabId);
  } catch {
    chrome.alarms.clear(alarm.name); // tab no longer exists
  }
});

chrome.tabs.onRemoved.addListener((tabId) => chrome.alarms.clear(PREFIX + tabId));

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
