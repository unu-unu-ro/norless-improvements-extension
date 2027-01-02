// Toolbar popup — norless.com: what each bible.com projection window shows, a language or a Norless screen.
// One setting for norless.com (one page carries every language), in chrome.storage.sync;
// the open norless.com tab picks changes up (views/norless-live/bridge.js).

// chrome.storage.local: { [screen url]: name }, so a screen still has its name once its window is closed.
const NORLESS_SCREEN_TITLES_KEY = "norlessScreenTitles";

const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

function languageName(code) {
  try {
    return languageNames.of(code) || code;
  } catch {
    return code;
  }
}

// The Norless screens to choose from: the ones open now, and the ones a window already shows.
async function getNorlessScreens(stored) {
  const [tabs, { [NORLESS_SCREEN_TITLES_KEY]: titles = {} }] = await Promise.all([getNorlessTabs(), chrome.storage.local.get(NORLESS_SCREEN_TITLES_KEY)]);
  const screens = {};
  BIBLE_WINDOWS.map(index => getWindowScreen(index, stored))
    .filter(Boolean)
    .forEach(url => {
      screens[url] = titles[url] || "Norless screen";
    });
  tabs
    .filter(({ url }) => isScreenUrl(url))
    .forEach(tab => {
      const url = getScreenUrl(tab.url);
      if (url) {
        screens[url] = tab.title || screens[url] || "Norless screen";
      }
    });
  await chrome.storage.local.set({ [NORLESS_SCREEN_TITLES_KEY]: screens });
  return Object.entries(screens).map(([value, text]) => ({ value, text }));
}

// The screen's page follows Norless by itself, so it must be taken down when the window shows something else.
async function removeScreen(index) {
  try {
    await chrome.runtime.sendMessage(getBibleExtensionId(), { action: "updateFrame", payload: { index, url: "" } });
  } catch (error) {
    console.debug("updateFrame failed:", error.message);
  }
}

// The bible.com extension's windows, null when it can't tell them (an older version, or not installed).
// The popup doesn't wait for it more than a moment.
async function readWindowDetails() {
  await popupReady;
  try {
    const answer = chrome.runtime.sendMessage(getBibleExtensionId(), { action: "getWindows" });
    return getWindowDetails(await Promise.race([answer, new Promise(resolve => setTimeout(resolve, 800))]));
  } catch (error) {
    console.debug("getWindows failed:", error.message);
    return null;
  }
}

// The window's number in its color, as the bible.com extension shows it, with the name and icon
// chosen there when they are known, else "Window N" and the number alone.
function buildWindowLabel(index, { name, icon, enabled = true } = {}) {
  const label = document.createElement("span");
  label.className = "label";

  const type = document.createElement("span");
  type.className = "ic window-type";
  if (Object.hasOwn(windowTypes, icon || "")) {
    type.innerHTML = windowTypes[icon].icon;
  }
  const number = document.createElement("b");
  number.className = "window-number";
  number.textContent = index;
  number.style.background = WINDOW_COLORS[index];
  type.appendChild(number);

  const text = document.createElement("span");
  text.className = "window-name";
  text.textContent = name || WINDOW_LABELS[index];
  label.title = text.textContent;
  label.append(type, text);

  if (!enabled) {
    const off = document.createElement("span");
    off.className = "window-off";
    off.textContent = "off";
    label.appendChild(off);
    label.title += " — disabled in the bible.com extension";
  }
  return label;
}

function buildOption({ value, text }, current) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  option.selected = value === current;
  return option;
}

function buildOptionGroup(label, options, current) {
  const group = document.createElement("optgroup");
  group.label = label;
  group.append(...options.map(option => buildOption(option, current)));
  return group;
}

async function renderNorlessLive() {
  const [{ [NORLESS_WINDOW_LANGUAGES_KEY]: stored = {} }, { [NORLESS_SEEN_LANGUAGES_KEY]: seen = [] }] = await Promise.all([
    chrome.storage.sync.get(NORLESS_WINDOW_LANGUAGES_KEY),
    chrome.storage.local.get(NORLESS_SEEN_LANGUAGES_KEY)
  ]);
  const [screens, details] = await Promise.all([getNorlessScreens(stored), readWindowDetails()]);

  const container = document.getElementById("norlessLiveRows");
  container.innerHTML = "";
  getListedWindows(details, stored).forEach(index => {
    const language = getWindowLanguage(index, stored);
    const current = language || getWindowScreen(index, stored);

    const row = document.createElement("label");
    row.className = "window-row";

    row.appendChild(buildWindowLabel(index, details?.[index]));

    const select = document.createElement("select");
    select.appendChild(buildOption({ value: "", text: "Disabled" }, current));
    const codes = [...new Set([...seen, language])].filter(Boolean);
    const languages = codes.map(code => ({ value: code, text: `${languageName(code)} (${code})` }));
    if (languages.length) {
      select.appendChild(buildOptionGroup("Languages", languages, current));
    }
    if (screens.length) {
      select.appendChild(buildOptionGroup("Norless screens", screens, current));
    }
    select.addEventListener("change", async () => {
      const previousScreen = getWindowScreen(index, stored);
      stored[index] = select.value;
      if (previousScreen && !getWindowScreen(index, stored)) {
        await removeScreen(index); // before the norless.com tab sends the window's new content
      }
      await chrome.storage.sync.set({ [NORLESS_WINDOW_LANGUAGES_KEY]: stored });
    });
    row.appendChild(select);

    container.appendChild(row);
  });

  if (!screens.length) {
    const hint = document.createElement("p");
    hint.className = "muted hint";
    hint.textContent = "Open a screen from Norless to choose it here";
    container.appendChild(hint);
  }
}

renderNorlessLive();
