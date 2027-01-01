// =======================
// norless.com tabs and windows (toolbar popup + service worker)
// =======================
// The control page (where the service is run) and the screens' windows opened from it
// (/s/..., eg. projector, stage TV).

const NORLESS_URL = "https://norless.com/";

function isScreenUrl(url) {
  return !!url && url.startsWith(`${NORLESS_URL}s/`);
}

// The control page used last, never a screen's window.
function pickControlTab(tabs) {
  const [tab] = tabs.filter(({ url }) => !isScreenUrl(url)).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
  return tab || null;
}

function getNorlessTabs() {
  return chrome.tabs.query({ url: `${NORLESS_URL}*` });
}

async function focusTab(tab) {
  await chrome.tabs.update(tab.id, { active: true });
  const { state } = await chrome.windows.get(tab.windowId);
  // only a minimized window changes its state: a fullscreen one stays fullscreen
  await chrome.windows.update(tab.windowId, { focused: true, ...(state === "minimized" ? { state: "normal" } : {}) });
}

async function openOrFocusNorless() {
  const tab = pickControlTab(await getNorlessTabs());
  if (tab) {
    await focusTab(tab);
  } else {
    await chrome.tabs.create({ url: NORLESS_URL });
  }
}

// Brings every screen's window to the front, then goes back to the control page.
async function focusNorlessWindows() {
  const screens = (await getNorlessTabs()).filter(({ url }) => isScreenUrl(url));
  for (const tab of screens) {
    try {
      await focusTab(tab);
    } catch (error) {
      console.debug("Norless window not focused:", error.message); // closed meanwhile
    }
  }
  await openOrFocusNorless();
}
