chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

const COLORS = { high: "#c62828", medium: "#ef6c00", low: "#2e7d32" };

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!sender.tab) return;
  const tabId = sender.tab.id;
  if (msg.type === "SCAN_RESULT") {
    chrome.action.setBadgeText({ tabId: tabId, text: msg.count ? String(msg.count) : "" });
    chrome.action.setBadgeBackgroundColor({ tabId: tabId, color: COLORS[msg.risk] });
  } else if (msg.type === "CLEAR") {
    chrome.action.setBadgeText({ tabId: tabId, text: "" });
  }
});
