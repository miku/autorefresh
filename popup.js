const PREFIX = "refresh:";
const $ = (id) => document.getElementById(id);

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const name = PREFIX + tab.id;
const lastKey = "last:" + tab.id;
const time = (ms) => new Date(ms).toLocaleTimeString();

async function render() {
  const alarm = await chrome.alarms.get(name);
  const { minutes = 5 } = await chrome.storage.local.get("minutes");
  const { [lastKey]: last } = await chrome.storage.session.get(lastKey);
  $("minutes").value = alarm ? alarm.periodInMinutes : minutes;
  $("minutes").disabled = Boolean(alarm);
  $("toggle").textContent = alarm ? "Stop" : "Start";
  if (!alarm) {
    $("status").textContent = "Not refreshing this tab.";
    return;
  }
  const lines = [`Next reload at ${time(alarm.scheduledTime)}.`];
  if (last?.result === "reloaded") lines.push(`Last reloaded at ${time(last.at)}.`);
  if (last?.result === "skipped") {
    lines.push(`Skipped at ${time(last.at)}: you were using this tab.`);
  }
  $("status").textContent = lines.join("\n");
}

$("toggle").onclick = async () => {
  if (await chrome.alarms.get(name)) {
    await chrome.alarms.clear(name);
    await chrome.storage.session.remove(lastKey);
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
