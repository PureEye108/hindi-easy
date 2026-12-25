# Hindi Easy: start here

The lessons of https://hindi.pureeye.art as an app. Free, no ads, no payments, no tracking. Works without internet.

## The folders
| Folder or file | What it is |
|---|---|
| `Windows` | `Hindi Easy Setup.exe` (installer) and `Hindi Easy portable.zip` (runs from a USB stick) |
| `Android` | `Hindi Easy.apk` (copy to the phone and open it) and `Hindi Easy for Google Play.aab` (only for the store) |
| `macOS` | `Hindi Easy.dmg`, for Macs with Apple and with Intel chips |
| `iPhone` | the app for the simulator and the unsigned app for TestFlight. Neither can be opened on a real iPhone |
| `Store` | texts, privacy page, forms, icons, banner and pictures for the stores, EN and VI |
| `keys` | **the signing key of the Android app. Copy this folder to a USB stick.** Without it the Android app can never be updated |
| `BUILD NEW VERSION.bat` | takes the newest lessons from the website and builds all apps again |
| `START HINDI EASY HELPER.bat` | only needed when Claude works on the app |
| `WEBSITE CHANGES NEEDED.md` | wishes for the website, nothing was changed there |
| `source`, `helper`, `jobs`, `out` | needed by the two .bat files. `out\run-...` folders are old test results and can be deleted |

## Install
- **Windows**: open the Setup. If a blue window "Windows protected your PC" comes: More info, then Run anyway. It comes because the app has no paid certificate.
- **Android**: copy the .apk to the phone, open it, allow the installation from this source.
- **Mac**: open the .dmg, pull Hindi Easy into Applications, open it. The Mac refuses, because the app is not registered with Apple. Open System Settings, Privacy & Security, scroll down, press "Open Anyway". Only once. If the Mac says the app is damaged, open Terminal and type: `xattr -dr com.apple.quarantine "/Applications/Hindi Easy.app"`
- **iPhone and iPad**: a normal installation is only possible with a paid Apple Developer account (99 USD a year). With it: put the account's data into GitHub as `testflight.yml` describes at its top, start it, and the app goes to TestFlight.

## New lessons
Long video lessons appear in the installed apps by themselves as soon as they are on the website. New texts, words or voices need a new version: double-click `BUILD NEW VERSION.bat` and give the new files to the people.

---

# For programmers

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
