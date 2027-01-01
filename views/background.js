// Service worker: only for what must go on after the toolbar popup closes
// (focusing another window closes the popup, and stops its code).

importScripts("norless-live/windows.js");

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action !== "focusNorlessWindows") {
    return;
  }
  focusNorlessWindows().then(
    () => sendResponse({ status: 200 }),
    error => sendResponse({ status: 500, error: error.message })
  );
  return true;
});
