// =======================
// norless.com → [Project verses from bible.com] windows
// =======================
// Says hello to the Norless page, telling it the projection windows and their languages
// (toolbar popup), again whenever they change; the page answers with a "norless:live"
// message at once and on every change, and each window gets its language, or the page of
// the Norless screen picked for it, which follows what's live by itself; a reading is
// projected by bible.com (projectVerses), whose verses come back to the page as
// "norless:verse". With several Norless tabs open, only the tab focused last projects
// (never an output window opened from Norless, its opener does). The page also asks for the
// text of its readings, for Norless's own screens ("norless:get-verses" → getVerses).

const NORLESS_ACTIVE_TAB_KEY = "norlessActiveTab"; // chrome.storage.local

const norlessTabId = crypto.randomUUID();
let activeNorlessTab = null;
// window index → its language or Norless screen (see projection.js)
let windowSources = {};
let lastLive = null;
let seenLanguages = "";
// window index → what it shows ({ text, frame }, see projection.js)
let shownByWindow = {};
// the reading bible.com projected last (projectVerses), null after anything else went live
let lastReading = null;
let projectQueue = Promise.resolve();

const norlessLiveReady = Promise.all([
  settingsReady,
  chrome.storage.sync.get(NORLESS_WINDOW_LANGUAGES_KEY).then(stored => {
    windowSources = stored[NORLESS_WINDOW_LANGUAGES_KEY] || {};
  }),
  chrome.storage.local.get(NORLESS_ACTIVE_TAB_KEY).then(stored => {
    activeNorlessTab ??= stored[NORLESS_ACTIVE_TAB_KEY] || null;
  })
]);

async function sendToBibleWindow(extensionId, action, payload) {
  try {
    return await chrome.runtime.sendMessage(extensionId, { action, payload });
  } catch (error) {
    console.debug(`${extensionName} ${action} failed:`, error.message);
    return null;
  }
}

async function projectLive(live) {
  if (activeNorlessTab !== norlessTabId) {
    return;
  }
  const languages = Object.keys(live.languages || {});
  if (languages.length && languages.join() !== seenLanguages) {
    seenLanguages = languages.join();
    chrome.storage.local.set({ [NORLESS_SEEN_LANGUAGES_KEY]: languages });
  }

  const extensionId = getBibleExtensionId();
  await Promise.all(
    BIBLE_WINDOWS.map(async index => {
      const language = getWindowLanguage(index, windowSources);
      const screen = getWindowScreen(index, windowSources);
      if (!language && !screen) {
        return; // disabled: leave the window alone
      }
      const before = shownByWindow[index] || getUnknownWindowState();
      const { shown, messages } = screen ? getScreenMessages(screen, before) : getWindowMessages(live, language, before);
      shownByWindow[index] = shown;
      for (const { action, payload } of messages) {
        if (action === "updateText") {
          // The text replaces any slide page projected from the toolbar popup → un-press it there.
          chrome.storage.local.remove("activeSlideId");
        }
        const response = await sendToBibleWindow(extensionId, action, { ...payload, index });
        if (screen && response?.status !== 200) {
          // eg. the window is disabled in the bible.com extension: try again at the next change
          console.debug(`${extensionName} window ${index} doesn't show the Norless screen:`, response?.error);
          delete shownByWindow[index];
        }
      }
    })
  );

  // A reading: bible.com opens and projects its verses (the windows' text is left to it, see above).
  const indexes = BIBLE_WINDOWS.filter(index => getWindowLanguage(index, windowSources));
  const { last, payload } = getReadingRequest(live, lastReading, indexes);
  lastReading = last;
  if (payload) {
    const response = await sendToBibleWindow(extensionId, "projectVerses", payload);
    if (response && response.status !== 200) {
      console.debug(`${extensionName} projectVerses failed:`, payload.reference, response.error);
    }
  }
}

// One at a time, in order (a page's removal must reach a window before the next text).
function queueProjection(live) {
  projectQueue = projectQueue
    .then(() => norlessLiveReady)
    .then(() => projectLive(live))
    .catch(error => console.debug("Norless projection failed:", error));
}

// These windows may show anything now (eg. another language picked): send theirs again.
function reprojectWindows(indexes) {
  indexes.forEach(index => delete shownByWindow[index]);
  if (lastLive && indexes.length) {
    queueProjection(lastLive);
  }
}

// Another tab projected: send all again.
function reproject() {
  lastReading = null;
  reprojectWindows(BIBLE_WINDOWS);
}

// A slide page projected from the toolbar popup is gone: the Norless screens it covered come back.
function restoreScreens() {
  reprojectWindows(BIBLE_WINDOWS.filter(index => getWindowScreen(index, windowSources)));
}

/**
 * bible.com projected (or cleared) verses in a window that shows a Norless screen, replacing its page.
 * For a reading live in Norless the screen comes back at once, since it shows the reading itself;
 * verses picked on bible.com stay until they are cleared or something else goes live.
 * @return {Boolean} whether the page should hear of it
 */
function onVerseOverScreen({ index, reference }) {
  const isReading = !!lastLive && !lastLive.blank && lastLive.kind === "reading";
  if (reference && !isReading) {
    delete shownByWindow[index];
    return true;
  }
  reprojectWindows([index]);
  return !reference;
}

// =======================
// The tab focused last projects
// =======================
function isOpenedByNorless() {
  try {
    const { opener } = window;
    return !!opener && !opener.closed && opener.location.origin === location.origin;
  } catch {
    return false; // opened by another site
  }
}

function claimProjection() {
  if (!canClaimProjection(location.pathname, isOpenedByNorless())) {
    return;
  }
  chrome.storage.local.set({
    [NORLESS_ACTIVE_TAB_KEY]: norlessTabId
  });
}

window.addEventListener("focus", claimProjection);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    claimProjection();
  }
});
if (document.visibilityState === "visible") {
  claimProjection();
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[NORLESS_ACTIVE_TAB_KEY]) {
    activeNorlessTab = changes[NORLESS_ACTIVE_TAB_KEY].newValue || null;
    if (activeNorlessTab === norlessTabId) {
      reproject();
    }
  }
  if (area === "local" && changes.activeSlideId && !changes.activeSlideId.newValue) {
    restoreScreens();
  }
  if (area === "sync" && changes[NORLESS_WINDOW_LANGUAGES_KEY]) {
    const before = windowSources;
    windowSources = changes[NORLESS_WINDOW_LANGUAGES_KEY].newValue || {};
    const changed = getChangedWindows(before, windowSources);
    if (changed.some(index => getWindowLanguage(index, windowSources))) {
      lastReading = null; // a reading that is live is projected in the new window too
    }
    reprojectWindows(changed); // only these: a Norless screen sent again would reload
    sayNorlessHello(); // Norless shows the windows' new languages
  }
});

// =======================
// norless:get-verses → norless:verses
// =======================
// Whether the bible.com extension reads verses for others (getVerses), told in the hello.
let readsVerses = false;
let versesQueue = Promise.resolve();

norlessLiveReady.then(async () => {
  const help = await sendToBibleWindow(getBibleExtensionId(), "help");
  readsVerses = !!help?.availableActions?.getVerses;
  if (readsVerses) {
    sayNorlessHello();
  }
});

// One chapter at a time: bible.com refuses many requests at once.
function queueVerses(request) {
  versesQueue = versesQueue.then(async () => {
    const response = await sendToBibleWindow(getBibleExtensionId(), "getVerses", request);
    if (response?.status !== 200) {
      console.debug(`${extensionName} getVerses failed:`, request, response?.error);
    }
    window.postMessage(getVersesAnswer(request, response), location.origin);
  });
}

window.addEventListener("message", event => {
  if (event.source !== window || event.origin !== location.origin) {
    return;
  }
  const request = getVersesRequest(event.data);
  if (request && activeNorlessTab === norlessTabId) {
    queueVerses(request);
  }
});

// =======================
// norless:hello → norless:live
// =======================
window.addEventListener("message", event => {
  if (event.source !== window || event.origin !== location.origin || event.data?.type !== "norless:live") {
    return;
  }
  clearInterval(norlessHello);
  lastLive = event.data;
  queueProjection(lastLive);
});

// =======================
// bible.com "verse" → norless:verse
// =======================
// The bible.com extension tells the extensions connected to it what its windows show after it
// projected (or cleared) verses; the tab that projects tells the page. Its service worker stops
// when idle, which closes the port: connect again soon, later and later while it fails at once
// (eg. not installed).
let bibleRetryDelay = 1000;

function connectToBibleExtension() {
  let port;
  try {
    port = chrome.runtime.connect(getBibleExtensionId(), { name: "norless" });
  } catch (error) {
    console.debug(`${extensionName} connect failed:`, error.message); // this extension was reloaded
    return;
  }
  const connectedAt = Date.now();
  port.onMessage.addListener(message => {
    const verse = getVerseMessage(message);
    if (!verse || activeNorlessTab !== norlessTabId) {
      return;
    }
    if (!getWindowScreen(verse.index, windowSources) || onVerseOverScreen(verse)) {
      window.postMessage(verse, location.origin);
    }
  });
  port.onDisconnect.addListener(() => {
    const error = chrome.runtime.lastError; // read, so Chrome doesn't log it as unchecked
    bibleRetryDelay = Date.now() - connectedAt > 5000 ? 1000 : Math.min(bibleRetryDelay * 2, 30000);
    console.debug(`${extensionName} disconnected, connecting again in ${bibleRetryDelay / 1000}s:`, error?.message);
    setTimeout(connectToBibleExtension, bibleRetryDelay);
  });
}

norlessLiveReady.then(connectToBibleExtension);

// The app may still be loading: say hello every second until it answers. The windows'
// languages are read first, so Norless never shows them Disabled by mistake.
const sayNorlessHello = () =>
  norlessLiveReady.then(() => window.postMessage({ type: "norless:hello", windows: getHelloWindows(windowSources), verses: readsVerses }, location.origin));
const norlessHello = setInterval(sayNorlessHello, 1000);
sayNorlessHello();
