// Loads projection.js as Chrome does (a classic script, its functions global).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "projection.js"), "utf8"), context);
const {
  getWindowLanguage,
  getWindowMessages,
  getUnknownWindowState,
  getHelloWindows,
  getReadingRequest,
  getVerseMessage,
  getVersesRequest,
  getVersesAnswer,
  canClaimProjection
} = context;
const finalMark = mark => `font-style: normal;">${mark}</span>`;

const chorus = {
  type: "norless:live",
  kind: "song",
  blank: false,
  key: "G",
  page: null,
  languages: {
    ro: {
      title: "Har minunat",
      part: { label: "R", kind: "chorus", n: 2, total: 4 },
      lines: ["Slavă ție ×2", "Doamne"],
      next: "Am fost pierdut",
      end: null
    },
    ru: {
      title: "О благодать",
      part: { label: "R", kind: "chorus", n: 2, total: 2 },
      lines: ["Слава <Тебе>"],
      next: null,
      end: "❄️"
    }
  }
};
const page = { type: "norless:live", kind: "page", blank: false, key: null, page: "https://example.org/start", languages: {} };
const reading = {
  type: "norless:live",
  kind: "reading",
  blank: false,
  key: null,
  page: null,
  languages: { ro: { title: "Ioan 3:16", part: null, lines: [], next: null } }
};

const shown = (text, frame = "") => ({ text, frame });
const actions = result => result.messages.map(m => `${m.action}:${m.action === "updateFrame" ? m.payload.url || '""' : m.payload.text ? "text" : '""'}`);

describe("getWindowLanguage", () => {
  test("disabled until a language is picked", () => {
    expect(getWindowLanguage(1, {}, ["ro", "ru"])).toBe("");
    expect(getWindowLanguage(2, {}, ["ro", "ru"])).toBe("");
    expect(getWindowLanguage(2, undefined, ["ro", "uk"])).toBe("");
  });
  test("the stored choice wins, '' disables", () => {
    expect(getWindowLanguage(1, { 1: "en" }, ["ro"])).toBe("en");
    expect(getWindowLanguage(2, { 2: "" }, ["ru"])).toBe("");
  });
});

describe("getHelloWindows", () => {
  test("both windows, each with its language, null while Disabled", () => {
    // Plain JSON, since the vm context has its own Array prototype.
    expect(JSON.parse(JSON.stringify(getHelloWindows({ 1: "ro", 2: "" })))).toEqual([
      { name: "Window 1", language: "ro" },
      { name: "Window 2", language: null }
    ]);
    expect(JSON.parse(JSON.stringify(getHelloWindows(undefined)))).toEqual([
      { name: "Window 1", language: null },
      { name: "Window 2", language: null }
    ]);
  });
});

describe("getWindowMessages", () => {
  test("a song: its text in the window's language, like the old output", () => {
    const { messages } = getWindowMessages(chorus, "ro", shown(null));
    expect(messages).toHaveLength(1);
    const { text, markdown } = messages[0].payload;
    expect(markdown).toBe(false);
    // The second of four parts: a dot each, that one filled.
    const dots = text.match(/<span style="[^"]*border-radius: 50%;[^"]*"><\/span>/g);
    expect(dots.map(dot => dot.includes("background: currentColor"))).toEqual([false, true, false, false]);
    expect(text).not.toContain("2/4");
    expect(text).toContain(">G</span>");
    expect(text).toContain("Har minunat");
    expect(text).toContain("<p><strong>Slavă ție ×2</strong></p><p><strong>Doamne</strong></p>");
    expect(text).toContain("font-style: italic;");
    expect(text).toContain("nextline");
    expect(text).toContain("Am fost pierdut");
    expect(text).not.toContain('class="final"');
  });

  test("the last part gets Norless's end mark after its last line; lines are escaped", () => {
    const { text } = getWindowMessages(chorus, "ru", shown(null)).messages[0].payload;
    expect(text).toMatch(/Слава &lt;Тебе&gt;<span class="final"[^>]*>❄️<\/span>/);
    expect(text).not.toContain("nextline");
  });

  test("a text gets the end mark Norless sends, in summer a sun", () => {
    const news = {
      ...chorus,
      kind: "moment",
      key: null,
      languages: { ro: { title: "Anunțuri", part: null, lines: ["Marți, repetiție"], next: null, end: "☀️" } }
    };
    const { text } = getWindowMessages(news, "ro", shown(null)).messages[0].payload;
    expect(text).toContain("Marți, repetiție" + '<span class="final"');
    expect(text).toContain(finalMark("☀️"));
  });

  test("an empty line stays a blank line", () => {
    const gap = { ...chorus, languages: { ro: { ...chorus.languages.ro, lines: ["Lumină ești", "", "Preot în ceruri"] } } };
    const { text } = getWindowMessages(gap, "ro", shown(null)).messages[0].payload;
    expect(text).toContain("<p><strong>Lumină ești</strong></p><p><strong>&nbsp;</strong></p><p><strong>Preot în ceruri</strong></p>");
  });

  test("a verse isn't italic", () => {
    const verse = { ...chorus, languages: { ro: { ...chorus.languages.ro, part: { label: "1", kind: "verse", n: 1, total: 4 } } } };
    expect(getWindowMessages(verse, "ro", shown(null)).messages[0].payload.text).not.toContain("italic");
  });

  test("unchanged text isn't sent again", () => {
    const first = getWindowMessages(chorus, "ro", shown(null));
    expect(getWindowMessages(chorus, "ro", first.shown).messages).toEqual([]);
  });

  test("blank, nothing live, or a language the song lacks: empty text", () => {
    const text = getWindowMessages(chorus, "ro", shown(null)).shown.text;
    expect(actions(getWindowMessages({ ...chorus, blank: true }, "ro", shown(text)))).toEqual(['updateText:""']);
    expect(actions(getWindowMessages({ ...chorus, kind: null, languages: {} }, "ro", shown(text)))).toEqual(['updateText:""']);
    expect(actions(getWindowMessages(chorus, "uk", shown(text)))).toEqual(['updateText:""']);
    expect(getWindowMessages({ ...chorus, blank: true }, "ro", shown("")).messages).toEqual([]);
  });

  test("a page: updateFrame once, removed when it leaves", () => {
    const up = getWindowMessages(page, "ro", shown("x"));
    expect(actions(up)).toEqual(["updateFrame:https://example.org/start"]);
    expect(getWindowMessages(page, "ro", up.shown).messages).toEqual([]);
    // back to the same text: only the page goes
    expect(actions(getWindowMessages({ ...chorus, kind: null, languages: {} }, "ro", { text: "", frame: up.shown.frame }))).toEqual(['updateFrame:""']);
  });

  test("a moment's slides: Norless's projector page in the window's language, once for every slide and while blank; text where it has none", () => {
    const slide = (heading, blank = false) => ({
      type: "norless:live",
      kind: "moment",
      blank,
      key: null,
      page: null,
      screens: { ro: "https://norless.com/s/ro-secret" },
      languages: {
        ro: { title: heading, part: null, lines: [], next: null },
        uk: { title: heading, part: null, lines: [], next: null }
      }
    });
    const up = getWindowMessages(slide("Leviticul 4"), "ro", shown("x"));
    expect(actions(up)).toEqual(["updateFrame:https://norless.com/s/ro-secret"]);
    expect(getWindowMessages(slide("De ce mulțumim?"), "ro", up.shown).messages).toEqual([]);
    expect(getWindowMessages(slide("De ce mulțumim?", true), "ro", up.shown).messages).toEqual([]);
    // the next song: the page goes, its text comes
    expect(actions(getWindowMessages(chorus, "ro", up.shown))).toEqual(['updateFrame:""', "updateText:text"]);
    // a language no projector shows, or a Norless without screens: the slide's text
    expect(actions(getWindowMessages(slide("Leviticul 4"), "uk", shown("x")))).toEqual(["updateText:text"]);
    const { screens, ...older } = slide("Leviticul 4");
    expect(actions(getWindowMessages(older, "ro", shown("x")))).toEqual(["updateText:text"]);
  });

  test("a blank page is blank", () => {
    expect(actions(getWindowMessages({ ...page, blank: true }, "ro", shown("x", "https://example.org/start")))).toEqual(['updateFrame:""', 'updateText:""']);
  });

  test("a reading leaves the window alone, then the next text is sent even if it's the same", () => {
    const before = getWindowMessages(chorus, "ro", shown(null)).shown;
    const during = getWindowMessages(reading, "ro", before);
    expect(during.messages).toEqual([]);
    expect(actions(getWindowMessages(chorus, "ro", during.shown))).toEqual(["updateText:text"]);
  });

  test("a reading after a page removes the page", () => {
    expect(actions(getWindowMessages(reading, "ro", shown("x", "https://example.org/start")))).toEqual(['updateFrame:""']);
  });

  test("unknown window (first message, another tab projected before): any page is removed first", () => {
    expect(actions(getWindowMessages(chorus, "ro", getUnknownWindowState()))).toEqual(['updateFrame:""', "updateText:text"]);
  });
});

describe("getReadingRequest", () => {
  const planned = { ...reading, reading: { usfm: "JHN 3:16-18" } };
  // Plain JSON, since the vm context has its own Object prototype.
  const request = (...args) => JSON.parse(JSON.stringify(getReadingRequest(...args)));

  test("a reading going live: projectVerses with its USFM reference, in both windows", () => {
    expect(request(planned, null, [1, 2])).toEqual({ last: "JHN 3:16-18", payload: { reference: "JHN 3:16-18" } });
  });

  test("only one window with a language: only that window", () => {
    expect(request(planned, null, [2])).toEqual({ last: "JHN 3:16-18", payload: { reference: "JHN 3:16-18", index: 2 } });
  });

  test("no window with a language: nothing is projected (bible.com isn't opened)", () => {
    expect(request(planned, null, []).payload).toBeNull();
  });

  test("the reading projected last isn't projected again; another one is", () => {
    expect(request(planned, "JHN 3:16-18", [1, 2]).payload).toBeNull();
    expect(request({ ...planned, reading: { usfm: "PSA 23:1-3" } }, "JHN 3:16-18", [1, 2]).payload).toEqual({ reference: "PSA 23:1-3" });
  });

  test("anything else going live resets the last reading, so the same reading projects again", () => {
    for (const live of [chorus, page, { ...planned, blank: true }, { ...chorus, kind: null, languages: {} }]) {
      expect(request(live, "JHN 3:16-18", [1, 2])).toEqual({ last: null, payload: null });
    }
    expect(request(planned, null, [1, 2]).payload).toEqual({ reference: "JHN 3:16-18" });
  });

  test("a reading without a USFM reference: nothing", () => {
    expect(request(reading, null, [1, 2])).toEqual({ last: null, payload: null });
    expect(request({ ...reading, reading: null }, null, [1, 2])).toEqual({ last: null, payload: null });
  });
});

describe("canClaimProjection", () => {
  test("an output window opened from Norless leaves it to its opener", () => {
    expect(canClaimProjection("/s/secret", true)).toBe(false);
  });

  test("a screen's page opened by itself, and any other page, may project", () => {
    expect(canClaimProjection("/s/secret", false)).toBe(true);
    expect(canClaimProjection("/example/live", true)).toBe(true);
    expect(canClaimProjection("/example/live", false)).toBe(true);
  });
});

describe("getVerseMessage", () => {
  const verse = (payload, action = "verse") => JSON.parse(JSON.stringify(getVerseMessage({ action, payload })));

  test("a window's reference and text for the page", () => {
    expect(verse({ index: 1, reference: "VDC Ioan 3:16-18", text: "Fiindcă atât de mult..." })).toEqual({
      type: "norless:verse",
      index: 1,
      reference: "VDC Ioan 3:16-18",
      text: "Fiindcă atât de mult..."
    });
  });

  test("a cleared window: reference null", () => {
    expect(verse({ index: 2, reference: null, text: "" })).toEqual({ type: "norless:verse", index: 2, reference: null, text: null });
  });

  test("anything else: nothing", () => {
    expect(verse({ index: 1, reference: "x" }, "updateText")).toBeNull();
    expect(verse({ index: 3, reference: "x" })).toBeNull();
    expect(verse(undefined)).toBeNull();
    expect(getVerseMessage(undefined)).toBeNull();
  });
});

describe("getVersesRequest / getVersesAnswer", () => {
  const plain = value => JSON.parse(JSON.stringify(value));
  const request = { version: 191, reference: "JHN 3" };
  const verses = [{ verse: "16", text: "Fiindcă atât de mult..." }];

  test("a chapter in a version, as getVerses takes it", () => {
    expect(plain(getVersesRequest({ type: "norless:get-verses", ...request, project: true }))).toEqual(request);
  });

  test("anything else isn't one", () => {
    for (const message of [
      undefined,
      { type: "norless:live", ...request },
      { type: "norless:get-verses", version: "191", reference: "JHN 3" },
      { type: "norless:get-verses", version: 191, reference: "" }
    ]) {
      expect(getVersesRequest(message)).toBeNull();
    }
  });

  test("the answer says what was asked, with the verses", () => {
    const response = { status: 200, reference: "Ioan 3", version: { id: 191, name: "VDC" }, verses, text: "..." };
    expect(plain(getVersesAnswer(request, response))).toEqual({ type: "norless:verses", ...request, status: 200, verses });
  });

  test("a chapter the version lacks, and no answer at all: no verses", () => {
    expect(plain(getVersesAnswer(request, { status: 422, error: "Chapter not found" }))).toEqual({
      type: "norless:verses",
      ...request,
      status: 422,
      verses: []
    });
    expect(plain(getVersesAnswer(request, null))).toMatchObject({ status: 500, verses: [] });
  });
});
