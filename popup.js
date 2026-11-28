const PREFIX = "refresh:";
const $ = (id) => document.getElementById(id);

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const name = PREFIX + tab.id;

async function render() {
  const alarm = await chrome.alarms.get(name);
  const { minutes = 5 } = await chrome.storage.local.get("minutes");
  $("minutes").value = alarm ? alarm.periodInMinutes : minutes;
  $("minutes").disabled = Boolean(alarm);
  $("toggle").textContent = alarm ? "Stop" : "Start";
  $("status").textContent = alarm
    ? `Next reload at ${new Date(alarm.scheduledTime).toLocaleTimeString()}`
    : "Not refreshing this tab.";
}

$("toggle").onclick = async () => {
  if (await chrome.alarms.get(name)) {
    await chrome.alarms.clear(name);
    await chrome.tabs.update(tab.id, { autoDiscardable: true });
    await chrome.action.setBadgeText({ tabId: tab.id, text: "" });
  } else {
    // Chrome won't fire alarms more often than every 30 seconds.
    const minutes = Math.max(0.5, Number($("minutes").value) || 5);
    await chrome.storage.local.set({ minutes });
    await chrome.alarms.create(name, { periodInMinutes: minutes });
    // Stop Memory Saver from unloading the tab while it is in the background.
    await chrome.tabs.update(tab.id, { autoDiscardable: false });
    await chrome.action.setBadgeText({ tabId: tab.id, text: "ON" });
  }
  render();
};

render();
