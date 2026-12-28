# Hindi Easy: start here

The lessons of https://hindi.pureeye.art as an app. Free, no ads, no payments, no tracking. Works without internet.

## The folders
| Folder or file | What it is |
|---|---|
| `Windows` | `Hindi Easy Setup.exe` (installer) and `Hindi Easy portable.zip` (runs from a USB stick) |
| `Android` | `Hindi Easy.apk` (copy to the phone and open it) and `Hindi Easy for Google Play.aab` (only for the store) |
| `macOS` | `Hindi Easy.dmg`, for Macs with Apple and with Intel chips. (`Hindi Easy.zip` is only for the app, when it updates itself) |
| `iPhone` | the app for the simulator and the unsigned app for TestFlight. Neither can be opened on a real iPhone |
| `Store` | texts, privacy page, forms, icons, banner and pictures for the stores, EN and VI |
| `keys` | **the signing key of the Android app. Copy this folder to a USB stick.** Without it the Android app can never be updated |
| `BUILD NEW VERSION.bat` | makes a whole new version of the app for all systems and puts it on the download page. **Not needed for new lessons** |
| `START HINDI EASY HELPER.bat` | only needed when Claude works on the app |
| `WEBSITE CHANGES NEEDED.md` | wishes for the website, nothing was changed there |
| `source`, `helper`, `jobs`, `out` | needed by the two .bat files. `out\run-...` folders are old test results and can be deleted |

## Install
- **Windows**: open the Setup. If a blue window "Windows protected your PC" comes: More info, then Run anyway. It comes because the app has no paid certificate.
- **Android**: copy the .apk to the phone, open it, allow the installation from this source.
- **Mac**: open the .dmg, pull Hindi Easy into Applications, open it. The Mac refuses, because the app is not registered with Apple. Open System Settings, Privacy & Security, scroll down, press "Open Anyway". Only once. If the Mac says the app is damaged, open Terminal and type: `xattr -dr com.apple.quarantine "/Applications/Hindi Easy.app"`
- **iPhone and iPad**: a normal installation is only possible with a paid Apple Developer account (99 USD a year). With it: put the account's data into GitHub as `testflight.yml` describes at its top, start it, and the app goes to TestFlight.

## Download page for everybody
https://github.com/PureEye108/hindi-easy/releases/latest

## New lessons come by themselves
Nobody has to do anything:
1. You publish something new on hindi.pureeye.art.
2. A job on GitHub looks at the website six times a day. If there is something new, it puts it into a test app and uses the app like a person: every lesson from start to result, every page, every recording.
3. Only if everything works, it publishes a small lesson pack. Every installed app (from version 1.1) loads it the next time it has internet, and shows the new lessons when no lesson is open. On mobile data it asks before it loads more than 1.5 MB.
4. If the test finds a problem, nothing is published. All apps go on with the lessons they have, and GitHub normally sends you a mail: "New lessons could not go into the app". Send Claude the link in it.

New **videos** need no pack: the app reads the list from the website and downloads them from there.

In the app: Settings > New lessons shows the date of the lessons, with a button "Look now".

## New versions of the app
Rarely needed, only when the program itself must change. `BUILD NEW VERSION.bat` or Claude makes one. Then:
- **Windows and Mac**: the app loads it by itself and changes over when it is closed (or at once with "Restart now" in Settings). The portable version shows a download button instead.
- **Android**: "Today" shows a button. Download, open the file, press Install. (From Google Play it would come by itself.)
- **iPhone**: only through TestFlight or the App Store.

Version 1.0.5 and older cannot do this. **Version 1.1 has to be installed by hand once.** Progress stays.

---

# For programmers

## How it is built
- **Tauri 2** (Rust). One code base for all systems.
- `web/` and `lessons.json`: an unchanged copy of the website's pages, lessons, fonts, pictures and voices. It is not in the branch `main` but in the branch `content`, which the job `lessons.yml` renews; `sh tools/content.sh` brings it in. `tools/fetch.py` reads the website, `tools/sync.py` takes it over.
- `layer/`: what the app adds. `native.js` (progress file, offline account and sync), `pages.js` (welcome, videos on this device, reminder, phone menu), `texts.js` (EN and VI), `app.css`.
- `src-tauri/src/`: `serve.rs` (gives the page its files and videos), `videos.rs` (downloader), `net.rs` (account), `secure.rs` (key store), `remind.rs` (reminders), `data.rs` (progress file with backup).
- `src-tauri/src/content.rs`: which lessons are used, those inside the app or a newer pack; loads packs, checks them, changes over, and goes back if new lessons do not start. `update.rs`: a new version of the app.
- `src-tauri/pack.rs` puts `web/` and `layer/` together and changes a few words ("Hindi Path" to "Hindi Easy", "this browser" to "this device"). It stops with a clear message if the website changed there. `build.rs` puts the result inside the program (Windows, iPhone) or beside it (Mac, Android).

## How offline works
- Lessons, voices, fonts and pictures are inside the app (about 190 MB).
- Lesson packs: every file is known by a hash of its content. `latest.json` names the newest list `lessons-<n>.json` (path, hash, pack), and `lessons-<n>.pack` holds the files that no published app has. A set of lessons is used only when every file is there. `API` in `content.rs` goes up when the pages need something new from the program; older apps then keep their lessons.
- Videos: list from `/video/list.json` and `/video/full.json`. Every file is checked: the website's tag (ETag) is calculated from the content, and the app calculates it too. Broken downloads go on where they stopped.
- Progress: in the page's storage and in `progress.json` with a backup. An update never touches it.
- Account: every change is worked out on the device at once and waits in a queue. With internet the queue goes to the website. Changes from earlier days go as one parcel (`/api/import`) with the right days. If an answer is lost, the app looks at the day's totals before it sends again.

## Build
GitHub Actions, started by hand: `lessons.yml` with `first` (chooses the lessons for the next version, tag `app-content`), then `windows.yml`, `android.yml`, `apple.yml`, then `release.yml` with the version number (makes it public). `lessons.yml` also runs by itself six times a day. Each builds the app and then uses it like a person (`tools/test/run.js`), with pictures. `testflight.yml` waits for a paid Apple account.
The Android key is never here. The app is signed on Hung's PC.

Local test on Linux: `cargo build --features selftest`, `python3 tools/test/make_site.py testsite`, `python3 tools/test/server.py testsite 8788`, then `tools/test/desktop.py`.

## Rights
Lessons, texts, pictures and videos: © Phùng Quang Hưng. The course voices come from OmniVoice (model licence CC BY-NC), so the app must stay non-commercial. Real speakers: Wikimedia Commons, listed in the app under About. Fonts: Atkinson Hyperlegible, Be Vietnam Pro, Fraunces, Noto Sans Devanagari, Tiro Devanagari Hindi (SIL Open Font Licence).
