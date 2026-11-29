const BANNER_COLORS = { high: "#c62828", medium: "#ef6c00", low: "#2e7d32" };

function looksLikePolicy() {
  const file = location.pathname.split("/").pop();
  const h1 = document.querySelector("h1");
  const hay = (file + " " + document.title + " " + (h1 ? h1.innerText : "")).toLowerCase();
  const textLength = document.body ? document.body.innerText.length : 0;
  return /privacy|terms|policy|cookie|data protection/.test(hay) && textLength > 1500;
}

function showBanner(result) {
  if (document.getElementById("policylens-banner")) return;
  const bar = document.createElement("div");
  bar.id = "policylens-banner";
  bar.textContent = "PolicyLens: " + result.risk.toUpperCase() + " risk \u2014 " +
    result.flags.length + " red flag(s) found in this policy. Open PolicyLens for details.   ";
  bar.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:2147483647;padding:10px 16px;" +
    "font:bold 14px system-ui,sans-serif;color:#fff;text-align:center;background:" +
    BANNER_COLORS[result.risk];
  const close = document.createElement("span");
  close.textContent = "\u2715";
  close.style.cssText = "cursor:pointer;margin-left:12px;";
  close.addEventListener("click", () => bar.remove());
  bar.appendChild(close);
  document.documentElement.appendChild(bar);
}

function runAuto() {
  if (!looksLikePolicy()) {
    chrome.runtime.sendMessage({ type: "CLEAR" });
    return;
  }
  const result = scanPolicy(document.body.innerText);
  chrome.runtime.sendMessage({ type: "SCAN_RESULT", risk: result.risk, count: result.flags.length });
  if (result.flags.length > 0 && result.risk !== "low") showBanner(result);
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_PAGE_TEXT") {
    const text = document.body.innerText;
    sendResponse({
      title: document.title,
      url: location.href,
      text: text,
      scan: scanPolicy(text)
    });
  }
});

runAuto();
