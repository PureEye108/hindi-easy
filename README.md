# Hindi Easy

The lessons of https://hindi.pureeye.art as an app for Windows, Android, Mac, iPhone and iPad. Everything works without internet.
Free, no ads, no payments, no tracking. English and Vietnamese.

## How it is built
- **Tauri 2** (Rust). One code base for all systems.
- `web/`: an unchanged copy of the website's pages, lessons, fonts, pictures and voices. `tools/sync.py` renews it.
- `layer/`: what the app adds. `native.js` (progress file, offline account and sync), `pages.js` (welcome, videos on this device, reminder, phone menu), `texts.js` (EN and VI), `app.css`.
- `src-tauri/src/`: `serve.rs` (gives the page its files and videos), `videos.rs` (downloader), `net.rs` (account), `secure.rs` (key store), `remind.rs` (reminders), `data.rs` (progress file with backup).
- `src-tauri/build.rs` packs `web/` and `layer/` into the program and changes a few words ("Hindi Path" to "Hindi Easy", "this browser" to "this device"). It stops with a clear message if the website changed there.

## How offline works
- Lessons, voices, fonts and pictures are inside the program (about 45 MB).
- Videos: list from `/video/list.json` and `/video/full.json`. Every file is checked: the website's tag (ETag) is calculated from the content, and the app calculates it too. Broken downloads go on where they stopped.
- Progress: in the page's storage and in `progress.json` with a backup. An update never touches it.
- Account: every change is worked out on the device at once and waits in a queue. With internet the queue goes to the website. Changes from earlier days go as one parcel (`/api/import`) with the right days. If an answer is lost, the app looks at the day's totals before it sends again.

## Build
GitHub Actions, started by hand: `windows.yml`, `android.yml`, `apple.yml`. Each builds the app and then uses it like a person (`tools/test/run.js`), with pictures. `testflight.yml` waits for a paid Apple account.
The Android key is never here. The app is signed on Hung's PC.

Local test on Linux: `cargo build --features selftest`, `python3 tools/test/make_site.py testsite`, `python3 tools/test/server.py testsite 8788`, then `tools/test/desktop.py`.

## Rights
Lessons, texts, pictures and videos: © Phùng Quang Hưng. The course voices come from OmniVoice (model licence CC BY-NC), so the app must stay non-commercial. Real speakers: Wikimedia Commons, listed in the app under About. Fonts: Atkinson Hyperlegible, Be Vietnam Pro, Fraunces, Noto Sans Devanagari, Tiro Devanagari Hindi (SIL Open Font Licence).
