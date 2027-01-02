// =======================
// norless.com → [Project verses from bible.com] windows: what each window shows
// =======================
// The new Norless (https://norless.com) posts a "norless:live" message on its own window
// with what's live, as plain text in every language (Norless manual: "Messages for
// extensions"). This file maps one message to the messages for one projection window,
// and the bible.com extension's "verse" messages back to the page ("norless:verse").
// No chrome.* / DOM here (unit tested in projection.test.js).

// The mark after the last line, as Norless sends it in `end`: on a song's last part and a
// text, ❄️ from December to February, ☀️ from June to August, 🌤️ otherwise (null elsewhere).
function getFinalMark(mark) {
  return `<span class="final" style="position: relative;top: -0.5em;font-size: 80%;font-style: normal;">${escapeHtml(mark)}</span>`;
}

// Where the song is, as Norless's own projector shows it: a dot per part, the live one filled.
// Drawn, not typed (●○), since fonts give the two characters different sizes. No "version"
// class, which would put them in a box.
function getPartDots({ n, total }) {
  const dot = "display: inline-block; box-sizing: border-box; width: 0.5em; height: 0.5em; margin-right: 0.25em; border: 0.08em solid currentColor; border-radius: 50%;";
  const dots = Array.from({ length: total }, (_, i) => `<span style="${dot}${i + 1 === n ? " background: currentColor;" : ""}"></span>`);
  return `<span class="part-dots" style="display: inline-block; vertical-align: middle; line-height: 1; letter-spacing: 0; opacity: 0.85;">${dots.join("")}</span>`;
}

// Whether a norless.com page may project. A screen's window (/s/..., an output or a test) opened
// from another Norless page leaves it to that page: each would send the same live again.
function canClaimProjection(pathname, openedByNorless) {
  return !(openedByNorless && pathname.startsWith("/s/"));
}

// The HTML projected for a song part: progress (its dots), key, title, lines and the next line.
// An empty line (a lone "." in Norless) keeps its height, as Norless's own screens show it.
function getTextToProject({ progress = "", key, title, refrain, paragraphs, nextLine } = {}) {
  // leave some space at bottom if next line exists (1.2em should be enough for one line)
  const nextLineStyle = "opacity: 0.5; position: fixed; bottom: 10px; font-size: 0.7em;";
  const refrainStyle = refrain ? "font-style: italic;" : "";

  return `
    <h1 class="reference" style="font-variant-caps: normal; letter-spacing: normal;">
      ${progress}
      ${key ? `<span class="version" style="font-size: 0.8em; opacity: 1;">${key}</span>` : ""}
      <span style="opacity: 0.6">${title}</span>
    </h1>
    <div class="singlelines bold" style="${nextLine ? "padding: 0 0 1.2em 0;" : ""}; ${refrainStyle}">
      ${paragraphs.map(line => `<p><strong>${line || "&nbsp;"}</strong></p>`).join("")}
    </div>
    ${nextLine ? `<div class="singlelines nextline" style="${nextLineStyle}"><p><strong>${nextLine}</strong></p></div>` : ""}
  `;
}

// The projection windows the bible.com extension can have.
const BIBLE_WINDOWS = [1, 2, 3, 4, 5];

/**
 * The windows defined in the bible.com extension, from its getWindows action (2.27.0).
 * @param {Object|null} response { status: 200, windows: [{ index, name, icon, enabled }] }
 * @return {Object|null} { [index]: { name, icon, enabled } }, null when it can't tell them (an older version)
 */
function getWindowDetails(response) {
  if (response?.status !== 200 || !Array.isArray(response.windows)) {
    return null;
  }
  const text = value => (typeof value === "string" ? value.trim() : "");
  return Object.fromEntries(
    response.windows
      .filter(win => BIBLE_WINDOWS.includes(win?.index))
      .map(({ index, name, icon, enabled }) => [index, { name: text(name), icon: text(icon), enabled: enabled !== false }])
  );
}

// The windows to choose for: the defined ones and those with a choice already; all of them when unknown.
function getListedWindows(details, stored) {
  return BIBLE_WINDOWS.filter(index => !details || details[index] || (stored && stored[index]));
}

// chrome.storage.sync: { 1: "ro", 2: "https://norless.com/s/..." } — what each window shows: a language,
// or a Norless screen (its page); missing or "" = disabled.
const NORLESS_WINDOW_LANGUAGES_KEY = "norlessWindowLanguages";
// chrome.storage.local: the languages of the last message, offered in the popup.
const NORLESS_SEEN_LANGUAGES_KEY = "norlessSeenLanguages";

// The address of a Norless screen (projector, stage TV...), without query and hash; "" for any other url.
function getScreenUrl(url) {
  const match = typeof url === "string" && url.match(/^https:\/\/norless\.com\/s\/[^/?#]+/);
  return match ? match[0] : "";
}

// The Norless screen a window shows, "" when it shows a language or is disabled.
function getWindowScreen(index, stored) {
  return getScreenUrl(stored && stored[index]);
}

// The language a window shows: the one picked in the popup, "" (disabled) until then, so
// a browser that never picked one (eg. planning at home) never opens the bible.com windows.
// "" for a Norless screen too: its address is never taken for a language.
function getWindowLanguage(index, stored) {
  const chosen = stored && stored[index];
  return typeof chosen === "string" && !chosen.includes("/") ? chosen : "";
}

// The windows that show something else after a change in the popup.
function getChangedWindows(before, after) {
  return BIBLE_WINDOWS.filter(index => ((before && before[index]) || "") !== ((after && after[index]) || ""));
}

// The bible.com windows as the hello tells them to Norless, which shows each as a projector
// with its language (null: Disabled, or a Norless screen, which the hello can't tell yet).
// Windows 3 to 5 only up to the last one in use, so Norless doesn't list the others as off.
// Norless manual: "Messages for extensions".
function getHelloWindows(stored) {
  const last = Math.max(2, ...BIBLE_WINDOWS.filter(index => stored && stored[index]));
  return BIBLE_WINDOWS.slice(0, last).map(index => ({
    name: `Window ${index}`,
    language: getWindowLanguage(index, stored) || null
  }));
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// The HTML for one language, as projected: progress, key, title, lines,
// next line, italic chorus and Norless's end mark after the last line. "" when the message has
// no text in that language (eg. a song without a version in it).
function getLiveText(live, language) {
  const text = live.languages[language];
  if (!text) {
    return "";
  }
  const { part } = text;
  const paragraphs = text.lines.map(escapeHtml);
  if (text.end && paragraphs.length) {
    paragraphs[paragraphs.length - 1] += getFinalMark(text.end);
  }
  return getTextToProject({
    progress: part ? getPartDots(part) : "",
    key: live.key ? escapeHtml(live.key) : "",
    title: escapeHtml(text.title),
    refrain: part ? part.kind === "chorus" : false,
    paragraphs,
    nextLine: text.next ? escapeHtml(text.next) : ""
  });
}

// What a window shows before any message: unknown (null) text and page.
function getUnknownWindowState() {
  return { text: null, frame: null };
}

/**
 * The page a window shows full size, else null: a page up (before / after the service),
 * or while a moment's slides are live (a sermon from PowerPoint), blank or not, Norless's
 * projector page for the window's language (`screens`), which draws the slides in their own
 * look, its background video playing on from slide to slide, and blanks by itself.
 */
function getWindowPage(live, language) {
  const screen = live.kind === "moment" && live.screens ? live.screens[language] : null;
  if (typeof screen === "string" && screen) {
    return screen;
  }
  return !live.blank && live.kind === "page" && live.page ? live.page : null;
}

/**
 * The messages for one window, and what it shows after them.
 * - blank, or nothing live: empty text
 * - a page (before / after the service), or a moment's slides in Norless's projector page:
 *   updateFrame with its url, once for all the slides; removed when it leaves
 * - a reading: the window is left alone (the verses come from bible.com)
 * - a song or a moment: its text in `language`; nothing sent when it's unchanged
 * @param {Object} live a "norless:live" message
 * @param {String} language eg. "ro"
 * @param {{text: String|null, frame: String|null}} shown what the window shows (null = unknown)
 * @return {{shown: {text: String|null, frame: String|null}, messages: Array<{action: String, payload: Object}>}}
 */
function getWindowMessages(live, language, shown) {
  const messages = [];
  let { text, frame } = shown;

  const url = getWindowPage(live, language);
  if (url) {
    if (frame !== url) {
      messages.push({ action: "updateFrame", payload: { url } });
    }
    return {
      shown: { text, frame: url },
      messages
    };
  }

  if (frame !== "") {
    messages.push({ action: "updateFrame", payload: { url: "" } });
    frame = "";
  }

  if (!live.blank && live.kind === "reading") {
    // bible.com replaces the text with its verses
    return {
      shown: { text: null, frame },
      messages
    };
  }

  const nextText = live.blank || !live.kind ? "" : getLiveText(live, language);
  if (nextText !== text) {
    messages.push({ action: "updateText", payload: { text: nextText, markdown: false } });
  }
  return {
    shown: { text: nextText, frame },
    messages
  };
}

// Whether Norless has something on its screens: not blank, and something live.
function isShowing(live) {
  return !!live && !live.blank && !!live.kind;
}

/**
 * The messages for a window that shows a Norless screen: its page, once. It follows what's live
 * (and blanks) by itself, and sending it again reloads it in a bible.com extension before 2.27.0.
 * @param {String} url the screen's address
 * @param {{text: String|null, frame: String|null}} shown what the window shows (null = unknown)
 */
function getScreenMessages(url, shown) {
  return {
    shown: { text: null, frame: url },
    messages: shown.frame === url ? [] : [{ action: "updateFrame", payload: { url } }]
  };
}

/**
 * The projectVerses request for a reading that goes live: bible.com opens and projects it in the
 * windows that have a language. For more than one it sends `indexes`, which the bible.com extension knows
 * from 2.27.0; an older one ignores it and projects in all enabled windows. Nothing when it's the reading projected
 * last; anything else going live (or blank) resets it, so the same reading projects again.
 * @param {Object} live a "norless:live" message, with reading: { usfm: "JHN 3:16-18" } | null
 * @param {String|null} last the reading projected last
 * @param {Number[]} indexes the windows with a language, eg. [1, 2]
 * @return {{last: String|null, payload: {reference: String, index?: Number, indexes?: Number[]}|null}}
 */
function getReadingRequest(live, last, indexes) {
  const usfm = !live.blank && live.kind === "reading" && typeof live.reading?.usfm === "string" ? live.reading.usfm : null;
  if (!usfm || usfm === last || !indexes.length) {
    return { last: usfm, payload: null };
  }
  return {
    last: usfm,
    payload: indexes.length === 1 ? { reference: usfm, index: indexes[0] } : { reference: usfm, indexes }
  };
}

/**
 * The page message for a "verse" message of the bible.com extension: the reference and text a window
 * shows after bible.com projected verses in it (null: cleared). null for any other message.
 * @param {Object} message eg. { action: "verse", payload: { index: 1, reference: "VDC Ioan 3:16", text } }
 * @return {{type: "norless:verse", index: Number, reference: String|null, text: String|null}|null}
 */
function getVerseMessage(message) {
  const { index, reference, text } = (message?.action === "verse" && message.payload) || {};
  if (!BIBLE_WINDOWS.includes(index)) {
    return null;
  }
  const shown = typeof reference === "string" ? reference : null;
  return {
    type: "norless:verse",
    index,
    reference: shown,
    text: shown && typeof text === "string" ? text : null
  };
}

/**
 * What Norless asks to read for its own screens ("norless:get-verses"): a chapter of a bible.com
 * version, as getVerses takes it. null for any other message.
 * @param {Object} message eg. { type: "norless:get-verses", version: 191, reference: "JHN 3" }
 * @return {{version: Number, reference: String}|null}
 */
function getVersesRequest(message) {
  const { type, version, reference } = message || {};
  const valid = type === "norless:get-verses" && Number.isInteger(version) && version > 0 && typeof reference === "string" && reference;
  return valid ? { version, reference } : null;
}

/**
 * The answer for the page: what was asked, getVerses' status and the chapter's verses.
 * @param {{version: Number, reference: String}} request
 * @param {Object|null} response getVerses' answer, null when the bible.com extension didn't give one
 */
function getVersesAnswer(request, response) {
  return {
    type: "norless:verses",
    ...request,
    status: response?.status || 500,
    verses: response?.status === 200 ? response.verses : []
  };
}
