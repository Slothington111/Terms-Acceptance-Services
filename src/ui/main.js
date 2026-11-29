import { scanPolicy } from "./scanner.js";

const out = document.getElementById("out");

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function badgeText(ranOn) {
  if (ranOn === "on-device") return "Analyzed on-device (private)";
  if (ranOn === "cloud") return "Analyzed in the cloud";
  return "Quick scan (no AI)";
}

function render(result) {
  out.replaceChildren();
  out.appendChild(el("div", "Risk: " + result.risk.toUpperCase(), "risk risk-" + result.risk));
  out.appendChild(el("div", badgeText(result.ranOn), "badge"));
  out.appendChild(el("p", result.summary, "summary"));
  for (const f of result.flags) {
    const card = el("div", "", "flag flag-" + f.severity);
    card.appendChild(el("strong", f.label || f.category.replace(/_/g, " ")));
    card.appendChild(el("div", f.plainEnglish));
    card.appendChild(el("div", "\u201C" + f.quote + "\u201D", "quote"));
    out.appendChild(card);
  }
}

document.getElementById("scan").addEventListener("click", async () => {
  out.replaceChildren(el("p", "Reading page..."));
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const page = await chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_TEXT" });
    render(scanPolicy(page.text));
  } catch (e) {
    out.replaceChildren(el("p", "Couldn't read this page. Try reloading it."));
  }
});
