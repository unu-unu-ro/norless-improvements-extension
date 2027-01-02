# Chrome extension for Norless improvements

![icon](views/icons/icon-48.png)

✨ This extension projects [Norless](https://norless.com/) in the windows of the [Project verses from bible.com](https://chrome.google.com/webstore/detail/project-verses-from-biblecom/fklnkmnlobkpoiifnbnemdpamheoanpj) extension (project `chrome-bible-utilities`, source [github.com/nmatei/chrome-bible-utilities](https://github.com/nmatei/chrome-bible-utilities)).

## 💠 Features

- [x] 🎵 [norless.com](https://norless.com/): what's live (songs, text slides, start / end pages) is projected in the bible.com windows, each window in its own language, or showing one of Norless's screens
  - [x] toolbar popup → **Project norless.com via bible.com**: for each of the 5 windows, a language (eg. Romanian), a Norless screen, or `Disabled`; all start `Disabled`, so nothing is projected until something is picked
  - [x] each window has its number and color from the bible.com extension, and from its version 2.27.0 also its name and icon (`getWindows`), listing only the windows defined there
  - [x] a **Norless screen** (eg. projector, stage TV) is shown as its own page, full size, following what's live by itself; the list has the screens open now and the ones already picked
  - [x] Norless shows each window as a projector in its screens menu, with its language and a preview (the hello tells it the windows; at most 4 are listed, and one that shows a Norless screen is listed as off)
  - [x] a page up before / after the service is shown full size (`updateFrame`); a Bible reading leaves the window to bible.com
  - [x] a sermon's slides from PowerPoint are shown as Norless's projector draws them (its page full size, from `screens`), their background video playing on across the slides
  - [x] a planned Bible reading going live is opened and projected by bible.com (`projectVerses` with its USFM reference, eg. `JHN 3:16-18`): only in the windows with a language (with a bible.com extension older than 2.27.0, in all its enabled windows when more than one has a language)
  - [x] what bible.com projects (a reading, or verses clicked there) is told to Norless: `norless:verse` with the window, its reference and its verses' text (`null` once cleared)
  - [x] Norless reads its Bible readings' text for its own screens (`norless:get-verses` → the bible.com extension's `getVerses`): the hello says `verses: true`, the page asks for a chapter in a bible.com version and gets `norless:verses`; nothing is projected
  - [x] with several norless.com tabs open, the tab focused last projects
- [x] 🔗 toolbar popup → **norless.com** button: focuses the open norless.com tab, or opens one
- [x] 🪟 toolbar popup → **Focus all Norless windows** (top right): brings the screens' windows opened from Norless (eg. projector, stage TV) to the front, then goes back to norless.com
- [x] 🖼️ toolbar popup → **slide pages**: live previews of configurable pages (⚙️ Settings → Slides), click one to project it full size, click again to clear
- [x] ⚙️ Settings → **Extension ID**: the production bible.com extension, or a custom id (for development)
- [x] 📖 [verses-api-demo.js](views/norless-live/verses-api-demo.js): example of the bible.com extension's `getVerses` / `projectVerses` API

## 📈 Release Notes

Check [release-notes.md](release-notes.md) changelog

## ⚙ Setup Plugin as Developer

If you want to try to install it as Developer

- [x] **Download/Clone** this repo
  - [ ] as zip & Unzip it
  - [x] or `git clone https://github.com/unu-unu-ro/norless-improvements-extension.git`
  - [x] to update use `git pull`
- [x] To work on both extensions, clone the bible.com one (`chrome-bible-utilities`) **next to** this project, so it's at `../chrome-bible-utilities`
  - [x] `git clone https://github.com/nmatei/chrome-bible-utilities.git`
- [x] Open [chrome://extensions/](chrome://extensions/)
  - [x] Activate `Developer mode`
- [x] **Load unpacked** Extension
- [x] Select `chrome-personal-improvements` folder
