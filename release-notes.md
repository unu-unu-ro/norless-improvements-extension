# 📈 Release Notes (Changelog)

for [Chrome extension for Norless improvements](README.md) by [@Matei Nicolae](https://nmatei.github.io) - Source [github.com/unu-unu-ro/norless-improvements-extension](https://github.com/unu-unu-ro/norless-improvements-extension)

Works together with [Project verses from bible.com](https://chromewebstore.google.com/detail/project-verses-from-bible/fklnkmnlobkpoiifnbnemdpamheoanpj) extension.

## 2.12.0 (2027-01-02)

- [x] 🪟 **Up to 5 bible.com windows**: the popup has a row for each window the bible.com extension can have (enable them in its **Displays** page); what was picked for `Window 1` and `Window 2` stays, the others start `Disabled`
- [x] 🎨 **Windows easy to tell apart**: each row has the window's number in its color from the bible.com extension, and with [Project verses from bible.com](https://chromewebstore.google.com/detail/project-verses-from-bible/fklnkmnlobkpoiifnbnemdpamheoanpj) 2.27.0 also the name and icon chosen for it there; only the windows defined there are listed, `off` marks the disabled ones. With an older version: `Window 1` to `Window 5`
- [x] 🖥️ **A Norless screen in a bible.com window**: besides a language, a window can show one of Norless's own screens (eg. projector, stage TV), full size and following what's live by itself; open the screen from Norless once to find it in the list, its window can be closed after that
  - a reading live in Norless stays in the screen; verses picked on bible.com cover it until they are cleared or something else goes live
  - while verses are up, or Norless is blank or has nothing live, the windows keep the bible.com background: Norless's screens don't take them over
  - a reading is projected only in the windows with a language; with a bible.com extension older than 2.27.0, when two or more have one, in all its enabled windows
  - with 2.27.0 a screen no longer reloads when it's sent again, and comes back at the next change in Norless if its window was closed

## 2.11.0 (soon)

- [x] 🪟 **Focus all Norless windows**: a new button at the top right of the popup brings the screens' windows opened from Norless (eg. projector, stage TV) to the front, minimized ones too, then goes back to norless.com; its dot is green while one is open, gray otherwise
- [x] 🐛 The **norless.com** button goes to the Norless page used last, no longer to a screen's window

## 2.10.0 (soon)

- [x] 📖 **Readings' text for Norless's own screens**: Norless shows a reading verse by verse on its projectors, stage TVs and phones, each in its own language, and asks this extension for the words of the versions it has no licence for (VDC, UBIO...): `norless:get-verses` with `version` (bible.com id) and `reference` (a chapter, eg. `JHN 3`) is answered with `norless:verses` (`status`, `verses: [{ verse, text }]`) by the bible.com extension's `getVerses`, one chapter at a time, nothing projected; the hello says `verses: true` when it can

## 2.9.1 (soon)

- [x] ⚪ **Dots for the song's parts**: instead of `2/4` in a small box, a song shows a dot per part, the live one filled, as Norless's own projector does, so the room sees how far the song is without reading a number

## 2.9.0 (2026-12-25)

- [x] 🪟 **Norless's output windows no longer project by themselves**: an output or test window opened from Norless leaves the bible.com windows to the page that opened it, so they no longer open twice, and a sermon's slides keep their own look when an output window gets the focus
- [x] ❄️ **The end mark follows the season, as Norless's own screens**: a song's last part and a text end with the mark Norless sends in `end` (❄️ from December to February, ☀️ from June to August, 🌤️ otherwise), where the window always put 🌤; Norless decides it for every screen, so the windows and its projector and stage TV show the same mark
- [x] 🎞️ **Sermon slides in their own look**: while a moment's slides from PowerPoint are live in Norless, its message carries `screens` (each language's projector page), and the window shows that page full size (`updateFrame`) instead of the slide's text: the slides keep their colors, fonts and background video, which plays on from slide to slide since the page stays the same; a language without a projector, or an older Norless, still gets the text

## 2.8.0 (2026-12-20)

- [x] 📖 **Readings projected by bible.com**: when a planned Bible reading goes live in Norless (`norless:live` with `reading: { usfm: "JHN 3:16-18" }`), bible.com opens the chapter and projects the verses (`projectVerses`), in the windows that have a language; the same reading projects again once live has moved on and comes back to it
- [x] 🔁 **Norless sees the verses on screen**: the extension listens to what bible.com projects (a reading, or verses clicked on bible.com) and tells the norless.com tab that projects: `norless:verse` with `index` (1 or 2), `reference` (eg. `"VDC Ioan 3:16-18"`, `null` once the window is cleared) and `text` (the verses as the window shows them, one per line, `null` once cleared), so Norless previews each window with its verses; needs [Project verses from bible.com](https://chromewebstore.google.com/detail/project-verses-from-bible/fklnkmnlobkpoiifnbnemdpamheoanpj) with its `verse` messages

## 2.7.0 (2026-11-14)

- [x] 🧹 **Old Norless apps removed**: `app.norless.com` and `app-ua.norless.com` are deprecated, so everything for them is gone (right-click menu, playlist save / copy, background, hidden output window, sync to app-ua, closing the output window); only [norless.com](https://norless.com/) is supported
- [x] 🔗 **Popup**: one **norless.com** button at the top (focuses the open tab, or opens one) instead of the two old apps; the section is named **Project norless.com via bible.com — language per window**; ⚙️ Settings no longer has **Background**
- [x] 🎨 **New icon**: the Norless "N" logo (from norless.com) inside the cast frame, instead of the old rainbow

## 2.6.0 (2026-11-08)

- [x] 🪟 **Norless sees the bible.com windows**: the hello to norless.com says which windows there are and the language each shows (`windows: [{ name: "Window 1", language: "ro" }, { name: "Window 2", language: null }]`, null while `Disabled`), and says it again when a language changes in the popup; Norless shows each window as a projector in the laptop's screens menu, with a preview of what it shows
- [x] 🧭 **Popup: norless.com first**: "Project verses from bible.com" now holds the norless.com language per window; the old apps' window buttons, sync and playlist move under **Old Norless**, shown only while `app.norless.com` or `app-ua.norless.com` is open (they did nothing otherwise, and their greyed-out buttons read as broken)

## 2.5.0 (2026-10-31)

- [x] 🎵 **New Norless** ([norless.com](https://norless.com/)) projected through the bible.com extension, without an output window: the extension says hello to the Norless page, which answers with what's live on every change (`norless:hello` / `norless:live`, plain text in every language)
  - each bible.com window shows **its own language**: choose it in the toolbar popup → **norless.com** (eg. `Window 1` Romanian, `Window 2` Russian, or `Disabled`; both start `Disabled`, so nothing is projected until a language is picked); one setting for norless.com, saved in Chrome sync storage
  - songs look as before: progress, key, title, lines, next line, italic chorus, final mark 🌤 on the last part; a song without a version in a window's language blanks that window
  - blank in Norless → empty text; a start / end page → shown full size (`updateFrame`) and removed when it leaves; a Bible reading → the window is left to bible.com (its verses)
  - unchanged text isn't sent again; with several norless.com tabs open, only the tab **focused last** projects
  - `app.norless.com` / `app-ua.norless.com` work as before

## 2.4.0 (2026-09-30)

- [x] 🪟 **No more Norless output window** while projecting through the bible.com extension: the `template/output.html` popup is replaced by a **hidden output** inside the Norless page, so there are fewer windows in the Dock / menu bar (one less for each open Norless page — `app.norless.com` and `app-ua.norless.com`)
  - songs are still read from the Norless output (title, progress, key, next line, italic refrain, no chords) and sent to the bible.com projection windows, which the bible extension **opens automatically**
  - the **classic output popup** is used only when the bible.com extension is **not installed / disabled**, or when projection is set to `Disable projection` — eg. for rehearsals
  - switching live between the two modes (from the right-click menu or the toolbar popup) closes the popup / hidden output and **re-shows the current slide** in the right place
- [x] 🖼️ **Configurable slide pages** in the toolbar popup (replace the fixed **S** / **E** buttons):
  - add / remove any number of URLs from ⚙️ Settings → **Slides**
  - each button shows a **live preview** of its page (scaled down), **3 per row**; click one to project that page full size
  - the projected slide stays **pressed** (highlighted border + red dot); click it again to **clear the projection** (empty text, same as `Esc`) — it's released automatically when Norless projects a song
  - URLs are saved in the extension's local storage

## 2.3.0 (2026-09-26)

- [x] 🎬 New **Start (S)** and **End (E)** buttons in the toolbar popup: project a full size **start page** (before the service) or **end page** (after the service — announcements) in all open bible.com projection windows

## 2.2.0 (2026-06-27)

- [x] ☁️ Settings (background color, bible.com extension id, sync toggle, projection window) are now saved in **Chrome sync storage**: they roam across your devices and are shared between `app.norless.com` and `app-ua.norless.com`; the projection window stays **per app**, so RO and UA can each project to a different window
- [x] 🧹 Closing the main Norless page now **also closes its output window** (`template/output.html`) — kept open while another page of the same app is still open
- [x] 🎨 Updated settings button and title in the toolbar popup

## 2.1.0 (2026-06-13)

- [x] 🧰 New toolbar **popup** (click the extension icon) for quick access to common actions:
  - 🇷🇴 / 🇺🇦 open or focus `app.norless.com` / `app-ua.norless.com` (status dot when a page is open)
  - 📖 choose the bible.com **projection window** for each app, with a warning when both apps claim the same window
  - 🇺🇦 toggle **Sync to app-ua**
  - 📃 **Save playlist as HTML** / **Copy playlist**
  - ⚙️ Background & extension id settings
- [x] 🇺🇦 **Sync to app-ua** also follows slide changes made with the `Page Up` / `Page Down` keys
- [x] 🎨 New extension icon (Norless + `cast borders`)

## 2.0.0 (2026-06-07)

- [x] 🇺🇦 New **Sync to app-ua**: mirror selections from `app.norless.com` (RO) into `app-ua.norless.com` (UA) when both are open (opt-in toggle, off by default)
  - selecting a song selects the matching `RO / UA` song in app-ua
  - clicking a slide projects the same slide (by index) in app-ua
  - pressing `ESC` (stop projecting) is mirrored to app-ua
  - toasts in app-ua when a song isn't found or has a different number of slides

## 1.0.0 (2025-12-25)

- [x] 📖 Project songs through the [Project verses from bible.com](https://chromewebstore.google.com/detail/project-verses-from-bible/fklnkmnlobkpoiifnbnemdpamheoanpj) extension (window 1, window 2 or both), with title, progress, key signature and next line
  - refrains (`R:`) shown in _italics_, and a final mark 🌤 on the last slide
- [x] 📩 **Save playlist as HTML** and 📋 **Copy playlist to clipboard** (right-click menu on the song list) — repeating all refrains when a song has several different ones
- [x] 🖨️ Print friendly styles for the saved playlist
- [x] 🎨 Custom **background** color for the output window
