chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_PAGE_TEXT") {
    sendResponse({
      title: document.title,
      url: location.href,
      text: document.body.innerText
    });
  }
});
