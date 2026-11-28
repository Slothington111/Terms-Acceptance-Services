const out = document.getElementById("out");

document.getElementById("scan").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const page = await chrome.tabs.sendMessage(tab.id, { type: "GET_PAGE_TEXT" });
    out.textContent = "Read " + page.text.length + " characters from: " + page.title;
  } catch (e) {
    out.textContent = "Couldn't read this page. Try reloading it.";
  }
});
