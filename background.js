// Same cap as the ScamEye website: very long text is cut off.
const MAX_CHARS = 2000;

// Runs once, when the extension is installed: add one item to the right-click menu.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "scameye-check",
    title: "Check with ScamEye",
    contexts: ["selection"] // show it only when text is highlighted
  });
});

// Runs each time the menu item is clicked.
chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== "scameye-check") return;

  // info.selectionText is only the text the user highlighted, nothing else on the page.
  const text = (info.selectionText || "").slice(0, MAX_CHARS);

  // Open our small window and hand it the text through the address.
  const url = chrome.runtime.getURL("popup.html") + "?text=" + encodeURIComponent(text);
  chrome.windows.create({ url: url, type: "popup", width: 440, height: 640 });
});
