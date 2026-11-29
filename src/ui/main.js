import { analyzePolicy } from "../ai/analyzePolicy";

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

async function getPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_TEXT" });
}

document.getElementById("scan").addEventListener("click", async () => {
  out.replaceChildren(el("p", "Reading page..."));
  let page;
  try {
    page = await getPage();
  } catch (e) {
    out.replaceChildren(el("p", "Couldn't read this page. Try reloading it."));
    return;
  }
  render(page.scan);
  const status = el("div", "Running AI analysis...", "badge");
  out.insertBefore(status, out.firstChild);
  try {
    const result = await analyzePolicy(page.text);
    render(result);
  } catch (e) {
    console.error(e);
    status.textContent = "AI unavailable - showing quick scan results.";
  }
});

const SAMPLE = "We may sell, rent, or otherwise share your personal information with advertisers and data brokers. We use device fingerprinting to track your activity across other websites. Your membership will automatically renew until cancelled. You agree to binding individual arbitration and waive your right to a class action.";

document.getElementById("ai").addEventListener("click", async () => {
  out.replaceChildren(el("p", "Running AI test..."));
  try {
    render(await analyzePolicy(SAMPLE));
  } catch (e) {
    out.replaceChildren(el("p", "AI error: " + (e && e.message ? e.message : String(e))));
    console.error(e);
  }
});
