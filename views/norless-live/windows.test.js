const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SCREEN = "https://norless.com/s/";

// Loaded as Chrome does (a classic script), with a chrome that records what it's asked.
function load(tabs = [], { states = {}, closed = [] } = {}) {
  const calls = [];
  const chrome = {
    tabs: {
      query: async () => tabs,
      update: async id => {
        if (closed.includes(id)) throw new Error("No tab");
      },
      create: async ({ url }) => calls.push(["create", url])
    },
    windows: {
      get: async id => ({ id, state: states[id] || "normal" }),
      update: async (id, info) => calls.push([id, { ...info }])
    }
  };
  const context = vm.createContext({ chrome, console: { debug() {} } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "windows.js"), "utf8"), context);
  return { context, calls };
}

const tab = (id, url, lastAccessed) => ({ id, windowId: id * 10, url, lastAccessed });

test("isScreenUrl", () => {
  const { isScreenUrl } = load().context;
  expect(isScreenUrl(`${SCREEN}secret`)).toBe(true);
  expect(isScreenUrl("https://norless.com/songs")).toBe(false);
  expect(isScreenUrl("https://norless.com/church/s/")).toBe(false);
  expect(isScreenUrl(undefined)).toBe(false);
});

test("pickControlTab: the one used last, never a screen", () => {
  const { pickControlTab } = load().context;
  const tabs = [tab(1, `${SCREEN}a`, 9), tab(2, "https://norless.com/a", 1), tab(3, "https://norless.com/b", 5)];
  expect(pickControlTab(tabs).id).toBe(3);
  expect(pickControlTab([tabs[0]])).toBe(null);
});

describe("focusNorlessWindows", () => {
  const control = tab(1, "https://norless.com/church/live", 1);

  test("every screen, then the control page", async () => {
    const { context, calls } = load([control, tab(2, `${SCREEN}a`), tab(3, `${SCREEN}b`)], { states: { 20: "fullscreen", 30: "minimized" } });
    await context.focusNorlessWindows();
    expect(calls).toEqual([
      [20, { focused: true }],
      [30, { focused: true, state: "normal" }],
      [10, { focused: true }]
    ]);
  });

  test("a screen closed meanwhile is skipped", async () => {
    const { context, calls } = load([tab(2, `${SCREEN}a`), tab(3, `${SCREEN}b`), control], { closed: [2] });
    await context.focusNorlessWindows();
    expect(calls.map(([id]) => id)).toEqual([30, 10]);
  });

  test("norless.com is opened when only screens are open", async () => {
    const { context, calls } = load([tab(2, `${SCREEN}a`)]);
    await context.focusNorlessWindows();
    expect(calls[1]).toEqual(["create", "https://norless.com/"]);
  });
});
